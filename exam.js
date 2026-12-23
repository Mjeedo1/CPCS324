/* مولّد الأسئلة المشابهة + التصحيح. كل سؤال: {topic, text, show(ويدجتس), form(خانات), trace(الحل المتحرك)} */
(function (root) {
  const E = root.E, GEO = root.GEO;
  function rng(seed) { let a = seed >>> 0; const f = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    f.int = (l, h) => l + Math.floor(f() * (h - l + 1)); f.pick = a => a[f.int(0, a.length - 1)]; f.shuf = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = f.int(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; }; return f; }
  const until = (make, ok) => { for (let i = 0; i < 20000; i++) { const x = make(); if (x && ok(x)) return x; } throw new Error('generator'); };

  /* ---------- مقارنة الإجابات ---------- */
  const lat = s => String(s == null ? '' : s).replace(/[٠-٩]/g, c => '٠١٢٣٤٥٦٧٨٩'.indexOf(c)).replace(/[−–]/g, '-').trim();
  const toks = s => (lat(s).toUpperCase().match(/-?\d*\.?\d+|[A-Z]+\d*|_/g) || []);
  const cmp = {
    num: (v, a) => { const x = parseFloat(lat(v).replace(/[$\s]/g, '').replace(',', '.')); return lat(v) !== '' && Math.abs(x - Number(a)) < 0.06; },
    txt: (v, a) => lat(v).toUpperCase().replace(/\s/g, '') === String(a).toUpperCase().replace(/\s/g, ''),
    dist: (v, a) => { const n = s => { s = lat(s).toLowerCase().replace(/[\s(),]/g, ''); return /^(∞|inf|infinity|-|—|∞[-—])$/.test(s) ? '∞' : s.replace(/[-—]$/, ''); }; return n(v) !== '' && n(v) === n(a); },
    list: (v, a) => toks(v).join() === toks(a).join() && toks(v).length > 0,
    set: (v, a) => toks(v).length > 0 && toks(v).sort().join() === toks(a).sort().join(),
    edge: (v, a) => { const n = s => (lat(s).toLowerCase().match(/[a-z0-9]/g) || []).sort().join(''); return n(v) !== '' && n(v) === n(a); },
    sets: (v, a) => { const n = s => lat(s).split(/[\/;|\n]|\}\s*,?\s*\{?/).map(x => toks(x).map(Number).sort((p, q) => p - q).join()).filter(Boolean).sort().join('|'); return n(v) !== '' && n(v) === n(a); },
    pts: (v, a) => { const n = s => { const t = toks(s).map(Number), r = []; if (t.length % 2 || t.some(isNaN)) return ''; for (let i = 0; i < t.length; i += 2) r.push(t[i] + ',' + t[i + 1]); return [...new Set(r)].sort().join('|'); }; return n(v) !== '' && n(v) === n(a); },
    sel: (v, a) => v === a
  };
  const check = (f, v) => (f.ok ? !!f.ok(lat(v)) : cmp[f.k](v, f.a));
  const fieldsOf = q => { const r = []; q.form.forEach(b => { if (b.rows) b.rows.forEach(x => x.forEach(c => c && c.id && r.push(c))); if (b.items) b.items.forEach(i => r.push(i.f)); }); return r; };
  function grade(q, vals) {
    const res = {}; let got = 0, tot = 0;
    if (q.custom) q.custom(vals, res);
    fieldsOf(q).forEach(f => { const w = f.wt === undefined ? 1 : f.wt; if (!(f.id in res)) res[f.id] = check(f, vals[f.id]); tot += w; got += res[f.id] === true ? w : typeof res[f.id] === 'number' ? w * res[f.id] : 0; });
    return { res, frac: tot ? got / tot : 0 };
  }
  let n = 0; const F = (k, a, o = {}) => ({ id: 'f' + n++, k, a: String(a), ...o });
  const start = t => t.w.filter(w => w.id !== 't' && w.id !== 'l').map(w => ({ spec: w, state: t.steps[0].s[w.id] }));

  /* ---------- المولدات ---------- */
  const gen = {
    dijkstra(r) {
      const topo = r.pick([
        { g: GEO.G1, dir: true, s: 's', e: [['s', 't'], ['s', 'y'], ['t', 'x'], ['t', 'y', 26], ['y', 't', 26], ['y', 'x'], ['y', 'z'], ['x', 'z', 26], ['z', 'x', 26]] },
        { g: GEO.G1, dir: false, s: 's', e: [['s', 't'], ['s', 'y'], ['t', 'x'], ['t', 'y', 0, .3], ['y', 'x'], ['y', 'z'], ['x', 'z'], ['s', 'z', 0, .7]] },
        { g: GEO.G3, dir: true, s: 'a', e: [['a', 'b'], ['a', 'd'], ['a', 'e', 0, .55], ['b', 'c'], ['d', 'c', 0, .3], ['d', 'e'], ['c', 'e']], k: 5 },
        { g: GEO.GK2, dir: false, s: 'a', e: [['a', 'b'], ['b', 'c'], ['a', 'd'], ['b', 'd'], ['c', 'd'], ['c', 'e'], ['d', 'e']] }]);
      const t = until(() => E.dijkstra({ nodes: topo.g, directed: topo.dir, src: topo.s, edges: topo.e.map(([u, v, b, p]) => [u, v, r.int(1, 12) * (topo.k || 1), b || 0, p]) }), x => !x.ties && x.updates >= 2 && x.ids.every(v => x.d[v] < Infinity));
      const rows = t.rows.map((row, i) => i === 0 ? [row[0], row[1], ...row.slice(3)] : [row[0], F('txt', t.order[i], { ok: v => (lat(v).match(/[a-z]/i) || [''])[0].toLowerCase() === t.order[i], ph: 'u*', show: row[1] }),
        ...t.ids.map((v, c) => (v === topo.s ? row[3 + c] : F('dist', row[3 + c], { ph: '' })))]);
      return { text: `Apply Dijkstra’s algorithm on the ${topo.dir ? 'directed' : 'undirected'} graph from source ${topo.s}. Fill the table at each iteration.`, hint: 'الصف 0 محلول كمثال. اكتب المسافة والأب كذا: `8y` أو `8 (y)`. والمسافة المجهولة اكتبها `inf` أو `-`.', show: start(t).slice(0, 1), plain: true, form: [{ head: ['Iter', 'u*', ...t.ids.map(v => `d[${v}]`)], rows }], trace: t };
    },
    subset(r) {
      const t = until(() => { const S = r.shuf([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]).slice(0, r.int(4, 5)).sort((a, b) => a - b); const x = E.subsetSum({ S, d: r.int(9, 18) }); x.S = S; return x; }, x => x.sols.length >= 2 && x.sols.length <= 3 && x.nodes.length <= 34 && ['over', 'low', 'sol', 'exc'].every(k => x.nodes.some(q => q.kind === k)));
      const d = E.sum(t.sols[0]), by = k => r.shuf(t.nodes.filter(q => q.id && q.kind === k));
      const pick = [...by('over').slice(0, 1), ...by('low').slice(0, 1), ...by('sol').slice(0, 1), ...by('exc').slice(0, 1), ...by('inc').slice(0, 1)].sort((a, b) => a.id - b.id);
      const opts = [['go', 'نكمل'], ['over', 'PRUNE: s > d'], ['low', 'PRUNE: s + rem < d'], ['sol', 'SOLUTION']];
      return { text: `Apply Backtracking to solve Subset-Sum for S = {${t.S.join(', ')}} and d = ${d}. Find ALL valid subsets.`, hint: 'كل صف نقطة من الشجرة. احسب `s` والباقي `rem`، وقرر وش يصير لها. وفي الحلول افصل بين كل مجموعة والثانية بـ `/`، مثل `2,4,7 / 2,11`.', show: [],
        form: [{ head: ['وصلنا عند', 'Subset', 's', 'rem', 'القرار'], rows: pick.map(q => [`w${q.i + 1} = ${q.w}`, E.setStr(q.set), F('num', q.s, { wt: .5 }), F('num', q.rem, { wt: .5 }), F('sel', { inc: 'go', exc: 'go' }[q.kind] || q.kind, { opts })]) },
          { items: [{ label: 'كل المجموعات الصحيحة', f: F('sets', t.sols.map(s => s.join(',')).join(' / '), { wt: 5, wide: true, ltr: true }) }] }], trace: t };
    },
    np(r) {
      const o = [['P', 'P class'], ['NP', 'NP class'], ['NPC', 'NP-Complete'], ['H', 'Horspool'], ['BM', 'Boyer-Moore'], ['BF', 'Brute Force'], ['U', 'Undecidable'], ['I', 'Intractable']];
      const pool = [['Decision problems solvable in polynomial time by a deterministic algorithm belong to ____.', 'P', 'المفتاح `deterministic` مع polynomial: `P`.'], ['A candidate solution can be verified in polynomial time. This defines ____.', 'NP', 'المفتاح `verified`: `NP`.'], ['Every problem in NP is polynomial-time reducible to a problem that is ____.', 'NPC', 'كل NP تتحول له: `NP-Complete`.'], ['3-SAT, Clique and Hamiltonian circuit are examples of ____ problems.', 'NPC', 'هذي الأمثلة المشهورة لـ `NP-Complete`.'], ['Solving one ____ problem in polynomial time would prove P = NP.', 'NPC', 'وحدة منها تكفي: `NP-Complete`.'], ['Minimum spanning tree (decision version) is known to be in ____, the smallest class that contains it.', 'P', 'الـ MST ينحل بسرعة: `P`.'], ['Problems solvable by a nondeterministic polynomial algorithm form ____.', 'NP', 'المفتاح `nondeterministic`: `NP`.'], ['A problem for which no algorithm can exist (e.g. the halting problem) is ____.', 'U', 'ما فيه خوارزمية أصلًا: `Undecidable`.'], ['A problem that can be solved, but not in polynomial time, is called ____.', 'I', 'ينحل لكن ببطء: `Intractable`.'], ['____ uses two shift tables: bad-symbol and good-suffix.', 'BM', 'جدولين: `Boyer-Moore`.'], ['____ simplifies Boyer-Moore by using a single shift table.', 'H', 'جدول واحد: `Horspool`.'], ['____ always shifts the pattern by exactly one position after a mismatch.', 'BF', 'خانة وحدة كل مرة: `Brute Force`.'], ['In ____ the shift depends on the text character aligned with the last pattern character.', 'H', 'الحرف تحت آخر خانة: `Horspool`.'], ['In ____ the shift is max(d₁, d₂) when k > 0.', 'BM', '`max(d₁, d₂)`: `Boyer-Moore`.'], ['____ contains the hardest problems in NP.', 'NPC', '`hardest in NP`: `NP-Complete`.']];
      const it = [...r.shuf(pool.slice(0, 9)).slice(0, 4), ...r.shuf(pool.slice(9)).slice(0, 2)], nm = Object.fromEntries(o);
      return { text: 'Complete each statement with the correct term.', hint: 'الخيار ممكن يتكرر أكثر من مرة.', show: [], form: [{ head: ['Statement', 'Answer'], prose: true, rows: it.map(x => [x[0], F('sel', x[1], { opts: o })]) }], trace: E.statements({ intro: 'ندور الكلمة المفتاحية في كل جملة.', items: it.map(x => ({ q: x[0], a: nm[x[1]], why: x[2] })) }) };
    },
    flow(r) {
      const topo = r.pick([[['1', '2'], ['1', '3'], ['2', '5'], ['2', '4'], ['3', '4'], ['5', '6'], ['4', '6']], [['1', '2'], ['1', '3'], ['2', '5'], ['4', '2'], ['3', '4'], ['5', '6'], ['4', '6']]]);
      const t = until(() => E.maxFlow({ nodes: GEO.GF, s: '1', t: '6', edges: topo.map(e => [...e, r.int(2, 9)]) }), x => x.aug.length === 3 && x.S.length > 1 && x.total >= 6), ed = t.w[0].edges;
      const rows = [0, 1, 2, 3, 4].map(i => [String(i + 1), F('txt', t.aug[i] ? t.aug[i].path.join('-') : '', { wt: 0, ph: i ? '' : '1-2-…-6', wide: true, ltr: true }), F('num', t.aug[i] ? t.aug[i].D : '', { wt: 0 })]);
      const all = F('num', 1, { wt: 5, hidden: true }), tot = F('num', t.total, { wt: 3 });
      const cut = F('set', t.S.join(','), { wt: 2, ph: '1,…', ok: v => { const S = toks(v); return S.includes('1') && !S.includes('6') && S.every(x => GEO.GF[x]) && E.sum(ed.filter(e => S.includes(e[0]) && !S.includes(e[1])).map(e => e[2])) === t.total; } });
      return { text: 'Find the maximum flow from source 1 to sink 6 using the informal augmenting-path method. Show each path and its bottleneck Δ, then the max flow and a minimum cut.', hint: 'اكتب المسار كذا: `1-2-5-6`. أي ترتيب صحيح مقبول، والصفوف الزايدة اتركها فاضية.', show: start(t), trace: t, multi: 'فيه أكثر من ترتيب صحيح للمسارات. هذا واحد منها.',
        form: [{ head: ['Step', 'Augmenting path', 'Δ'], rows }, { items: [{ label: 'Max flow', f: tot }, { label: 'Min-cut: نقاط S (جهة المصدر)', f: cut }, { label: '', f: all }] }],
        custom(vals, res) {
          const f = ed.map(() => 0); let good = 0, used = 0, sent = 0, broken = false;
          rows.forEach(([, p, d]) => { const P = lat(vals[p.id]).match(/\d/g) || []; if (!P.length && !lat(vals[d.id])) { res[p.id] = res[d.id] = null; return; } used++;
            const hop = P.slice(1).map((v, i) => E.residual(ed, f, P[i], v)), ok = !broken && P[0] === '1' && P[P.length - 1] === '6' && new Set(P).size === P.length && hop.every(Boolean); res[p.id] = ok;
            if (!ok) { res[d.id] = false; broken = true; return; } const D = Math.min(...hop.map(h => h.r)); res[d.id] = cmp.num(vals[d.id], D); hop.forEach(h => (f[h.i] += h.dir * D)); sent += D; if (res[d.id]) good++; });
          res[all.id] = used ? (good / used) * (sent / t.total) : 0;
        } };
    },
    bip(r) {
      const V1 = ['1', '2', '3', '4'], V2 = ['5', '6', '7', '8'];
      const t = until(() => { const e = []; V1.forEach(a => V2.forEach(b => { if (r() < .45) e.push([a, b]); })); if (!V1.every(a => e.some(x => x[0] === a)) || !V2.every(b => e.some(x => x[1] === b)) || e.length > 9) return null; const i = r.pick(e); const x = E.bipartite({ V1, V2, edges: e, init: [i] }); x.e = e; x.i = i; return x; }, x => x.size >= 3 && x.aug.some(p => p.length >= 4));
      const has = (a, b) => t.e.some(e => e[0] === a && e[1] === b), fs = V1.map(v => F('txt', t.M[v] || '-', { wt: 0, ph: '-' })), all = F('num', 1, { wt: 6, hidden: true }), path = F('txt', '', { wt: 2, wide: true, ltr: true, ph: '2-5-1-7' });
      const first = {}; first[t.i[0]] = t.i[1]; path.a = t.aug[0].join('-');
      path.ok = v => { const P = v.match(/\d/g) || [], used = b => Object.values(first).includes(b); if (P.length < 2 || P.length % 2 || new Set(P).size !== P.length || !V1.includes(P[0]) || first[P[0]] || used(P[P.length - 1])) return false; return P.slice(1).every((v, i) => (i % 2 ? first[v] === P[i] : has(P[i], v) && first[P[i]] !== v)); };
      return { text: `Find a maximum matching starting from M₁ = {(${t.i.join(',')})}. Give the first augmenting path, the final matching and its size.`, hint: 'لكل نقطة فوق اكتب مين ارتبطت فيه تحت، و `-` إذا بقت فاضية. أي أقصى matching صحيح مقبول.', show: start(t), trace: t, multi: 'فيه أكثر من matching صحيح بنفس العدد. هذا واحد منها.',
        form: [{ items: [{ label: 'أول augmenting path', f: path }] }, { head: V1, rows: [fs] }, { items: [{ label: '|M|', f: F('num', t.size, { wt: 2 }) }, { label: '', f: all }] }],
        custom(vals, res) { const seen = {}; let c = 0; V1.forEach((v, i) => { const b = (lat(vals[fs[i].id]).match(/\d/) || [''])[0]; if (!b) { res[fs[i].id] = null; return; } const ok = has(v, b) && !seen[b]; seen[b] = 1; res[fs[i].id] = ok; if (ok) c++; else c--; }); res[all.id] = Math.max(0, c) / t.size; if (c === t.size) V1.forEach((v, i) => { if (res[fs[i].id] === null) res[fs[i].id] = true; }); } };
    },
    kruskal(r) {
      const topo = r.pick([{ g: GEO.GK1, e: ['ab', 'ae', 'be', 'ac', 'bd', 'ce', 'de', 'cd'] }, { g: GEO.GK2, e: ['ab', 'bc', 'ad', 'bd', 'cd', 'ce', 'de'] }]);
      const neg = r() < .3;
      const t = until(() => { const w = r.shuf(Array.from({ length: 12 }, (_, i) => i + (neg ? -4 : 1)).filter(Boolean)); return E.kruskal({ nodes: topo.g, edges: topo.e.map((e, i) => [e[0], e[1], w[i]]) }); }, x => x.early >= 1);
      const o = [['ACCEPT', 'ACCEPT'], ['REJECT', 'REJECT']];
      return { text: 'Apply Kruskal’s algorithm. Sort all edges, accept or reject each one, and compute the total MST weight.', hint: 'اكتب الـ edge كذا: `ab`. عبّ كل الصفوف حتى المرفوضة.', show: start(t), trace: t, form: [{ head: ['#', 'Edge', 'Weight', 'Decision'], rows: t.sorted.map((e, i) => [String(i + 1), F('edge', e.u + e.v), F('num', e.w), F('sel', t.rows[i][3], { opts: o })]) }, { items: [{ label: 'Total MST weight', f: F('num', t.total, { wt: 4 }) }] }] };
    },
    bb(r) {
      const t = until(() => { const items = Array.from({ length: 4 }, () => [r.int(1, 5), r.int(3, 15)]), W = r.int(5, 9), x = E.knapsackBB({ W, items }); x.W = W; x.src = items; return x; }, x => {
        const rt = x.items.map(i => i.r), ub = x.nodes.filter(n => !n.bad).map(n => E.r2(n.ub)); let opt = 0, best = 0; for (let m = 0; m < 16; m++) { let w = 0, v = 0; x.src.forEach(([a, b], i) => { if (m >> i & 1) { w += a; v += b; } }); if (w <= x.W) { if (v > best) { best = v; opt = 1; } else if (v === best) opt++; } }
        return new Set(rt.map(E.r2)).size === 4 && opt === 1 && best === x.best.v && x.nodes.length >= 9 && x.nodes.length <= 13 && x.best.set.length > 1 && x.nodes.some(n => n.bad); });
      const ns = t.nodes.filter(q => !q.bad).slice(0, 6);
      return { text: `Solve the 0-1 Knapsack with W = ${t.W} using Branch-and-Bound: sort by v/w, then compute ub = v + (W − w) × (vᵢ₊₁/wᵢ₊₁).`, hint: 'الكسور قربها لخانتين. وإذا امتلأت الشنطة أو خلصت العناصر فالـ `ub = v`.', show: [{ spec: { id: 'x', type: 'table', head: ['Item', 'w', 'v'] }, state: { rows: t.src.map(([w, v], i) => [String(i + 1), String(w), '$' + v]) } }], trace: t,
        form: [{ items: [{ label: 'ترتيب العناصر حسب v/w', f: F('list', t.order.join(','), { wt: 3, ph: '2,4,3,1', ltr: true }) }] }, { head: ['Node', 'w', 'v', 'ub'], rows: ns.map(q => [q.name, F('num', q.w, { wt: .5 }), F('num', q.v, { wt: .5 }), F('num', E.r2(q.ub))]) }, { items: [{ label: 'العناصر المختارة', f: F('set', t.best.set.join(','), { wt: 2, ltr: true }) }, { label: 'Max value', f: F('num', t.best.v, { wt: 2 }) }] }] };
    },
    coinrow(r) {
      const t = until(() => { const C = Array.from({ length: 6 }, () => r.int(1, 12)), x = E.coinRow({ C }); x.C = C; return x; }, x => !x.ties && x.pick.join() !== '2,4,6' && x.pick.join() !== '1,3,5');
      return { text: `There are 6 coins in a row: C = [${t.C.join(', ')}]. Maximize the total value with no two adjacent coins. Fill F[0..6] and state the selected coins.`, hint: 'في العملات المختارة اكتب مواقعها `i` مثل `2,4,6`، مو قيمها.', show: [], trace: t,
        form: [{ head: ['i', '0', '1', '2', '3', '4', '5', '6'], rows: [['C[i]', '—', ...t.C.map(String)], ['F[i]', '0', ...t.F.slice(1).map(v => F('num', v))]] }, { items: [{ label: 'Maximum value', f: F('num', t.F[6]) }, { label: 'مواقع العملات المختارة', f: F('set', t.pick.join(','), { wt: 3, ltr: true }) }] }] };
    },
    change(r) {
      const t = until(() => { const D = [1, ...r.shuf([3, 4, 5, 6, 7, 8]).slice(0, r.int(2, 3)).sort((a, b) => a - b)], N = r.int(8, 12), x = E.change({ D, n: N }); x.D = D; x.N = N; let g = 0, k = N; [...D].reverse().forEach(d => { g += Math.floor(k / d); k %= d; }); x.gr = g; return x; }, x => x.gr > x.F[x.N]);
      return { text: `Apply DP Change-Making for n = ${t.N} using D = {${t.D.join(', ')}}. Fill F[0..${t.N}] and list the chosen coins.`, hint: 'العملات اكتبها كذا: `4+5`. أي مجموعة صحيحة بأقل عدد مقبولة.', show: [], trace: t,
        form: [{ head: ['i', ...t.F.map((_, i) => String(i))], rows: [['F[i]', '0', ...t.F.slice(1).map(v => F('num', v))]] }, { items: [{ label: `F[${t.N}]`, f: F('num', t.F[t.N]) }, { label: 'العملات', f: F('list', t.coins.join('+'), { wt: 3, ltr: true, ok: v => { const c = (v.match(/\d+/g) || []).map(Number); return c.length === t.F[t.N] && c.every(x => t.D.includes(x)) && E.sum(c) === t.N; } }) }] }] };
    },
    str(r, bm) {
      const W = ['SEE', 'BOB', 'BAN', 'NAB', 'CAB', 'ABA', 'BOA', 'TAB', 'COCO', 'BARN', 'NANA', 'BEAR', 'ROAR'], Ps = ['BANANA', 'BAOBAB', 'ABACAB', 'CABANA', 'BARBER', 'COCOA', 'RADAR', 'ROTOR'];
      const t = until(() => { const dna = r() < .35, P = dna ? Array.from({ length: 5 }, () => r.pick('ACGT')).join('') : r.pick(Ps); const T = dna ? Array.from({ length: r.int(8, 13) }, () => r.pick('ACGT')).join('') + P : [...r.shuf(W).slice(0, r.int(2, 3)), P, ...(r() < .5 ? [r.pick(W)] : [])].join('_'); const x = E.strMatch({ P, T, bm }); x.P = P; x.T = T; return x; },
        x => x.T.length <= 24 && x.al.length >= 3 && x.al.length <= 5 && x.found >= 0 && x.al.slice(0, -1).some(a => a.k > 0) && (!bm || x.al.some(a => a.d2 > a.d1)));
      const pc = [...new Set(t.P)].sort(), other = t.chars.find(c => !t.P.includes(c)), hd = [...pc, ...(other ? ['غيرها'] : [])], sv = [...pc.map(c => t.t[c]), ...(other ? [t.P.length] : [])];
      const form = [{ head: ['c', ...hd], rows: [[bm ? 't₁(c)' : 't(c)', ...sv.map(v => F('num', v))]] }];
      if (bm) form.push({ head: ['k', ...t.gs.map(g => String(g.k))], rows: [['d₂(k)', ...t.gs.map(g => F('num', g.val))]] });
      form.push({ head: ['محاولة', 'البداية (index)', 'k المتطابق', 'الإزاحة'], rows: t.al.map((a, i) => [String(i + 1), i ? F('num', a.i) : '0', F('num', a.k), a.s ? F('num', a.s) : 'MATCH']) });
      return { text: `Using ${bm ? 'Boyer-Moore' : 'Horspool'}, construct the shift table${bm ? 's' : ''} for P = "${t.P}" (m = ${t.P.length}) and trace the search in T = "${t.T}".`, hint: '`k` هو كم حرف طابق من اليمين قبل الاختلاف. الفهرس يبدأ من `0`.', show: [{ spec: { id: 'm', type: 'match', T: t.T, P: t.P }, state: { at: 0, hl: {} } }], trace: t, form };
    },
    horspool(r) { return gen.str(r, false); }, bm(r) { return gen.str(r, true); },
    loops(r) {
      const a = r.int(2, 5), D = (l, rows) => ({ label: l, rows }), R = (k, c) => Array(k).fill(c);
      const T = [
        () => ({ code: [`for i = ${a} to n do`, '    for j = 0 to C do', '        x ← x + 1'], note: ' (C is a constant)', dots: [D(`(n − ${a - 1}) صف، كل صف C + 1`, R(5, 5))], q: [['عدد مرات اللوب الداخلي', 'C + 1', ['C', 'C − 1', 'n']], ['T(n)', `(n − ${a - 1})(C + 1)`, [`(n − ${a})(C + 1)`, `(n − ${a - 1})C`, 'n²']], ['الـ Θ', 'Θ(n)', ['Θ(n²)', 'Θ(1)', 'Θ(n log n)']]], f: [`T(n) = S(i=${a},n) S(j=0,C) 1`, `= (n − ${a} + 1)(C + 1) = (n − ${a - 1})(C + 1)`, '∈ Θ(n)'], why: ['الداخلي من `0` إلى `C` يعني `C + 1`.', `الخارجي: \`n − ${a} + 1 = n − ${a - 1}\`، ونضربهم.`, '`C` ثابت، فيبقى `n`.'] }),
        () => ({ code: ['for i ← 1 to n-1 do', '    for j ← i+1 to n do', '        c ← c + 1'], dots: [D('مثلث ناقص: n − i كل صف', [7, 6, 5, 4, 3, 2, 1])], q: [['عدد مرات اللوب الداخلي', 'n − i', ['n', 'n − i + 1', 'i']], ['T(n)', 'n(n − 1)/2', ['n(n + 1)/2', 'n²', 'n(n − 1)']], ['الـ Θ', 'Θ(n²)', ['Θ(n)', 'Θ(n log n)', 'Θ(n³)']]], f: ['T(n) = S(i=1,n−1) S(j=i+1,n) 1', '= S(i=1,n−1) (n − i) = n(n − 1)/2', '∈ Θ(n²)'], why: ['من `i+1` إلى `n`: `n − (i+1) + 1 = n − i`.', 'المجموع `(n−1) + … + 1 = n(n−1)/2`.', 'الأعلى `n²`.'] }),
        () => ({ code: ['for i ← 1 to n do', '    j ← n', '    while j > 1 do', '        j ← j / 2'], dots: [D('كل صف log₂ n', R(8, 3))], q: [['عدد مرات الـ while', 'log₂ n', ['n', 'n/2', '√n']], ['T(n)', 'n log₂ n', ['n + log₂ n', 'n²', 'n²/2']], ['الـ Θ', 'Θ(n log n)', ['Θ(n)', 'Θ(log n)', 'Θ(n²)']]], f: ['while: ⌊log₂ n⌋', 'T(n) = S(i=1,n) log₂ n = n log₂ n', '∈ Θ(n log n)'], why: ['نقسم على 2 كل مرة: `log₂ n`.', 'الـ `while` داخل الـ `for`، فنضرب ما نجمع.', 'النتيجة `Θ(n log n)`.'] }),
        () => ({ code: ['i ← n', 'while i > 1 do', '    i ← i / 2', 'for j ← 1 to n do', '    x ← x + 1'], dots: [D('while: log₂ n', [3]), D('for: n', [8])], q: [['عدد مرات الـ while', 'log₂ n', ['n', 'n/2', 'n log₂ n']], ['T(n)', 'log₂ n + n', ['n log₂ n', 'n²', '2n']], ['الـ Θ', 'Θ(n)', ['Θ(log n)', 'Θ(n log n)', 'Θ(n²)']]], f: ['while: ⌊log₂ n⌋', 'T(n) = log₂ n + n', '∈ Θ(n)'], why: ['القسمة على 2: `log₂ n`.', 'ورا بعض مو داخل بعض، فنجمع.', 'الأكبر `n`.'] }),
        () => ({ code: ['for i ← 0 to n-1 do  s[i] ← 0', 'for i ← 0 to n-1 do', '    for j ← 0 to n-1 do  s[i] ← s[i] + a[i][j]', '    for k ← 0 to n-1 do  b[i][k] ← s[i]'], dots: [D('التجهيز: n', [6]), D('كل لفة n + n', R(6, 12))], q: [['شغل اللفة الوحدة من اللوب الكبير', '2n', ['n²', 'n', 'n + 1']], ['T(n)', '2n² + n', ['n² + n', 'n³ + n', '2n²']], ['الـ Θ', 'Θ(n²)', ['Θ(n)', 'Θ(n³)', 'Θ(n² log n)']]], f: ['T(n) = S(i=0,n−1) 1 + S(i=0,n−1) ( S(j=0,n−1) 1 + S(k=0,n−1) 1 )', '= n + S(i=0,n−1) 2n = 2n² + n', '∈ Θ(n²)'], why: ['لوبين جنب بعض: `n + n = 2n`.', '`n` لفات في `2n`، ونضيف التجهيز `n`.', 'الأعلى `n²`.'] }),
        () => ({ code: ['for i = 0 to C do  m[0][i] = 0', `for i = 1 to n do`, '    for j = 0 to C do', '        m[i][j] = max(m[i-1][j], j)'], note: ' (C is a constant)', dots: [D('الأول: C + 1', [5]), D('n صفوف × (C + 1)', R(6, 5))], q: [['عدد مرات اللوب الأول', 'C + 1', ['C', 'n', 'C − 1']], ['T(n)', '(n + 1)(C + 1)', ['n(C + 1)', '(n + 1)C', 'n² + C']], ['الـ Θ', 'Θ(n)', ['Θ(n²)', 'Θ(1)', 'Θ(n log n)']]], f: ['T(n) = S(i=0,C) 1 + S(i=1,n) S(j=0,C) 1', '= (C + 1) + n(C + 1) = (n + 1)(C + 1)', '∈ Θ(n)'], why: ['من `0` إلى `C`: `C + 1`.', 'هنا الثاني `n` لفات كاملة، وناخذ `(C+1)` عامل مشترك.', '`C` ثابت: خطي.'] })
      ];
      const x = r.pick(T)();
      return { text: 'Perform a formal asymptotic analysis by converting the loops into summations.' + (x.note || ''), hint: '', show: [{ spec: { id: 'c', type: 'code', code: x.code }, state: { hl: [] } }], form: [{ items: x.q.map(([l, a, w]) => ({ label: l, radio: true, f: F('sel', a, { opts: r.shuf([a, ...w]).map(o => [o, o]) }) })) }],
        trace: E.loops({ code: x.code, dots: x.dots, answer: 'T(n) = ' + x.q[1][1] + ' ∈ ' + x.q[2][1], steps: [['نحدد اللوبات ونحسب كل واحد.', [], 0, ''], ...x.why.map((w, i) => [w, [], x.dots.length, x.f[i]])] }) };
    },
    stable(r) {
      const M = ['X', 'Y', 'Z'], W = ['A', 'B', 'C'];
      const t = until(() => { const men = {}, women = {}; M.forEach(m => (men[m] = r.shuf(W))); W.forEach(w => (women[w] = r.shuf(M))); return E.stable({ men, women }); }, x => x.steps2.length >= 5);
      return { text: 'Run Gale-Shapley (men propose) on the preference lists and state the final stable matching.', hint: 'في «عرض على» اكتب كل اللي تقدم لهم بالترتيب، مثل `C,A`.', show: start(t).slice(0, 2), trace: t, form: [{ head: ['Man', 'عرض على (بالترتيب)', 'الشريكة النهائية'], rows: M.map(m => [m, F('list', t.prop[m].join(','), { ltr: true }), F('txt', t.fin[m])]) }, { items: [{ label: 'عدد العروض الكلي', f: F('num', t.steps2.length) }] }] };
    },
    counting(r) {
      const l = r.int(10, 40), K = r.int(4, 5), A = until(() => Array.from({ length: 6 }, () => l + r.int(0, K - 1)), a => a.includes(l) && a.includes(l + K - 1) && new Set(a).size >= 3 && new Set(a).size < 6), t = E.counting({ A, l, u: l + K - 1 });
      return { text: `Apply Distribution Counting Sort to A[0..5] = [${A.join(', ')}] (l = ${l}, u = ${l + K - 1}). Show the frequencies, D, and the placement from i = 5 down to 0.`, hint: '`D` هنا قبل ما نبدأ التوزيع.', show: [], trace: t, form: [{ head: ['key', ...t.fr.map((_, j) => String(l + j))], rows: [['Freq', ...t.fr.map(v => F('num', v))], ['D[j]', ...t.D0.map(v => F('num', v))]] }, { head: ['i', ...t.pl.map(p => String(p.i))], rows: [['A[i]', ...t.pl.map(p => String(A[p.i]))], ['الموقع في S', ...t.pl.map(p => F('num', p.pos))]] }] };
    },
    hash(r) {
      const W = ['SALAM', 'NOUR', 'MAKKAH', 'JEDDAH', 'BOOK', 'EXAM', 'QALAM', 'BAHAR', 'FAJR', 'ASR', 'TAMR', 'ZAMZAM', 'HAJJ', 'CODE', 'GRAPH', 'TREE', 'DATA', 'STACK'], t = until(() => E.hashing({ keys: r.shuf(W).slice(0, 5) }), x => x.put.filter(p => p.h !== p.s).length >= 1 && x.put.filter(p => p.h !== p.s).length <= 3);
      return { text: `Insert ${t.put.map(p => p.key).join(', ')} (in this order) into a hash table of size m = 10. Use 0-based letters (A=0 … Z=25), sum them, fold the digits until one digit remains, and resolve collisions with linear probing.`, hint: 'A0 B1 C2 D3 E4 F5 G6 H7 I8 J9 K10 L11 M12 N13 O14 P15 Q16 R17 S18 T19 U20 V21 W22 X23 Y24 Z25', show: [], trace: t, form: [{ head: ['Key', 'h(key)', 'الخانة النهائية'], rows: t.put.map(p => [p.key, F('num', p.h), F('num', p.s)]) }] };
    },
    activity(r) {
      const t = until(() => { let f = r.int(2, 4); const S = [], N = []; for (let i = 0; i < 7; i++) { N.push(f); S.push(Math.max(0, f - r.int(1, 6))); f += r.int(1, 2); } const x = E.activity({ s: S, f: N }); x.s = S; x.f = N; return x; }, x => x.sel.length >= 3 && x.sel.length <= 4);
      const o = [['y', 'SELECT'], ['n', 'skip']];
      return { text: 'Trace the activity selector on the 7 activities (sorted by finish time) and output the maximum compatible set.', hint: '', show: [], trace: t, form: [{ head: ['i', 's[i]', 'f[i]', 'القرار'], rows: t.s.map((s, i) => [`a${i + 1}`, String(s), String(t.f[i]), F('sel', t.sel.includes(i + 1) ? 'y' : 'n', { opts: o })]) }, { items: [{ label: 'عدد الأنشطة المختارة', f: F('num', t.sel.length, { wt: 2 }) }] }] };
    },
    lp(r) {
      const p1 = () => ({ a: r.int(1, 3), b: r.int(1, 3), op: '≤', c: r.int(3, 18) });
      const t = until(() => { const k = r(), c1 = k < .3 ? { a: -1, b: 1, op: '≤', c: r.int(1, 4) } : k < .55 ? { a: 1, b: 0, op: '≤', c: r.int(2, 6) } : p1(); const x = E.lp({ z: [r.int(1, 6), r.int(1, 6)], cons: [c1, p1()] }); return x; },
        x => x.kind === 'optimal' && !x.tie && x.its.length === 1 && x.corners.length === 4 && x.corners.every(p => p.every(Number.isInteger)) && x.C.every(k => k.pts.every(p => p.every(q => Number.isInteger(q) && q <= 12))) && x.its[0].x.every(q => q > 0));
      const S = [['opt', 'Optimal solution at a corner'], ['unb', 'Unbounded'], ['inf', 'Infeasible']], a = r.int(2, 5), b = a + r.int(1, 4), c = r.int(2, 6);
      const [q2, k2, w2] = r.pick([[`Maximize x + y subject to: x + y ≤ ${a}, x + y ≥ ${b}`, 'inf', `مستحيل المجموع يكون \`≤ ${a}\` و \`≥ ${b}\` مع بعض. المنطقة فاضية: \`infeasible\`.`], [`Maximize x + y subject to: y ≤ x + ${a}`, 'unb', 'ما فيه شي يوقف `x`، فنكبّرها ونكبّر `z` بلا حد: `unbounded`.'], [`Maximize 2x + y subject to: y ≤ ${c}`, 'unb', 'فيه حد على `y` بس، و `x` مفتوحة: `unbounded`.'], [`Maximize x + 2y subject to: x ≤ ${a}, y ≤ ${c}`, 'opt', `المنطقة مستطيل مقفول، والحل عند \`(${a},${c})\`.`], [`Maximize x + y subject to: x ≥ ${b}, x ≤ ${a}`, 'inf', `ما فيه \`x\` أكبر من \`${b}\` وأصغر من \`${a}\` بنفس الوقت: \`infeasible\`.`]]);
      t.add(`الفقرة (b): ${w2}`);
      const tf = [['T', 'TRUE'], ['F', 'FALSE']], num = (p, i) => (p ? F('num', p[i]) : '—');
      return { text: `(a) Solve geometrically: Maximize z = ${t.zt} subject to: ${t.C.map(k => k.t).join(', ')}, x ≥ 0, y ≥ 0.\n(b) Classify: ${q2}, x ≥ 0, y ≥ 0.`, hint: 'ارسمها على ورقة أول. والنقاط اكتبها كذا: `(0,0) (2,0)`.', show: [], trace: t,
        form: [{ head: ['Line', 'y (x=0)', 'x (y=0)', 'Test (0,0)'], rows: t.C.map(k => [`${E.expr(k.a, k.b)} = ${k.c}`, num(k.b && [0, k.c / k.b], 1), num(k.a && [k.c / k.a, 0], 0), F('sel', k.yes ? 'T' : 'F', { opts: tf })]) },
          { items: [{ label: 'نقطة تقاطع الخطين', f: F('list', t.its[0].x.join(','), { wt: 2, ph: '(x,y)', show: `(${t.its[0].x.join(',')})` }) }, { label: 'كل زوايا المنطقة', f: F('pts', t.corners.map(p => `(${p.join(',')})`).join(' '), { wt: 3, wide: true, ltr: true }) }, { label: 'x', f: F('num', t.best[0], { wt: 1 }) }, { label: 'y', f: F('num', t.best[1], { wt: 1 }) }, { label: 'Max z', f: F('num', t.zmax, { wt: 2 }) }, { label: 'الفقرة (b)', radio: true, f: F('sel', k2, { wt: 2, opts: S }) }] }] };
    },
    iter(r) {
      const pool = [
        ['Iterative Improvement is primarily used for:', 'Optimization problems', ['Sorting problems', 'String matching problems', 'Undecidable problems'], 'ندور الأحسن: `optimization`.'],
        ['An Iterative Improvement algorithm always begins with:', 'A feasible solution', ['An optimal solution', 'An infeasible solution', 'All possible solutions'], 'يبدأ من حل مسموح `feasible`.'],
        ['A feasible solution is:', 'A solution that satisfies all constraints', ['The solution with the best objective value', 'A solution that satisfies at least one constraint', 'The last solution the algorithm visits'], '`feasible` يعني يحقق كل الشروط.'],
        ['An Iterative Improvement algorithm terminates when:', 'No allowed local change improves the objective', ['A fixed number of steps has passed', 'All solutions have been tried', 'The first solution is found'], 'يوقف لما ما يبقى تغيير يحسّن.'],
        ['The local vs. global optimum issue means the algorithm:', 'May stop at a locally optimal but globally suboptimal solution', ['Always finds the global optimum', 'Never terminates', 'Cannot start without the optimal solution'], 'يوقف عند أحسن حل حوله، وممكن فيه أحسن بعيد.'],
        ['The slide analogy for local vs. global optimum is finding:', 'The highest point in a hilly area on a foggy day', ['The shortest road between two cities', 'A word in a dictionary', 'The heaviest item in a bag'], 'ضباب وتلال: توصل قمة وما تشوف الأعلى منها.'],
        ['Which problem is solved by Iterative Improvement?', 'Maximum flow', ['Counting sort', 'Hashing', 'String matching'], 'الأربع: `LP` و `Max-Flow` و `Matching` و `Stable Marriage`.'],
        ['Which one is NOT a Chapter 19 Iterative Improvement example?', 'Huffman coding', ['Linear programming', 'Maximum matching', 'Stable marriage'], '`Huffman` من الـ `greedy`، مو من الأربع.'],
        ['Each step of Iterative Improvement moves to:', 'A feasible solution with a better objective value', ['An infeasible solution', 'A random solution', 'A solution with a worse objective value'], 'كل خطوة لازم تبقى مسموحة وتكون أحسن.'],
        ['If a linear program has an optimal solution, it can be found at:', 'A corner point of the feasible region', ['The center of the feasible region', 'The origin only', 'A point outside the feasible region'], 'الحل الأمثل عند زاوية.'],
        ['A linear program with an empty feasible region is called:', 'Infeasible', ['Unbounded', 'Optimal', 'Stable'], 'ما فيه ولا نقطة تحقق الشروط: `infeasible`.'],
        ['If z can grow forever inside the feasible region, the problem is:', 'Unbounded', ['Infeasible', 'Optimal', 'Undecidable'], 'ما فيه حد لـ `z`: `unbounded`.']];
      const it = r.shuf(pool).slice(0, 6);
      return { text: 'Chapter 19 Iterative Improvement: choose the correct answer for each statement.', hint: '', show: [], form: [{ items: it.map((x, i) => ({ label: `${i + 1}. ${x[0]}`, radio: true, f: F('sel', x[1], { opts: r.shuf([x[1], ...x[2]]).map(o => [o, o]) }) })) }], trace: E.statements({ intro: 'نمشي على الفقرات وحدة وحدة.', items: it.map(x => ({ q: x[0], a: x[1], why: x[3] })) }) };
    },
    huffman(r) {
      const t = until(() => { const fr = {}; let left = 100; 'abcde'.split('').forEach((c, i) => { const v = i === 4 ? left : r.int(5, Math.max(6, Math.floor(left / 2))); fr[c] = v; left -= v; }); if (Object.values(fr).some(v => v < 4)) return null; const x = E.huffman({ freq: fr }); x.fr = fr; return x; }, x => !x.ties);
      const cs = Object.keys(t.fr);
      return { text: `Construct the Huffman tree for {${cs.map(c => `${c}:${t.fr[c]}`).join(', ')}}. Give each merge sum, the code length of every character, and the average length.`, hint: 'نبي طول الكود (عدد البتات)، مو الكود نفسه.', show: [], trace: t, form: [{ head: ['الدمج', ...t.merges.map((_, i) => String(i + 1))], rows: [['المجموع', ...t.merges.slice(0, -1).map(m => F('num', m.w)), '100']] }, { head: ['char', ...cs], rows: [['طول الكود', ...cs.map(c => F('num', t.code[c].length))]] }, { items: [{ label: 'المتوسط (بت/حرف)', f: F('num', E.r2(t.avg), { wt: 2, ok: v => Math.abs(parseFloat(v) - t.avg) < .0051 }) }] }] };
    }
  };
  function make(topic, seed) { n = 0; const q = gen[topic](rng(seed)); q.topic = topic; return q; }
  /* 30 درجة على نمط الفاينل */
  const V1 = [[5, ['dijkstra']], [3, ['subset']], [3, ['np']], [4, ['flow', 'bip']], [3, ['kruskal', 'bb']], [3, ['coinrow', 'change']], [4, ['horspool', 'bm']], [2, ['loops']], [3, ['stable', 'counting', 'hash', 'activity', 'huffman']]];
  const PLAN = [[4, ['dijkstra']], [3, ['subset']], [3, ['np']], [3, ['flow', 'bip']], [3, ['kruskal', 'bb']], [3, ['coinrow', 'change']], [3, ['horspool', 'bm']], [2, ['loops']], [3, ['stable', 'counting', 'hash', 'activity', 'huffman']], [3, ['lp', 'iter']]];
  /* الاختبارات المحفوظة قبل إضافة شابتر 19 ما فيها v، فتبقى على توزيعها القديم */
  function exam(seed, v) { const r = rng(seed); return (v ? PLAN : V1).map(([marks, t]) => ({ marks, ...make(r.pick(t), r.int(1, 1e9)) })); }
  root.X = { make, exam, grade, check, fieldsOf, gen, PLAN, MINUTES: 120, TOTAL: E.sum(PLAN.map(p => p[0])) };
})(typeof window === 'undefined' ? globalThis : window);
