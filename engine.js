/* محرك CPCS-324: كل دالة تحل المسألة فعليًا وترجّع خطوات جاهزة للعرض.
   النص بين `backticks` يُعرض من اليسار لليمين. */
(function (root) {
  const INF = Infinity;
  const sh = v => (v === INF ? '∞' : String(v));
  const r2 = v => String(Math.round(v * 100) / 100);
  const sum = a => a.reduce((x, y) => x + y, 0);
  const setStr = a => '{' + a.join(',') + '}';

  function trace(w) {
    const steps = []; let last = {};
    return { w, steps, add(t, s = {}) { last = { ...last, ...s }; steps.push({ t, s: last }); } };
  }
  const clone = rows => rows.map(r => r.slice());

  /* ---------- Dijkstra ---------- */
  function dijkstra({ nodes, edges, directed, src }) {
    const ids = Object.keys(nodes).sort();
    const d = {}, p = {}, done = [];
    ids.forEach(v => { d[v] = INF; p[v] = null; });
    d[src] = 0;
    const out = u => {
      const r = [];
      edges.forEach((e, i) => {
        if (e[0] === u) r.push([e[1], e[2], i]);
        else if (!directed && e[1] === u) r.push([e[0], e[2], i]);
      });
      return r.sort((a, b) => (a[0] < b[0] ? -1 : 1));
    };
    const cell = v => `${sh(d[v])} (${p[v] || '—'})`;
    const rows = ids.map((_, i) => [String(i), ...Array(ids.length + 2).fill('')]);
    const T = trace([
      { id: 'g', type: 'graph', nodes, edges, directed },
      { id: 't', type: 'table', head: ['Iter', 'Picked u*', 'V_T', ...ids.map(v => `d[${v}] (p)`)], big: ids.length > 5 }
    ]);
    const treeE = {};
    const gs = (extra = {}, flow = []) => {
      const n = {}, e = {}, nl = {};
      done.forEach(v => (n[v] = 'done'));
      ids.forEach(v => (nl[v] = sh(d[v])));
      Object.values(treeE).forEach(i => (e[i] = 'tree'));
      return { n: { ...n, ...(extra.n || {}) }, e: { ...e, ...(extra.e || {}) }, nl, flow };
    };
    T.add(`نبدأ من \`${src}\`: مسافته \`0\` وكل الباقي \`∞\`. الرقم الأزرق جنب كل نقطة هو أقصر مسافة عرفناها لين الحين.`, { g: gs({ n: { [src]: 'near' } }), t: { rows: clone(rows) } });
    const order = []; let ties = false, updates = 0;
    for (let i = 0; i < ids.length; i++) {
      const open = ids.filter(v => !done.includes(v));
      const u = open.reduce((a, b) => (d[b] < d[a] ? b : a));
      if (i && open.some(v => v !== u && d[v] === d[u])) ties = true;
      order.push(u); done.push(u);
      const row = rows[i];
      row[1] = `${u} (${sh(d[u])})`; row[2] = setStr(done);
      ids.forEach((v, k) => (row[3 + k] = cell(v)));
      const todo = out(u).filter(([v]) => !done.includes(v));
      const cand = open.filter(v => d[v] < INF).map(v => `${v}=${d[v]}`).join('  ');
      let say = i === 0 ? `أول اختيار دايم هو المصدر \`${u}\`. ندخله \`V_T\` ونشوف جيرانه.`
        : open.length === 1 ? `ما بقى إلا \`${u}\`، ندخله ونخلص.`
          : `نقارن اللي برا \`V_T\`: \`${cand}\`. الأصغر \`${u}\`، نثبّته وما عاد يتغير.`;
      if (!todo.length && i < ids.length - 1) say += ' ما عنده جار مفتوح، فالصف ينزل مثل ما هو.';
      T.add(say, { g: gs({ n: { [u]: 'cur' } }), t: { rows: clone(rows), hl: { [`${i},1`]: 'cur', [`${i},2`]: 'cur' } } });
      for (const [v, w, ei] of todo) {
        const nd = d[u] + w, old = d[v], c = 3 + ids.indexOf(v);
        if (nd === old) ties = true;
        if (nd < old) {
          d[v] = nd; p[v] = u; treeE[v] = ei; row[c] = cell(v);
          if (old !== INF) updates++;
          T.add(`\`${u} → ${v}\`: \`${d[u]} + ${w} = ${nd}\` أصغر من \`${sh(old)}\`، نحدّث ونكتب الأب \`${u}\`.`,
            { g: gs({ n: { [u]: 'cur', [v]: 'near' }, e: { [ei]: 'cur' } }, [[ei, u]]), t: { rows: clone(rows), hl: { [`${i},${c}`]: 'new' } } });
        } else {
          T.add(`\`${u} → ${v}\`: \`${d[u]} + ${w} = ${nd}\` مو أصغر من \`${old}\`، نتركها.`,
            { g: gs({ n: { [u]: 'cur' }, e: { [ei]: 'bad' } }), t: { rows: clone(rows), hl: { [`${i},${c}`]: 'old' } } });
        }
      }
    }
    const path = v => (v === src ? v : path(p[v]) + '→' + v);
    T.add(`خلصنا. الأسهم الزرقاء هي أقصر المسارات: ${ids.filter(v => v !== src).map(v => `\`${path(v)} = ${d[v]}\``).join('، ')}.`, { g: gs(), t: { rows: clone(rows), hl: {} } });
    return { ...T, ids, d, p, order, rows, ties, updates, answer: ids.map(v => `d[${v}]=${sh(d[v])}`).join(', ') };
  }

  /* ---------- Kruskal ---------- */
  function kruskal({ nodes, edges }) {
    const ids = Object.keys(nodes).sort();
    const E = edges.map((e, i) => ({ u: e[0] < e[1] ? e[0] : e[1], v: e[0] < e[1] ? e[1] : e[0], w: e[2], i }))
      .sort((a, b) => a.w - b.w || (a.u + a.v < b.u + b.v ? -1 : 1));
    let sets = ids.map(v => [v]);
    const rows = E.map((e, k) => [String(k + 1), `(${e.u}, ${e.v})`, String(e.w), '', '']);
    const blank = rows.map(r => [r[0], '', '', '', '']);
    const ecl = {}, T = trace([
      { id: 'g', type: 'graph', nodes, edges },
      { id: 't', type: 'table', head: ['#', 'Edge (u, v)', 'Weight', 'Decision', 'Disjoint sets'] }
    ]);
    const colors = () => {
      const n = {}; let k = 0;
      sets.forEach(s => { if (s.length > 1) { const c = 'k' + (k++ % 4); s.forEach(v => (n[v] = c)); } });
      return n;
    };
    const str = () => sets.map(setStr).join(', ');
    T.add('كروسكال يهتم بالوزن بس. كل نقطة تبدأ مجموعة لحالها، والنقاط اللي تتوصل تاخذ نفس اللون.', { g: { n: {}, e: {} }, t: { rows: blank } });
    T.add('أول شي نرتب كل الـ edges من الأصغر للأكبر. هذا الترتيب عليه درجات، لا تنساه.', { t: { rows: clone(rows), hl: Object.fromEntries(rows.map((_, r) => [`${r},2`, 'cur'])) } });
    let total = 0; const mst = []; let early = 0;
    for (let k = 0; k < E.length; k++) {
      const e = E[k];
      if (mst.length === ids.length - 1) {
        const hl = {};
        for (let j = k; j < E.length; j++) { rows[j][3] = 'REJECT'; rows[j][4] = str(); ecl[E[j].i] = 'bad'; hl[`${j},3`] = 'old'; }
        T.add(`صار عندنا \`n − 1 = ${mst.length}\` edges وكل النقاط بنفس اللون. أي edge باقي بيسوي cycle، فكلها \`REJECT\`.`, { g: { n: colors(), e: { ...ecl } }, t: { rows: clone(rows), hl } });
        break;
      }
      const a = sets.find(s => s.includes(e.u)), b = sets.find(s => s.includes(e.v));
      if (a !== b) {
        sets = sets.filter(s => s !== b).map(s => (s === a ? [...a, ...b].sort() : s)).sort((x, y) => (x[0] < y[0] ? -1 : 1));
        total += e.w; mst.push(e); ecl[e.i] = 'tree';
        rows[k][3] = 'ACCEPT'; rows[k][4] = str();
        T.add(`\`(${e.u}, ${e.v}) = ${e.w}\`: كل طرف في مجموعة مختلفة، نقبله وندمجهم. المجموع صار \`${total}\`.`,
          { g: { n: colors(), e: { ...ecl, [e.i]: 'cur' }, flow: [[e.i, e.u]] }, t: { rows: clone(rows), hl: { [`${k},3`]: 'new', [`${k},4`]: 'new' } } });
      } else {
        early++; ecl[e.i] = 'bad'; rows[k][3] = 'REJECT'; rows[k][4] = str();
        T.add(`\`(${e.u}, ${e.v}) = ${e.w}\`: الطرفين بنفس المجموعة، يعني cycle. نرفضه.`, { g: { n: colors(), e: { ...ecl } }, t: { rows: clone(rows), hl: { [`${k},3`]: 'old' } } });
      }
    }
    T.add(`وزن الـ MST: \`${mst.map(e => (e.w < 0 ? `(${e.w})` : e.w)).join(' + ')} = ${total}\`.`, { t: { rows: clone(rows), hl: {} } });
    return { ...T, sorted: E, rows, total, mst, early, answer: `MST = { ${mst.map(e => `(${e.u},${e.v}):${e.w}`).join(', ')} }, Weight = ${total}` };
  }

  /* ---------- Subset-sum ---------- */
  function layoutTree(nodes, dx, dy, top = 34) {
    const kids = {}; nodes.forEach(n => { if (n.p != null) (kids[n.p] = kids[n.p] || []).push(n); });
    let x = 0, maxY = 0;
    (function go(n, dep) {
      n.y = top + dep * dy; maxY = Math.max(maxY, n.y);
      const k = kids[n.id];
      if (!k) { n.x = dx / 2 + x++ * dx; return; }
      k.forEach(c => go(c, dep + 1));
      n.x = (k[0].x + k[k.length - 1].x) / 2;
    })(nodes[0], 0);
    return { w: Math.max(x * dx, dx * 3), h: maxY + top };
  }
  function subsetSum({ S, d, first }) {
    const nodes = [{ id: 0, p: null, s: 0, rem: sum(S), set: [], kind: 'root', lines: ['0'] }], sols = [];
    let stop = false;
    (function go(par, i) {
      if (stop || i >= S.length) return;
      const w = S[i], rem = par.rem - w;
      const mk = (kind, s, set) => { const n = { id: nodes.length, p: par.id, s, rem, set, kind, i, w, lines: [String(s)] }; nodes.push(n); return n; };
      const s = par.s + w, set = [...par.set, w];
      const a = mk(s > d ? 'over' : s === d ? 'sol' : 'inc', s, set); a.el = '+' + w; a.inc = true;
      if (s === d) { sols.push(set); if (first) { stop = true; return; } }
      else if (s < d) { if (s + rem < d) { a.kind = 'low'; } else go(a, i + 1); }
      if (stop) return;
      const b = mk(par.s + rem < d ? 'low' : 'exc', par.s, par.set); b.el = 'no ' + w;
      if (b.kind === 'exc') go(b, i + 1);
    })(nodes[0], 0);
    const box = layoutTree(nodes, 46, 74);
    nodes.forEach(n => { n.sub = n.kind === 'over' ? `> ${d}` : n.kind === 'low' ? `< ${d}` : n.kind === 'sol' ? '✓' : ''; });
    const act = { inc: 'INCLUDE', exc: 'EXCLUDE', over: 'PRUNE (s > d)', low: 'PRUNE (s + rem < d)', sol: 'SOLUTION' };
    const rows = [], T = trace([
      { id: 'tr', type: 'tree', nodes, box, r: 17 },
      { id: 't', type: 'table', head: ['Action', 'Item', 's', 'rem', 'Subset'], log: true }
    ]);
    const cls = { 0: 'done' };
    T.add(`نقرر لكل رقم: ناخذه (يسار) أو نتركه (يمين). داخل الدائرة المجموع \`s\`، والهدف \`${d}\`. ونقصّ الفرع في حالتين بس: \`s > ${d}\` أو \`s + rem < ${d}\`.`, { tr: { show: 1, cls: { ...cls } }, t: { rows: [] } });
    for (const n of nodes.slice(1)) {
      const par = nodes[n.p];
      rows.push([act[n.kind], `w${n.i + 1}=${n.w}`, String(n.s), String(n.rem), setStr(n.set)]);
      cls[n.id] = { inc: 'done', exc: 'done', over: 'bad', low: 'bad', sol: 'ok' }[n.kind];
      const say = {
        inc: `ناخذ \`${n.w}\`: \`${par.s} + ${n.w} = ${n.s}\`. باقي قدامنا \`${n.rem}\`، نكمل.`,
        exc: `نرجع ونترك \`${n.w}\`: \`s = ${n.s}\`، و \`${n.s} + ${n.rem} = ${n.s + n.rem}\` يكفي للوصول إلى \`${d}\`، نكمل.`,
        over: `ناخذ \`${n.w}\`: \`${par.s} + ${n.w} = ${n.s}\` أكبر من \`${d}\`. نقصّ الفرع.`,
        low: n.inc ? `ناخذ \`${n.w}\`: \`s = ${n.s}\`، بس \`${n.s} + ${n.rem} = ${n.s + n.rem}\` أقل من \`${d}\`. نقصّ الفرع.` : `نترك \`${n.w}\`: حتى لو أخذنا كل الباقي \`${n.s} + ${n.rem} = ${n.s + n.rem}\` أقل من \`${d}\`. نقصّ الفرع.`,
        sol: `ناخذ \`${n.w}\`: \`${par.s} + ${n.w} = ${d}\`. لقينا حل: \`${setStr(n.set)}\`.${first ? ' السؤال يبي أول حل بس، نوقف هنا.' : ' نسجله ونرجع ندور غيره.'}`
      }[n.kind];
      T.add(say, { tr: { show: n.id + 1, cls: { ...cls }, cur: n.id }, t: { rows: clone(rows), hl: { [`${rows.length - 1},*`]: n.kind === 'sol' ? 'new' : n.kind === 'over' || n.kind === 'low' ? 'old' : 'cur' } } });
    }
    T.add(first ? `الجواب: \`${setStr(sols[0] || [])}\`.` : `ما بقى فرع مفتوح. كل الحلول: ${sols.map(s => `\`${setStr(s)}\``).join('، ')}.`, { tr: { show: nodes.length, cls: { ...cls } }, t: { rows: clone(rows), hl: {} } });
    return { ...T, nodes, sols, rows, answer: sols.map(setStr).join(' , ') };
  }

  /* ---------- Branch & Bound ---------- */
  function knapsackBB({ W, items }) {
    const it = items.map(([w, v], i) => ({ i: i + 1, w, v, r: v / w })).sort((a, b) => b.r - a.r || a.i - b.i);
    const ub = (w, v, l) => v + (W - w) * (it[l] ? it[l].r : 0);
    const nodes = [{ id: 0, p: null, w: 0, v: 0, l: 0, set: [], name: 'Root' }];
    nodes[0].ub = ub(0, 0, 0);
    const ev = []; let live = [nodes[0]], best = null;
    while (live.length) {
      live.sort((a, b) => b.ub - a.ub || a.id - b.id);
      const n = live[0];
      if (best && n.ub <= best.v) break;
      live.shift();
      const x = it[n.l], kids = [];
      for (const take of [true, false]) {
        const c = { id: nodes.length, p: n.id, l: n.l + 1, w: n.w + (take ? x.w : 0), v: n.v + (take ? x.v : 0), set: take ? [...n.set, x.i] : n.set, take, x };
        c.name = (n.name === 'Root' ? '' : n.name + ', ') + (take ? x.i : `no ${x.i}`);
        c.el = take ? `+ item ${x.i}` : `no ${x.i}`; c.ar = take ? `ناخذ العنصر \`${x.i}\`` : `نترك العنصر \`${x.i}\``;
        c.bad = c.w > W; c.ub = c.bad ? null : c.w === W ? c.v : ub(c.w, c.v, c.l);
        c.leaf = !c.bad && (c.w === W || c.l === it.length);
        if (c.leaf && (!best || c.v > best.v)) best = c;
        if (!c.bad && !c.leaf) live.push(c);
        nodes.push(c); kids.push(c);
      }
      ev.push({ n, kids, best, live: live.slice() });
    }
    nodes.forEach(n => { n.lines = n.bad ? [`w=${n.w} > ${W}`, '✕'] : [`w=${n.w}  v=${n.v}`, `ub=${r2(n.ub)}`]; });
    const box = layoutTree(nodes, 118, 96, 36);
    const T = trace([
      { id: 's', type: 'table', head: ['Item', 'w', 'v', 'v/w'] },
      { id: 'tr', type: 'tree', nodes, box, boxes: true },
      { id: 't', type: 'table', head: ['Node', 'w', 'v', 'ub', 'Status'], log: true }
    ]);
    const raw = items.map(([w, v], i) => [String(i + 1), String(w), '$' + v, r2(v / w)]);
    const srt = it.map(o => [String(o.i), String(o.w), '$' + o.v, r2(o.r)]);
    const f = (n) => { const x = it[n.l]; return n.w === W || !x ? r2(n.ub) : `${n.v} + ${W - n.w}×${r2(x.r)} = ${r2(n.ub)}`; };
    T.add('نقسم القيمة على الوزن لكل عنصر `v/w`.', { s: { rows: raw, hl: Object.fromEntries(raw.map((_, i) => [`${i},3`, 'cur'])) }, tr: { show: 0, cls: {} }, t: { rows: [] } });
    T.add(`نرتب من أعلى \`v/w\` للأقل: ${it.map(o => `\`${o.i}\``).join(' ثم ')}. نمشي بهذا الترتيب طول الحل.`, { s: { rows: srt, hl: Object.fromEntries(srt.map((_, i) => [`${i},0`, 'new'])) } });
    const rows = [['Root', '0', '$0', f(nodes[0]), 'Expand']], cls = { 0: 'done' };
    T.add(`الجذر: الشنطة فاضية. \`ub = v + (W − w) × r\`، و \`r\` هي \`v/w\` للعنصر الجاي. يعني \`${f(nodes[0])}\`.`, { s: { rows: srt, hl: { '0,3': 'cur' } }, tr: { show: 1, cls: { ...cls }, cur: 0 }, t: { rows: clone(rows), hl: { '0,*': 'cur' } } });
    ev.forEach(({ n, kids, best: b }, k) => {
      if (k) T.add(`نقارن الـ \`ub\` للفروع المفتوحة ونفك الأعلى: \`${n.name}\` بقيمة \`ub = ${r2(n.ub)}\`.`, { tr: { show: kids[0].id, cls: { ...cls, [n.id]: 'cur' }, cur: n.id } });
      for (const c of kids) {
        cls[c.id] = c.bad ? 'bad' : c.leaf ? 'ok' : 'done';
        rows.push([c.name, c.bad ? `${c.w} > ${W}` : String(c.w), c.bad ? '—' : '$' + c.v, c.bad ? '—' : f(c), c.bad ? 'PRUNE (infeasible)' : c.leaf ? 'Feasible solution' : 'Live']);
        const row = rows.length - 1;
        T.add(c.bad ? `${c.ar}: الوزن \`${c.w}\` أكبر من \`${W}\`، ما ينفع. نقصّ الفرع.`
          : c.leaf ? `${c.ar}: \`w = ${c.w}\` و \`v = ${c.v}\`. ${c.w === W ? 'الشنطة امتلت' : 'خلصت العناصر'}، هذا حل بقيمة \`$${c.v}\`.`
            : `${c.ar}: \`w = ${c.w}\`، \`v = ${c.v}\`، و \`ub = ${f(c)}\`.`,
          { s: { rows: srt, hl: c.bad || c.leaf || !it[c.l] ? {} : { [`${c.l},3`]: 'cur' } }, tr: { show: c.id + 1, cls: { ...cls }, cur: c.id }, t: { rows: clone(rows), hl: { [`${row},*`]: c.bad ? 'old' : c.leaf ? 'new' : 'cur' } } });
      }
    });
    nodes.forEach(n => { if (n.id && !n.bad && n !== best && !ev.some(e => e.n === n)) cls[n.id] = 'bad'; });
    cls[best.id] = 'ok';
    T.add(`كل الفروع الباقية \`ub ≤ ${best.v}\`، فمستحيل تعطينا أحسن. الحل: \`${setStr(best.set)}\` بوزن \`${best.w}\` وقيمة \`$${best.v}\`.`, { s: { rows: srt, hl: Object.fromEntries(it.map((o, i) => best.set.includes(o.i) ? [`${i},*`, 'new'] : ['x', ''])) }, tr: { show: nodes.length, cls: { ...cls }, cur: best.id } });
    return { ...T, nodes, order: it.map(o => o.i), best, items: it, answer: `Optimal = ${setStr(best.set)}, Weight = ${best.w}, Value = $${best.v}` };
  }

  /* ---------- Dynamic programming ---------- */
  function coinRow({ C }) {
    const n = C.length, F = [0, C[0]]; let ties = false;
    const T = trace([{ id: 'c', type: 'cells', labels: ['i', 'C[i]', 'F[i]'], n: n + 1, arcRow: 2 }, { id: 'l', type: 'lines' }]);
    const base = () => [Array.from({ length: n + 1 }, (_, i) => String(i)), ['—', ...C.map(String)], Array.from({ length: n + 1 }, (_, i) => (F[i] === undefined || i > upto ? '' : String(F[i])))];
    let upto = 0; const lines = ['F[0] = 0'];
    T.add('القاعدة: ممنوع تاخذ عملتين جنب بعض. عند كل عملة عندك خيارين: تاخذها أو تتركها.', { c: { rows: base() }, l: { lines: [] } });
    upto = 1; lines.push(`F[1] = C[1] = ${C[0]}`);
    T.add(`البداية ثابتة: \`F[0] = 0\` و \`F[1] = C[1] = ${C[0]}\`.`, { c: { rows: base(), hl: { '2,0': 'new', '2,1': 'new' } }, l: { lines: lines.slice() } });
    for (let i = 2; i <= n; i++) {
      const a = C[i - 1] + F[i - 2], b = F[i - 1]; F[i] = Math.max(a, b); upto = i; if (a === b) ties = true;
      lines.push(`F[${i}] = max(${C[i - 1]} + ${F[i - 2]}, ${b}) = max(${a}, ${b}) = ${F[i]}`);
      T.add(`العملة \`${C[i - 1]}\`: ناخذها مع \`F[${i - 2}]\` يعني \`${a}\`، أو نتركها ونبقى على \`F[${i - 1}] = ${b}\`. الأكبر \`${F[i]}\`.`,
        { c: { rows: base(), hl: { [`1,${i}`]: 'cur', [`2,${i - 2}`]: a >= b ? 'cur' : '', [`2,${i - 1}`]: a < b ? 'cur' : '', [`2,${i}`]: 'new' }, arcs: [[i - 2, i, a >= b ? 'on' : ''], [i - 1, i, a >= b ? '' : 'on']] }, l: { lines: lines.slice() } });
    }
    const pick = []; let i = n;
    const hl = {};
    while (i > 0) { if (i === 1 || F[i] !== F[i - 1]) { pick.unshift(i); hl[`1,${i}`] = 'new'; hl[`2,${i}`] = 'cur'; i -= 2; } else i--; }
    T.add(`نرجع من الآخر: إذا \`F[i]\` يساوي اللي قبله فالعملة ما انأخذت. وإذا تغير فهي مأخوذة وننط خانتين. اخترنا: ${pick.map(k => `\`C[${k}]=${C[k - 1]}\``).join('، ')}.`, { c: { rows: base(), hl } });
    return { ...T, F, pick, ties, answer: `F[${n}] = ${F[n]}, Coins: ${pick.map(k => `C[${k}]=${C[k - 1]}`).join(', ')}` };
  }
  function change({ D, n }) {
    const F = [0], use = [0]; let upto = 0;
    const T = trace([{ id: 'c', type: 'cells', labels: ['i', 'F[i]', 'coin'], n: n + 1, arcRow: 1 }, { id: 'l', type: 'lines' }]);
    const base = () => [Array.from({ length: n + 1 }, (_, i) => String(i)), Array.from({ length: n + 1 }, (_, i) => (i > upto ? '' : String(F[i]))), Array.from({ length: n + 1 }, (_, i) => (i > upto || !i ? '' : String(use[i])))];
    const lines = [];
    T.add(`نبي أقل عدد عملات يوصلنا \`${n}\` من \`${setStr(D)}\`. \`F[0] = 0\` لأن الصفر ما يحتاج عملات.`, { c: { rows: base(), hl: { '1,0': 'new' } }, l: { lines: [] } });
    for (let i = 1; i <= n; i++) {
      const o = D.filter(d => d <= i), b = o.reduce((x, y) => (F[i - y] < F[i - x] ? y : x));
      F[i] = F[i - b] + 1; use[i] = b; upto = i;
      lines.push(`F[${i}] = min(${o.map(d => `F[${i - d}]=${F[i - d]}`).join(', ')}) + 1 = ${F[i]}`);
      T.add(`المبلغ \`${i}\`: نرجع خطوة بكل عملة: ${o.map(d => `\`${i}−${d}→${F[i - d]}\``).join('، ')}. الأقل \`${F[i - b]}\` ونزيد \`1\` فيصير \`${F[i]}\`.`,
        { c: { rows: base(), hl: { [`1,${i}`]: 'new', [`1,${i - b}`]: 'cur' }, arcs: o.map(d => [i - d, i, d === b ? 'on' : '']) }, l: { lines: lines.slice() } });
    }
    const coins = []; let k = n; const hl = {};
    while (k > 0) { coins.push(use[k]); hl[`2,${k}`] = 'cur'; hl[`1,${k}`] = 'cur'; k -= use[k]; }
    T.add(`نرجع من \`${n}\` ونطرح العملة المكتوبة تحت كل مرة: \`${coins.join(' + ')} = ${n}\`. يعني \`${F[n]}\` عملات.`, { c: { rows: base(), hl } });
    return { ...T, F, use, coins, answer: `F[${n}] = ${F[n]}, Coins: ${coins.join(' + ')} = ${n}` };
  }

  /* ---------- String matching ---------- */
  function shiftTable(P, chars) {
    const m = P.length, t = {};
    chars.forEach(c => { const k = P.slice(0, m - 1).lastIndexOf(c); t[c] = k < 0 ? m : m - 1 - k; });
    return t;
  }
  function goodSuffix(P) {
    const m = P.length, out = [];
    for (let k = 1; k < m; k++) {
      const suf = P.slice(m - k), pre = P[m - k - 1]; let val = 0, at = -1, why = '';
      for (let i = m - k - 1; i >= 0; i--) if (P.substr(i, k) === suf && (i === 0 || P[i - 1] !== pre)) { val = m - k - i; at = i; why = 'suffix'; break; }
      let len = k;
      if (!val) { for (let l = k - 1; l > 0; l--) if (P.slice(0, l) === P.slice(m - l)) { val = m - l; at = 0; len = l; why = 'prefix'; break; } }
      if (!val) { val = m; why = 'none'; }
      out.push({ k, val, at, len, why });
    }
    return out;
  }
  function strMatch({ P, T: text, bm }) {
    const m = P.length, n = text.length;
    const chars = [...new Set(text + P)].sort((a, b) => (a === '_') - (b === '_') || (a < b ? -1 : 1));
    const t = shiftTable(P, chars), gs = goodSuffix(P), tn = bm ? 't₁' : 't';
    const w = [{ id: 'sh', type: 'cells', labels: ['c', tn + '(c)'], n: chars.length, headRow: true }];
    if (bm) w.push({ id: 'd2', type: 'cells', labels: ['k', 'd₂(k)'], n: m - 1, headRow: true });
    w.push({ id: 'p', type: 'cells', labels: ['index', 'P'], n: m, headRow: true, temp: true });
    w.push({ id: 'm', type: 'match', T: text, P });
    w.push({ id: 'l', type: 'table', head: bm ? ['start', 'k', 'c', 'd₁', 'd₂', 'shift'] : ['start', 'k', 'c', 'shift'], log: true });
    const X = trace(w), vals = {}, dv = {};
    const shRows = () => [chars, chars.map(c => (vals[c] === undefined ? '' : String(vals[c])))];
    const dRows = () => [gs.map(g => String(g.k)), gs.map(g => (dv[g.k] === undefined ? '' : String(dv[g.k])))];
    const pRow = [[...P].map((_, i) => String(i)), [...P]];
    const init = { sh: { rows: shRows() }, p: { rows: pRow }, m: { at: 0, hl: {} }, l: { rows: [] } }; if (bm) init.d2 = { rows: dRows() };
    X.add(`طول الـ pattern: \`m = ${m}\`. أول شي نبني جدول الإزاحة: \`${tn}(c) = m − 1 − last(c)\`، و \`last(c)\` آخر مكان للحرف. آخر حرف في الـ pattern ما ينحسب.`, init);
    for (const c of [...new Set(P.slice(0, m - 1))]) {
      vals[c] = t[c]; const k = P.slice(0, m - 1).lastIndexOf(c);
      X.add(`\`${c}\`: آخر مكان له (بدون الحرف الأخير) هو \`${k}\`، يعني \`${m} − 1 − ${k} = ${t[c]}\`.`, { sh: { rows: shRows(), hl: { [`1,${chars.indexOf(c)}`]: 'new' } }, p: { rows: pRow, hl: { [`1,${k}`]: 'cur', [`0,${k}`]: 'cur' } } });
    }
    const rest = chars.filter(c => vals[c] === undefined); rest.forEach(c => (vals[c] = t[c]));
    if (rest.length) X.add(`باقي الحروف مو موجودة في الـ pattern (بدون آخر حرف)، فتاخذ الطول كامل \`${m}\`.`, { sh: { rows: shRows(), hl: Object.fromEntries(rest.map(c => [`1,${chars.indexOf(c)}`, 'new'])) }, p: { rows: pRow, hl: {} } });
    if (bm) {
      for (let i = 0; i < gs.length;) {
        const g = gs[i]; let j = i; while (j + 1 < gs.length && gs[j + 1].val === g.val && gs[j + 1].why === g.why && g.why !== 'suffix') j++;
        const hl = {}, dh = {};
        for (let k = i; k <= j; k++) { dv[gs[k].k] = gs[k].val; dh[`1,${k}`] = 'new'; }
        for (let x = m - gs[i].k; x < m; x++) hl[`1,${x}`] = 'new';
        if (g.at >= 0) for (let x = g.at; x < g.at + g.len; x++) hl[`1,${x}`] = 'cur';
        const ks = j > i ? `${g.k} … ${gs[j].k}` : g.k, suf = P.slice(m - g.k);
        X.add(g.why === 'suffix' ? `\`d₂(${ks})\`: النهاية \`${suf}\` تكررت عند \`${g.at}\` والحرف اللي قبلها مختلف. المسافة بينهم \`${g.val}\`.`
          : g.why === 'prefix' ? `\`d₂(${ks})\`: النهاية \`${suf}\` ما تكررت، بس بداية الـ pattern \`${P.slice(0, g.len)}\` تطابق نهايته. المسافة \`${m} − ${g.len} = ${g.val}\`.`
            : `\`d₂(${ks})\`: لا تكرار ولا بداية تطابق النهاية، فناخذ الطول كامل \`${m}\`.`, { d2: { rows: dRows(), hl: dh }, p: { rows: pRow, hl }, sh: { rows: shRows(), hl: {} } });
        i = j + 1;
      }
    }
    let i = 0, found = -1; const rows = [], al = [];
    X.add(bm ? 'الجداول جاهزة. نبدأ البحث: نقارن من اليمين لليسار، ونحسب كم حرف طابق `k`.' : 'الجدول جاهز. نبدأ البحث: نقارن من اليمين لليسار، والإزاحة دايم حسب حرف النص اللي تحت آخر خانة.', { p: { rows: pRow, hl: {}, hide: true }, sh: { rows: shRows(), hl: {} }, m: { at: 0, hl: {} } });
    while (i <= n - m) {
      let k = 0; while (k < m && P[m - 1 - k] === text[i + m - 1 - k]) k++;
      const hl = {}; for (let x = 0; x < k; x++) hl[m - 1 - x] = 'ok';
      if (k === m) {
        found = i; al.push({ i, k, s: 0 }); rows.push(bm ? [i, k, '—', '—', '—', 'MATCH'].map(String) : [i, k, '—', 'MATCH'].map(String));
        X.add(`البداية \`${i}\`: كل الحروف \`${m}\` طابقت. لقيناه عند \`index ${i}\` بعد \`${al.length}\` محاولات.`, { m: { at: i, hl, win: true }, sh: { rows: shRows(), hl: {} }, l: { rows: clone(rows), hl: { [`${rows.length - 1},*`]: 'new' } }, ...(bm ? { d2: { rows: dRows(), hl: {} } } : {}) });
        break;
      }
      hl[m - 1 - k] = 'bad';
      let s, say, st = {};
      const kt = k === 0 ? 'أول مقارنة ما طابقت' : `طابق \`${k}\` ثم وقفنا`;
      if (!bm) {
        const c = text[i + m - 1]; s = t[c];
        say = `البداية \`${i}\`: ${kt}. الحرف تحت آخر خانة \`${c}\`، و \`t(${c}) = ${s}\`. نزيح \`${s}\`.`;
        st = { sh: { rows: shRows(), hl: { [`1,${chars.indexOf(c)}`]: 'cur', [`0,${chars.indexOf(c)}`]: 'cur' } } }; rows.push([i, k, c, s].map(String));
        al.push({ i, k, s, c });
      } else {
        const c = text[i + m - 1 - k], d1 = Math.max(t[c] - k, 1), d2 = k ? gs[k - 1].val : 0; s = k ? Math.max(d1, d2) : d1;
        say = `البداية \`${i}\`: ${kt} عند \`${c}\`. \`d₁ = max(${t[c]} − ${k}, 1) = ${d1}\`${k ? `، و \`d₂(${k}) = ${d2}\`. ناخذ الأكبر، نزيح \`${s}\`.` : `، و \`k = 0\` فما نحتاج \`d₂\`. نزيح \`${s}\`.`}`;
        st = { sh: { rows: shRows(), hl: { [`1,${chars.indexOf(c)}`]: 'cur', [`0,${chars.indexOf(c)}`]: 'cur' } }, d2: { rows: dRows(), hl: k ? { [`1,${k - 1}`]: 'cur', [`0,${k - 1}`]: 'cur' } : {} } };
        rows.push([i, k, c, d1, k ? d2 : '—', s].map(String)); al.push({ i, k, s, c, d1, d2 });
      }
      X.add(say, { m: { at: i, hl, last: !bm }, l: { rows: clone(rows), hl: { [`${rows.length - 1},*`]: 'cur' } }, ...st });
      i += s;
    }
    if (found < 0) X.add(`الإزاحة الجاية تطلع برا النص، يعني الـ pattern مو موجود. عدد المحاولات \`${al.length}\`.`, { sh: { rows: shRows(), hl: {} } });
    return { ...X, t, gs, chars, al, found, answer: found < 0 ? `Pattern NOT FOUND, Alignments = ${al.length}` : `Pattern FOUND at index ${found}, Alignments = ${al.length}` };
  }

  /* ---------- Max flow ---------- */
  function residual(edges, f, a, b) {
    const i = edges.findIndex(e => e[0] === a && e[1] === b); if (i >= 0 && edges[i][2] - f[i] > 0) return { i, dir: 1, r: edges[i][2] - f[i] };
    const j = edges.findIndex(e => e[0] === b && e[1] === a); if (j >= 0 && f[j] > 0) return { i: j, dir: -1, r: f[j] };
    return null;
  }
  function bfsPath(ids, edges, f, s, t) {
    const par = { [s]: s }, q = [s];
    while (q.length) { const u = q.shift(); for (const v of ids) if (!(v in par) && residual(edges, f, u, v)) { par[v] = u; q.push(v); } }
    if (!(t in par)) return { reach: Object.keys(par).sort() };
    const p = [t]; while (p[0] !== s) p.unshift(par[p[0]]); return { path: p };
  }
  function maxFlow({ nodes, edges, s, t, paths }) {
    const ids = Object.keys(nodes).sort(), f = edges.map(() => 0), T = trace([
      { id: 'g', type: 'graph', nodes, edges, directed: true, flow: true },
      { id: 't', type: 'table', head: ['Step', 'Augmenting path', 'Residual caps', 'Bottleneck Δ', 'Total flow'] }]);
    const rows = [], aug = []; let total = 0, back = false;
    const el = () => Object.fromEntries(edges.map((e, i) => [i, `${f[i]}/${e[2]}`]));
    const base = () => Object.fromEntries(edges.map((e, i) => [i, f[i] === e[2] ? 'full' : f[i] ? 'tree' : '']));
    T.add(`كل سهم مكتوب عليه \`flow/capacity\`. ندور أي مسار من \`${s}\` إلى \`${t}\` باقي فيه سعة، ونضخ فيه أصغر سعة باقية.`, { g: { n: { [s]: 'near', [t]: 'near' }, e: base(), el: el() }, t: { rows: [] } });
    for (let k = 0; k < 20; k++) {
      const r = bfsPath(ids, edges, f, s, t); let path = paths && paths[k] ? paths[k] : r.path; if (!r.path) path = null;
      if (!path) {
        const S = r.reach, cut = edges.map((e, i) => i).filter(i => S.includes(edges[i][0]) && !S.includes(edges[i][1]));
        rows.push([String(k + 1), 'No more paths', '—', '—', `${total} (MAX)`]);
        T.add(`ما بقى مسار. الـ max flow هو \`${total}\`.`, { g: { n: { [s]: 'near', [t]: 'near' }, e: base(), el: el() }, t: { rows: clone(rows), hl: { [`${rows.length - 1},4`]: 'new' } } });
        T.add(`نتأكد بالـ min-cut: النقاط اللي للحين نقدر نوصلها من \`${s}\` هي \`S = ${setStr(S)}\`. الأسهم الطالعة منها: \`${cut.map(i => edges[i][2]).join(' + ')} = ${total}\`، نفس الـ max flow.`, { g: { n: Object.fromEntries(ids.map(v => [v, S.includes(v) ? 'done' : 'far'])), e: { ...Object.fromEntries(edges.map((_, i) => [i, 'dim'])), ...Object.fromEntries(cut.map(i => [i, 'cut'])) }, el: el() } });
        return { ...T, total, aug, S, cut, back, rows, answer: `Max flow = ${total}, Min-cut S=${setStr(S)}: ${cut.map(i => `cap(${edges[i][0]}→${edges[i][1]})`).join(' + ')} = ${total}` };
      }
      const hop = path.slice(1).map((v, i) => residual(edges, f, path[i], v)), caps = hop.map(h => h.r), D = Math.min(...caps);
      if (hop.some(h => h.dir < 0)) back = true;
      const ec = { ...base() }; hop.forEach(h => (ec[h.i] = 'cur')); const nn = Object.fromEntries(path.map(v => [v, 'cur']));
      rows.push([String(k + 1), path.join(' → '), `min(${caps.join(', ')})`, '', '']);
      T.add(`المسار \`${path.join(' → ')}\`: السعات الباقية \`${caps.join(' ، ')}\`، وأصغرها \`Δ = ${D}\`.${hop.some(h => h.dir < 0) ? ' فيه سهم نمشيه بالعكس، يعني نسحب منه flow.' : ''}`, { g: { n: nn, e: ec, el: el(), flow: hop.map((h, i) => [h.i, path[i]]) }, t: { rows: clone(rows), hl: { [`${k},1`]: 'cur', [`${k},2`]: 'cur' } } });
      hop.forEach(h => (f[h.i] += h.dir * D)); total += D; aug.push({ path, D, total });
      rows[k][3] = String(D); rows[k][4] = String(total);
      T.add(`نزيد \`${D}\` على أسهم المسار، ويصير المجموع \`${total}\`. السهم اللي امتلأ يصير غامق ومقفل.`, { g: { n: nn, e: { ...ec, ...Object.fromEntries(hop.filter(h => f[h.i] === edges[h.i][2]).map(h => [h.i, 'full'])) }, el: el() }, t: { rows: clone(rows), hl: { [`${k},3`]: 'new', [`${k},4`]: 'new' } } });
    }
  }

  /* ---------- Bipartite matching ---------- */
  function altPath(V1, edges, M, start) {
    const seen = {}, q = [[start]];
    while (q.length) {
      const p = q.shift(), u = p[p.length - 1];
      for (const [a, b] of edges) if (a === u && !seen[b] && M[u] !== b) {
        seen[b] = 1; const mate = V1.find(x => M[x] === b);
        if (!mate) return [...p, b]; q.push([...p, b, mate]);
      }
    }
    return null;
  }
  const mStr = (V1, M) => '{' + V1.filter(v => M[v]).map(v => `(${v},${M[v]})`).join(',') + '}';
  function bipartite({ V1, V2, edges, init, paths }) {
    const nodes = {}; V1.forEach((v, i) => (nodes[v] = [80 + i * (440 / (V1.length - 1)), 50])); V2.forEach((v, i) => (nodes[v] = [80 + i * (440 / (V2.length - 1)), 230]));
    const M = {}; init.forEach(([a, b]) => (M[a] = b));
    const T = trace([{ id: 'g', type: 'graph', nodes, edges: edges.map(([a, b]) => [a, b, '']) }, { id: 't', type: 'table', head: ['Phase', 'Augmenting path', 'Remove (−)', 'Add (+)', 'Updated M'] }]);
    const rows = [['Start', '—', '—', '—', `${mStr(V1, M)}  |M|=${init.length}`]], idx = (a, b) => edges.findIndex(e => (e[0] === a && e[1] === b) || (e[0] === b && e[1] === a));
    const ec = () => Object.fromEntries(edges.map(([a, b], i) => [i, M[a] === b ? 'match' : '']));
    const nc = () => { const n = {}; V1.forEach(v => { if (M[v]) { n[v] = 'done'; n[M[v]] = 'done'; } }); return n; };
    const free = () => `الفاضي فوق: \`${setStr(V1.filter(v => !M[v]))}\`، وتحت: \`${setStr(V2.filter(b => !V1.some(v => M[v] === b)))}\``;
    T.add(`الخط العريض هو الـ matching الحالي. ${free()}. نبي مسار يبدأ من فاضي وينتهي بفاضي.`, { g: { n: nc(), e: ec() }, t: { rows: clone(rows) } });
    const aug = [];
    for (let k = 0; ; k++) {
      let p = paths && paths[k]; if (!p) for (const v of V1) if (!M[v]) { p = altPath(V1, edges, M, v); if (p) break; }
      if (!p) break;
      const add = [], rem = []; for (let i = 0; i + 1 < p.length; i++) (i % 2 ? rem : add).push(i % 2 ? [p[i + 1], p[i]] : [p[i], p[i + 1]]);
      const pc = {}; add.forEach(e => (pc[idx(...e)] = 'cur')); rem.forEach(e => (pc[idx(...e)] = 'match'));
      const pstr = p.map((v, i) => v + (i === p.length - 1 ? '' : i % 2 ? ' == ' : ' – ')).join('');
      const pr = a => a.map(e => `(${e[0]},${e[1]})`).join(', ') || '—';
      rows.push([String(k + 1), pstr, pr(rem), pr(add), '']);
      T.add(`المسار \`${pstr}\`: يبدأ وينتهي بنقطة فاضية، ويتناوب بين خط عادي وخط مرتبط.`, { g: { n: { ...nc(), ...Object.fromEntries(p.map(v => [v, 'cur'])) }, e: { ...ec(), ...pc }, flow: p.slice(1).map((v, i) => [idx(p[i], v), p[i]]) }, t: { rows: clone(rows), hl: { [`${k + 1},1`]: 'cur' } } });
      rem.forEach(([a]) => delete M[a]); add.forEach(([a, b]) => (M[a] = b)); aug.push(p);
      rows[k + 1][4] = `${mStr(V1, M)}  |M|=${Object.keys(M).length}`;
      T.add(`نقلب المسار: ${rem.length ? `نشيل \`${pr(rem)}\` و` : ''}نضيف \`${pr(add)}\`. زاد الـ matching واحد وصار \`|M| = ${Object.keys(M).length}\`.`, { g: { n: nc(), e: ec() }, t: { rows: clone(rows), hl: { [`${k + 1},2`]: 'old', [`${k + 1},3`]: 'new', [`${k + 1},4`]: 'new' } } });
    }
    const size = Object.keys(M).length, perfect = size === V1.length && size === V2.length;
    T.add(perfect ? `ما بقى أحد فاضي، يعني \`perfect matching\`: \`${mStr(V1, M)}\`.` : `ما بقى مسار من فاضي إلى فاضي، فهذا الأقصى: \`${mStr(V1, M)}\`.`, { t: { rows: clone(rows), hl: {} } });
    return { ...T, nodes, M: { ...M }, size, aug, rows, answer: `M = ${mStr(V1, M)}, |M| = ${size}` };
  }

  /* ---------- Stable marriage ---------- */
  function stable({ men, women }) {
    const Mn = Object.keys(men), Wn = Object.keys(women), nodes = {};
    Mn.forEach((v, i) => (nodes[v] = [100 + i * (400 / (Mn.length - 1)), 50])); Wn.forEach((v, i) => (nodes[v] = [100 + i * (400 / (Wn.length - 1)), 220]));
    const edges = []; Mn.forEach(m => Wn.forEach(w => edges.push([m, w, ''])));
    const idx = (m, w) => edges.findIndex(e => e[0] === m && e[1] === w), eng = {}, next = {}, prop = {}; Mn.forEach(m => { next[m] = 0; prop[m] = []; });
    const T = trace([
      { id: 'pm', type: 'table', head: ['Man', 'Preferences'] }, { id: 'pw', type: 'table', head: ['Woman', 'Preferences'] },
      { id: 'g', type: 'graph', nodes, edges }, { id: 't', type: 'table', head: ['Step', 'Proposal', 'Outcome', 'Pairs'] }]);
    const pr = o => Object.entries(o).map(([k, v]) => [k, v.join(', ')]), rows = [];
    const pairs = () => Wn.filter(w => eng[w]).map(w => `(${eng[w]},${w})`).join(', ');
    const g = (x = {}, n = {}) => { const e = Object.fromEntries(edges.map((_, i) => [i, 'ghost'])), c = {}; Wn.forEach(w => { if (eng[w]) { e[idx(eng[w], w)] = 'match'; c[w] = c[eng[w]] = 'done'; } }); return { n: { ...c, ...n }, e: { ...e, ...x } }; };
    T.add('الرجال يعرضون حسب ترتيب تفضيلهم. البنت الفاضية تقبل، والمرتبطة تبدّل بس إذا اللي جاها أعلى في قائمتها.', { pm: { rows: pr(men) }, pw: { rows: pr(women) }, g: g(), t: { rows: [] } });
    const stack = Mn.slice(); let step = 0;
    while (stack.length) {
      const m = stack.shift(), w = men[m][next[m]++], cur = eng[w]; prop[m].push(w); step++;
      const hm = { pm: { rows: pr(men), hl: { [`${Mn.indexOf(m)},*`]: 'cur' } }, pw: { rows: pr(women), hl: { [`${Wn.indexOf(w)},*`]: 'cur' } } };
      let out, say, ok = true;
      if (!cur) { eng[w] = m; out = 'Accepted (free)'; say = `\`${m}\` يعرض على \`${w}\`: هي فاضية، فتقبل.`; }
      else if (women[w].indexOf(m) < women[w].indexOf(cur)) { eng[w] = m; stack.unshift(cur); out = `Accepted (${w} prefers ${m} over ${cur})`; say = `\`${m}\` يعرض على \`${w}\`: تفضّله على \`${cur}\`، فتبدّل ويرجع \`${cur}\` فاضي.`; }
      else { ok = false; stack.unshift(m); out = `Rejected (${w} prefers ${cur} over ${m})`; say = `\`${m}\` يعرض على \`${w}\`: هي مع \`${cur}\` وتفضّله، فترفض. \`${m}\` ينزل للي بعدها في قائمته.`; }
      rows.push([String(step), `${m} → ${w}`, out, pairs()]);
      T.add(say, { ...hm, g: { ...g({ [idx(m, w)]: ok ? 'cur' : 'bad' }, { [m]: 'cur', [w]: 'cur' }), flow: [[idx(m, w), m]] }, t: { rows: clone(rows), hl: { [`${step - 1},*`]: ok ? 'new' : 'old' } } });
    }
    const fin = {}; Wn.forEach(w => (fin[eng[w]] = w));
    T.add(`ما بقى رجل فاضي. الناتج \`man-optimal\`: ${Mn.map(m => `\`(${m},${fin[m]})\``).join('، ')}. اللي يعرض ياخذ أحسن نتيجة ممكنة له.`, { pm: { rows: pr(men), hl: {} }, pw: { rows: pr(women), hl: {} }, g: g(), t: { rows: clone(rows), hl: {} } });
    return { ...T, fin, prop, steps2: rows, answer: `{ ${Mn.map(m => `(${m},${fin[m]})`).join(', ')} }` };
  }

  /* ---------- Distribution counting ---------- */
  function counting({ A, l, u }) {
    const n = A.length, K = u - l + 1, fr = Array(K).fill(0); A.forEach(a => fr[a - l]++);
    const T = trace([
      { id: 'a', type: 'cells', labels: ['i', 'A[i]'], n, headRow: true },
      { id: 'd', type: 'cells', labels: ['key', 'Freq', 'D[j]'], n: K, headRow: true },
      { id: 's', type: 'cells', labels: ['pos', 'S'], n, headRow: true }, { id: 't', type: 'table', head: ['i', 'A[i]', 'j', 'Placed', 'Updated D'], log: true }]);
    const keys = Array.from({ length: K }, (_, j) => String(l + j)), ix = Array.from({ length: n }, (_, i) => String(i));
    const S = Array(n).fill(''), aR = [ix, A.map(String)], D = fr.slice(); let shown = 0;
    const dR = () => [keys, fr.map(String), D.map((x, j) => (j < shown ? String(x) : ''))];
    T.add(`المدى من \`${l}\` إلى \`${u}\`، فنحتاج \`${K}\` خانات. كل رقم خانته \`j = A[i] − ${l}\`.`, { a: { rows: aR }, d: { rows: [keys, keys.map(() => ''), keys.map(() => '')] }, s: { rows: [ix, S.slice()] }, t: { rows: [] } });
    T.add('نعد كم مرة تكرر كل رقم. الرقم اللي مو موجود نكتب له `0`.', { d: { rows: dR(), hl: Object.fromEntries(keys.map((_, j) => [`1,${j}`, 'new'])) } });
    for (let j = 1; j < K; j++) D[j] += D[j - 1]; shown = K; const D0 = D.slice();
    T.add(`نجمع تراكمي من اليسار: \`${D0.join(' ، ')}\`. آخر رقم لازم يساوي \`n = ${n}\`.`, { d: { rows: dR(), hl: Object.fromEntries(keys.map((_, j) => [`2,${j}`, 'new'])) } });
    const rows = [], pl = [];
    for (let i = n - 1; i >= 0; i--) {
      const j = A[i] - l, pos = --D[j]; S[pos] = String(A[i]); pl.push({ i, j, pos, D: D.slice() });
      rows.push([String(i), String(A[i]), String(j), `S[${pos}] = ${A[i]}`, `[${D.join(', ')}]`]);
      T.add(`\`i = ${i}\`: الرقم \`${A[i]}\` خانته \`${j}\`. ننقص \`D[${j}]\` بواحد فيصير \`${pos}\`، ونحطه في \`S[${pos}]\`.`,
        { a: { rows: aR, hl: { [`1,${i}`]: 'cur' } }, d: { rows: dR(), hl: { [`2,${j}`]: 'cur', [`0,${j}`]: 'cur' } }, s: { rows: [ix, S.slice()], hl: { [`1,${pos}`]: 'new' } }, t: { rows: clone(rows), hl: { [`${rows.length - 1},*`]: 'new' } } });
    }
    T.add(`خلصنا: \`S = [${S.join(', ')}]\`. مشينا من اليمين عشان يبقى الترتيب \`stable\`.`, { a: { rows: aR, hl: {} }, d: { rows: dR(), hl: {} }, s: { rows: [ix, S.slice()], hl: {} } });
    return { ...T, fr, D0, pl, S, answer: `S = [${S.join(', ')}]` };
  }

  /* ---------- Hashing ---------- */
  function fold(word) { const L = [...word].map(c => c.charCodeAt(0) - 65); let x = sum(L); const chain = [x]; while (x > 9) { x = sum([...String(x)].map(Number)); chain.push(x); } return { L, chain, h: x }; }
  function hashing({ keys, m = 10, official }) {
    const T = trace([{ id: 't', type: 'table', head: ['Key', 'Letters (A=0)', 'h(key)', 'Slot'] }, { id: 's', type: 'cells', labels: ['slot', 'key'], n: m, headRow: true, wide: true }]);
    const slots = Array(m).fill(''), ix = slots.map((_, i) => String(i)), rows = [], put = [];
    T.add('كل حرف له رقم يبدأ من الصفر: `A=0 , B=1 … Z=25`. نجمع أرقام الكلمة، ثم نجمع خانات الناتج لين يصير رقم واحد.', { t: { rows: [] }, s: { rows: [ix, slots.slice()] } });
    keys.forEach((key, q) => {
      const f = fold(key), h = official ? official[q] : f.h; let s = h; const pr = []; while (slots[s]) { pr.push(s); s = (s + 1) % m; }
      slots[s] = key; put.push({ key, h, s }); rows.push([key, f.L.join(','), String(h), pr.length ? `${pr.join(', ')} → ${s}` : String(s)]);
      const calc = `${f.L.join('+')} = ${f.chain.join(' → ')}`, hl = { [`1,${s}`]: 'new' }; pr.forEach(x => (hl[`1,${x}`] = 'old'));
      let say = `\`${key}\`: \`${calc}\`.`;
      if (h !== f.h) say += ` انتبه: الطريقة تعطي \`${f.h}\`، لكن المفتاح الرسمي في ملفك كاتب \`${h}\`. هنا نمشي على المفتاح.`;
      say += pr.length ? ` الخانة \`${h}\` مليانة، نمشي خطوة خطوة لين نلقى فاضية: \`${s}\`.` : ` الخانة \`${s}\` فاضية، نحطها.`;
      T.add(say, { t: { rows: clone(rows), hl: { [`${q},*`]: pr.length || h !== f.h ? 'old' : 'new' } }, s: { rows: [ix, slots.slice()], hl } });
    });
    T.add(`الجدول النهائي: ${put.map(p => `\`${p.key}→${p.s}\``).join('، ')}.`, { t: { rows: clone(rows), hl: {} }, s: { rows: [ix, slots.slice()], hl: {} } });
    return { ...T, put, slots, answer: put.slice().sort((a, b) => a.s - b.s).map(p => `[${p.s}] ${p.key}`).join(', ') };
  }

  /* ---------- Activity selection ---------- */
  function activity({ s, f }) {
    const n = s.length, T = trace([{ id: 'g', type: 'gantt', s, f }, { id: 'l', type: 'lines' }]), lines = [], cls = {}; let last = 0, i = 0; const sel = [];
    T.add('الأنشطة مرتبة حسب وقت النهاية. القاعدة: خذ أول نشاط يبدأ بعد ما ينتهي آخر واحد أخذته.', { g: { cls: {}, line: 0 }, l: { lines: [] } });
    for (let m = 1; m <= n; m++) {
      const ok = s[m - 1] >= last;
      if (ok) {
        const tests = []; for (let x = i + 1; x < m; x++) tests.push(`a${x}: ${s[x - 1]} < ${last}`);
        lines.push(`Call(i=${i}, j=${n + 1}): ${tests.length ? tests.join(', ') + ' → skip; ' : ''}a${m}: ${s[m - 1]} ≥ ${last} → SELECT a${m}`);
        cls[m] = 'ok'; T.add(`\`a${m}\` يبدأ \`${s[m - 1]}\` وآخر نهاية \`${last}\`: \`${s[m - 1]} ≥ ${last}\`، نختاره ونحرك الخط إلى \`${f[m - 1]}\`.`, { g: { cls: { ...cls }, line: f[m - 1], cur: m }, l: { lines: lines.slice() } });
        sel.push(m); last = f[m - 1]; i = m;
      } else { cls[m] = 'bad'; T.add(`\`a${m}\` يبدأ \`${s[m - 1]}\` قبل \`${last}\`، يتعارض. نتخطاه.`, { g: { cls: { ...cls }, line: last, cur: m } }); }
    }
    lines.push(`Call(i=${i}, j=${n + 1}): m = ${n + 1} = j → return ∅`);
    T.add(`وصلنا \`m = ${n + 1} = j\`، نرجع \`∅\`. المختار: \`{${sel.map(x => 'a' + x).join(', ')}}\`، العدد \`${sel.length}\`.`, { g: { cls: { ...cls }, line: last }, l: { lines: lines.slice() } });
    return { ...T, sel, lines, answer: `{ ${sel.map(x => 'a' + x).join(', ')} }, Total = ${sel.length}` };
  }

  /* ---------- Huffman ---------- */
  function huffman({ freq, word }) {
    let q = Object.entries(freq).map(([c, w], i) => ({ c, w, id: 'L' + c, o: i })), k = 0, ties = false; const merges = [];
    const sort = () => q.sort((a, b) => a.w - b.w || a.o - b.o);
    const qs = [sort().map(x => ({ ...x }))];
    while (q.length > 1) {
      sort(); const [a, b] = q; if (q[2] && (q[2].w === b.w)) ties = true; if (a.w === b.w) ties = true;
      const n = { w: a.w + b.w, a, b, id: 'M' + ++k, o: 100 + k }; merges.push(n); q = [n, ...q.slice(2)]; qs.push(sort().map(x => ({ ...x })));
    }
    const nodes = [], code = {};
    (function go(n, p, bit, pre) { nodes.push({ id: n.id, p, el: bit, lines: [n.c ? `${n.c}:${n.w}` : String(n.w)], leaf: !!n.c }); if (n.c) { code[n.c] = pre; return; } go(n.a, n.id, '0', pre + '0'); go(n.b, n.id, '1', pre + '1'); })(q[0], null, '', '');
    const box = layoutTree(nodes, 78, 72, 30), cs = Object.keys(freq), tot = sum(Object.values(freq)), avg = sum(cs.map(c => freq[c] * code[c].length)) / tot;
    const T = trace([{ id: 'q', type: 'chips' }, { id: 'tr', type: 'tree', nodes, box, r: 23 }, { id: 'c', type: 'cells', labels: ['char', 'freq', 'code'], n: cs.length, headRow: true }]);
    const seen = nodes.filter(n => n.leaf).map(n => n.id), ch = (i, hot = []) => qs[i].map(x => [x.c ? `${x.c}:${x.w}` : String(x.w), hot.includes(x.id) ? 'cur' : '']);
    const cR = on => [cs, cs.map(c => String(freq[c])), cs.map(c => (on ? code[c] : ''))];
    T.add('نرتب الحروف من الأصغر للأكبر. كل مرة ندمج أصغر اثنين: الأصغر يسار وعليه `0`، والأكبر يمين وعليه `1`.', { q: { chips: ch(0) }, tr: { ids: seen.slice(), cls: {} }, c: { rows: cR(false) } });
    merges.forEach((m, i) => { seen.push(m.id); T.add(`أصغر اثنين \`${m.a.w}\` و \`${m.b.w}\`: ندمجهم \`${m.a.w} + ${m.b.w} = ${m.w}\` ونرجّع الناتج للقائمة.`, { q: { chips: ch(i, [m.a.id, m.b.id]) }, tr: { ids: seen.slice(), cls: { [m.id]: 'cur', [m.a.id]: 'near', [m.b.id]: 'near' }, cur: m.id } }); });
    T.add('الشجرة كملت. كود كل حرف هو الأرقام على الطريق من الجذر إليه.', { q: { chips: ch(qs.length - 1) }, tr: { ids: seen.slice(), cls: {} }, c: { rows: cR(true), hl: Object.fromEntries(cs.map((_, i) => [`2,${i}`, 'new'])) } });
    T.add(`متوسط الطول: \`(${cs.map(c => `${freq[c]}×${code[c].length}`).join(' + ')}) / ${tot} = ${r2(avg)}\` بت للحرف.`, { c: { rows: cR(true), hl: {} } });
    const enc = word ? [...word.toLowerCase()].map(c => code[c]) : null;
    if (enc) T.add(`نشفّر \`${word}\` حرف حرف: \`${enc.join(' ')}\`.`, {});
    return { ...T, code, merges, avg, ties, enc: enc && enc.join(''), answer: `Average = ${r2(avg)} bits/char` + (enc ? `, "${word}" = ${enc.join('')}` : '') };
  }

  /* ---------- Loop analysis (خطوات مكتوبة) ---------- */
  function loops({ code, dots, steps, answer }) {
    const w = [{ id: 'c', type: 'code', code }, { id: 'd', type: 'dots', groups: dots }, { id: 'f', type: 'lines', formula: true }], T = trace(w), lines = [];
    steps.forEach(([t, hl, d, f]) => { if (f) lines.push(f); T.add(t, { c: { hl }, d: { on: d }, f: { lines: lines.slice() } }); });
    return { ...T, answer };
  }
  /* ---------- Linear programming بالرسم ----------
     cons: {a, b, op, c, t?, pts?} تعني a·x + b·y op c. الشرطين x ≥ 0 و y ≥ 0 دايم موجودين. */
  const nm = v => r2(v).replace('-', '−'), P = p => `(${nm(p[0])},${nm(p[1])})`;
  const expr = (a, b) => { const t = (k, v) => (Math.abs(k) === 1 ? '' : nm(Math.abs(k))) + v; return [a ? (a < 0 ? '−' : '') + t(a, 'x') : '', b ? (a ? (b < 0 ? ' − ' : ' + ') : b < 0 ? '−' : '') + t(b, 'y') : ''].join(''); };
  function lp({ z, cons }) {
    const C = cons.map(k => ({ ...k, t: k.t || `${expr(k.a, k.b)} ${k.op} ${nm(k.c)}` })), le = k => (k.op === '≤' ? [k.a, k.b, k.c] : [-k.a, -k.b, -k.c]), H = C.map(le), ax = [[-1, 0, 0], [0, -1, 0]], all = [...H, ...ax], eps = 1e-9;
    const Z = p => z[0] * p[0] + z[1] * p[1], cross = (p, q) => { const D = p[0] * q[1] - q[0] * p[1]; return Math.abs(D) < eps ? null : [(p[2] * q[1] - q[2] * p[1]) / D + 0, (p[0] * q[2] - q[0] * p[2]) / D + 0]; };
    const ok = p => all.every(h => h[0] * p[0] + h[1] * p[1] <= h[2] + 1e-7);
    let cs = []; all.forEach((p, i) => all.forEach((q, j) => { if (j > i) { const x = cross(p, q); if (x && ok(x) && !cs.some(y => Math.hypot(x[0] - y[0], x[1] - y[1]) < 1e-6)) cs.push([Math.abs(x[0]) < eps ? 0 : x[0], Math.abs(x[1]) < eps ? 0 : x[1]]); } }));
    const mid = cs.length ? [sum(cs.map(p => p[0])) / cs.length, sum(cs.map(p => p[1])) / cs.length] : [0, 0], an = p => { const t = Math.atan2(p[1] - mid[1], p[0] - mid[0]); return t < -Math.PI * .999 ? Math.PI : t; }; cs.sort((p, q) => an(p) - an(q));
    const o = cs.findIndex(p => !p[0] && !p[1]); if (o > 0) cs = [...cs.slice(o), ...cs.slice(0, o)];
    /* اتجاه مفتوح: يبقى داخل كل الشروط مهما مشينا فيه */
    const dirs = [[1, 0], [0, 1], ...H.flatMap(h => [[h[1], -h[0]], [-h[1], h[0]]])].filter(d => d[0] >= 0 && d[1] >= 0 && H.every(h => h[0] * d[0] + h[1] * d[1] <= eps)), open = cs.length > 0 && dirs.length > 0, up = cs.length ? dirs.find(d => Z(d) > eps) : null;
    const kind = !cs.length ? 'infeasible' : up ? 'unbounded' : 'optimal', best = kind === 'optimal' ? cs.reduce((a, b) => (Z(b) > Z(a) + eps ? b : a)) : null, tie = best && cs.filter(p => Math.abs(Z(p) - Z(best)) < 1e-6).length > 1;
    C.forEach(k => { if (!k.pts) k.pts = !k.b ? [[k.c / k.a, 0]] : !k.a ? [[0, k.c / k.b]] : k.c ? [[0, k.c / k.b], [k.c / k.a, 0]] : [[0, 0], [1, -k.a / k.b]]; });
    const see = [...cs, ...C.flatMap(k => k.pts)], top = i => Math.max(...see.map(p => p[i])), low = i => Math.max(-2, Math.min(0, ...see.map(p => p[i]))), v = { x0: low(0) - .4, x1: top(0) * (open ? 2.2 : 1.12) + .8, y0: low(1) - .4, y1: top(1) * (open ? 1.5 : 1.12) + .8 };
    const clip = (poly, h) => poly.flatMap((p, i) => { const q = poly[(i + 1) % poly.length], f = x => h[0] * x[0] + h[1] * x[1] - h[2], a = f(p), b = f(q), r = []; if (a <= eps) r.push(p); if ((a < -eps && b > eps) || (a > eps && b < -eps)) r.push([p[0] + (q[0] - p[0]) * a / (a - b), p[1] + (q[1] - p[1]) * a / (a - b)]); return r; });
    const polys = [[[0, 0], [v.x1, 0], [v.x1, v.y1], [0, v.y1]]]; H.forEach(h => polys.push(clip(polys[polys.length - 1], h)));
    const zt = expr(z[0], z[1]), T = trace([{ id: 'p', type: 'plane', view: v, polys, lines: C.map(k => ({ a: k.a, b: k.b, c: k.c })) }, { id: 'z', type: 'table', head: ['Corner point', `z = ${zt}`] }, { id: 'l', type: 'lines' }]), lines = [];
    const rows = cs.map(() => ['', '']), L = () => lines.slice();
    T.add(`المطلوب أكبر \`z = ${zt}\`. الشرطين \`x ≥ 0\` و \`y ≥ 0\` يعنون إننا في الربع الأول بس.`, { p: { n: 0, reg: 0, pts: [] }, z: { rows: clone(rows), hl: {} }, l: { lines: [] } });
    C.forEach((k, i) => {
      const e = `${expr(k.a, k.b)} = ${nm(k.c)}`, tp = k.c ? [0, 0] : [1, 0], val = k.a * tp[0] + k.b * tp[1], yes = k.op === '≤' ? val <= k.c : val >= k.c, pts = k.pts.map(p => [p[0], p[1], '']); k.yes = yes; k.tp = tp;
      T.add(`الشرط ${i + 1}: \`${k.t}\`. نخليه خط \`${e}\` ${k.pts.length > 1 ? `ونطلع نقطتين منه: \`${k.pts.map(P).join(' , ')}\`` : `وهذا خط ${k.b ? 'أفقي' : 'عمودي'} يمر على \`${P(k.pts[0])}\``}، ونوصل.`, { p: { n: i + 1, cur: i, reg: i, pts } });
      lines.push(`Line ${i + 1}: ${e} → ${k.pts.map(P).join(', ')} | Test ${P(tp)}: ${nm(val)} ${k.op} ${nm(k.c)} ${yes ? 'TRUE' : 'FALSE'}`);
      T.add(`أي جهة نظلل؟ ${k.c ? '' : 'الخط يمر على `(0,0)`، فما تنفع للتجربة. '}نجرب \`${P(tp)}\`: \`${nm(val)} ${k.op} ${nm(k.c)}\` ${yes ? 'صح، فنظلل الجهة اللي هي فيها.' : 'غلط، فنظلل الجهة الثانية.'}`, { p: { n: i + 1, cur: i, reg: i + 1, pts: [[...tp, 'test']] }, l: { lines: L() } });
    });
    if (kind === 'infeasible') { lines.push('Empty region → INFEASIBLE'); T.add('ما فيه ولا نقطة تحقق كل الشروط مع بعض. المنطقة فاضية: `infeasible`، ما فيه حل.', { p: { n: C.length, reg: C.length, pts: [] }, l: { lines: L() } }); return { ...T, C, corners: cs, kind, answer: 'INFEASIBLE: no solution' }; }
    const rn = { n: C.length, reg: C.length };
    T.add(`المنطقة المشتركة بين كل الشروط هي الـ feasible region.${open ? ' وانتبه: مفتوحة، ما فيه شي يوقفها.' : ' الحل دايم عند زاوية من زواياها.'}`, { p: { ...rn, pts: [] } });
    const its = []; H.forEach((p, i) => H.forEach((q, j) => { if (j > i) { const x = cross(p, q); if (x && ok(x)) { const A = C[i], B = C[j]; let k = A.a * B.b - B.a * A.b, m = A.c * B.b - B.c * A.b; if (k < 0) { k = -k; m = -m; } its.push({ i, j, x });
      const one = A.b && B.b ? `\`${k === 1 ? '' : nm(k)}x = ${nm(m)}\`، يعني \`x = ${nm(x[0])}\`` : `\`x = ${nm(x[0])}\``;
      lines.push(`Intersection of lines ${i + 1} and ${j + 1}: ${P(x)}`);
      T.add(`نقطة تقاطع الخطين ${i + 1} و ${j + 1}: ${A.b && B.b ? 'نحل المعادلتين ونتخلص من `y`: ' : 'من الخط العمودي '}${one}، ونعوض فيطلع \`y = ${nm(x[1])}\`. النقطة \`${P(x)}\`.`, { p: { ...rn, pts: [[...x, 'cur']] }, l: { lines: L() } }); } } }));
    cs.forEach((p, i) => { rows[i] = [P(p), nm(Z(p))]; T.add(`الزاوية \`${P(p)}\`: نعوض في \`z\` ويطلع \`${nm(Z(p))}\`.`, { p: { ...rn, pts: cs.slice(0, i + 1).map((q, j) => [...q, j === i ? 'cur' : '']) }, z: { rows: clone(rows), hl: { [`${i},*`]: 'cur' } } }); });
    let answer;
    if (kind === 'unbounded') {
      const s = cs.reduce((a, b) => (Z(b) > Z(a) ? b : a)), far = [10, 100].map(t => [s[0] + up[0] * t, s[1] + up[1] * t]);
      lines.push('Region is UNBOUNDED and z → +∞ → no finite optimal solution');
      T.add(`نمشي في الاتجاه المفتوح: ${far.map(p => `عند \`${P(p)}\` يصير \`z = ${nm(Z(p))}\``).join('، و')}. كل ما بعدنا كبر، وما فيه حد يوقفه.`, { p: { ...rn, pts: cs.map(q => [...q, '']), ray: [...s, ...up] }, z: { rows: clone(rows), hl: {} } });
      answer = 'Feasible region is UNBOUNDED (z → +∞): no finite optimal solution'; T.add('الجواب: `UNBOUNDED`، ما فيه حل أمثل محدود. لا تكتب أكبر زاوية كأنها الحل.', { l: { lines: L() } });
    } else {
      const b = cs.indexOf(best); rows[b][1] += ' MAX'; answer = `Optimal: x = ${nm(best[0])}, y = ${nm(best[1])}, Max z = ${nm(Z(best))}`; lines.push(answer);
      T.add(`أكبر قيمة \`${nm(Z(best))}\` عند \`${P(best)}\`. هذا الحل: \`x = ${nm(best[0])}\` و \`y = ${nm(best[1])}\`.`, { p: { ...rn, pts: cs.map((q, j) => [...q, j === b ? 'ok' : '']) }, z: { rows: clone(rows), hl: { [`${b},*`]: 'new' } }, l: { lines: L() } });
    }
    return { ...T, C, corners: cs, its, kind, best, tie, zmax: best && Z(best), open, zt, answer };
  }
  /* ---------- قوائم مطابقة ---------- */
  function statements({ items, intro }) {
    const T = trace([{ id: 's', type: 'state', items: items.map(x => x.q) }]), ans = [];
    T.add(intro, { s: { ans: [] } });
    items.forEach((x, i) => { ans.push(x.a); T.add(x.why, { s: { ans: ans.slice(), cur: i } }); });
    return { ...T, answer: items.map((x, i) => `${i + 1}: ${x.a}`).join(' , ') };
  }
  function venn(steps, answer) { const T = trace([{ id: 'v', type: 'venn' }, { id: 'l', type: 'lines', prose: true }]), lines = []; steps.forEach(([t, on, l]) => { if (l) lines.push(l); T.add(t, { v: { on }, l: { lines: lines.slice() } }); }); return { ...T, answer }; }

  root.E = { INF, sh, r2, sum, setStr, dijkstra, kruskal, subsetSum, knapsackBB, coinRow, change, shiftTable, goodSuffix, strMatch, residual, maxFlow, altPath, bipartite, stable, counting, fold, hashing, activity, huffman, loops, lp, expr, statements, venn };
})(typeof window === 'undefined' ? globalThis : window);
