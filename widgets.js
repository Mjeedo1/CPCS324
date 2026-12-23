/* الويدجتس: كل واحد يرجّع {el, set(state)}. الحالة كاملة في كل خطوة، فالتنقل لأي خطوة يشتغل بالاتجاهين. */
(function (root) {
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmt = s => esc(s).replace(/`([^`]+)`/g, '<bdi class="m" dir="ltr">$1</bdi>').replace(/V_T/g, 'V<sub>T</sub>');
  const div = (c, h = '') => { const d = document.createElement('div'); d.className = c; d.innerHTML = h; return d; };
  const sub = s => esc(s).replace('V_T', 'V<sub>T</sub>');
  const W = {};
  const R = 22;

  W.graph = sp => {
    const N = sp.nodes, ys = Object.values(N).map(p => p[1]), H = Math.max(...ys) + 52, mid = (Math.max(...ys) + Math.min(...ys)) / 2;
    const edge = ([u, v, w, bend = 0, pos = .5], i) => {
      const [x1, y1] = N[u], [x2, y2] = N[v], L = Math.hypot(x2 - x1, y2 - y1), nx = (y2 - y1) / L, ny = -(x2 - x1) / L, cx = (x1 + x2) / 2 + nx * bend * 2, cy = (y1 + y2) / 2 + ny * bend * 2;
      const off = (ax, ay, bx, by, d) => { const l = Math.hypot(bx - ax, by - ay); return [ax + (bx - ax) / l * d, ay + (by - ay) / l * d]; };
      const a = off(x1, y1, cx, cy, R), b = off(x2, y2, cx, cy, R + (sp.directed ? 3 : 0)), t = Math.atan2(b[1] - cy, b[0] - cx), s = 12;
      const b2 = sp.directed ? [b[0] - Math.cos(t) * 8, b[1] - Math.sin(t) * 8] : b, q = 1 - pos, d = `M${a}Q${cx},${cy} ${b2}`, back = `M${b2}Q${cx},${cy} ${a}`;
      const lx = q * q * x1 + 2 * q * pos * cx + pos * pos * x2, ly = q * q * y1 + 2 * q * pos * cy + pos * pos * y2, txt = sp.flow ? `0/${w}` : String(w), bw = 14 + txt.length * 8.5;
      const ar = sp.directed ? `<path class="ar" d="M${b}L${b[0] - s * Math.cos(t - .42)},${b[1] - s * Math.sin(t - .42)}L${b[0] - s * Math.cos(t + .42)},${b[1] - s * Math.sin(t + .42)}Z"/>` : '';
      return [`<g class="e" data-e="${i}" data-u="${esc(u)}"><path class="run" pathLength="1" data-f="${d}" data-b="${back}" d="${d}"/><path d="${d}"/>${ar}</g>`, w === '' ? '' : `<g class="e" data-l="${i}"><rect x="${lx - bw / 2}" y="${ly - 11}" width="${bw}" height="22" rx="6"/><text x="${lx}" y="${ly + 1}">${esc(txt)}</text></g>`];
    };
    const es = sp.edges.map(edge), el = div('w');
    el.innerHTML = `<svg class="gr" viewBox="0 0 600 ${H}" role="img" aria-label="رسم الـ graph">${es.map(e => e[0]).join('')}${es.map(e => e[1]).join('')}${Object.entries(N).map(([k, [x, y]]) => `<g class="n" data-n="${esc(k)}"><circle cx="${x}" cy="${y}" r="${R}"/><text x="${x}" y="${y + 1}">${esc(k)}</text><text class="nl" x="${x}" y="${y > mid + 5 ? y + 37 : y - 34}"></text></g>`).join('')}</svg>`;
    const E = [...el.querySelectorAll('[data-e]')], Lb = Object.fromEntries([...el.querySelectorAll('[data-l]')].map(g => [g.dataset.l, g])), Nn = [...el.querySelectorAll('[data-n]')];
    return { el, set(s) {
      const f = Object.fromEntries((s.flow || []).map(x => [x[0], x[1]]));
      E.forEach((g, i) => { const c = 'e ' + ((s.e || {})[i] || ''); g.setAttribute('class', c); const l = Lb[i]; if (l) { l.setAttribute('class', c); if (s.el) l.querySelector('text').textContent = s.el[i]; }
        const r = g.querySelector('.run'); r.classList.remove('go'); if (i in f) { r.setAttribute('d', f[i] === g.dataset.u ? r.dataset.f : r.dataset.b); void r.getBoundingClientRect(); r.classList.add('go'); } });
      Nn.forEach(g => { const k = g.dataset.n; g.setAttribute('class', 'n ' + ((s.n || {})[k] || '')); g.querySelector('.nl').textContent = (s.nl || {})[k] || ''; });
    } };
  };

  W.table = sp => {
    const el = div('w' + (sp.big ? ' full' : ['pm', 'pw', 's', 'x'].includes(sp.id) ? ' sm' : ' tb'), `<div class="tw${sp.log ? ' log' : ''}" tabindex="0" role="region" aria-label="جدول الحل"><table><thead><tr>${sp.head.map(h => `<th>${sub(h)}</th>`).join('')}</tr></thead><tbody></tbody></table></div>`), tb = el.querySelector('tbody'), box = el.firstChild;
    return { el, set(s) {
      const rows = s.rows || [], hl = s.hl || {}; while (tb.rows.length > rows.length) tb.deleteRow(-1); let foc = null;
      rows.forEach((r, i) => { let tr = tb.rows[i]; if (!tr) { tr = tb.insertRow(); r.forEach(() => tr.insertCell()); }
        r.forEach((v, c) => { const td = tr.cells[c], cl = hl[`${i},${c}`] || hl[`${i},*`] || ''; const ch = td.textContent !== v; if (ch) td.textContent = v; td.className = cl + (ch && v ? ' pop' : ''); if (cl) foc = td; }); });
      if (foc) { const t = foc.offsetTop, h = box.clientHeight; if (t + 40 > box.scrollTop + h || t - 40 < box.scrollTop) box.scrollTo({ top: t - h / 2, behavior: 'smooth' }); const x = foc.offsetLeft; if (x + foc.offsetWidth > box.scrollLeft + box.clientWidth || x < box.scrollLeft) box.scrollTo({ left: x - box.clientWidth / 2, top: box.scrollTop }); }
    } };
  };

  W.cells = sp => {
    const el = div('w ' + (sp.n > 9 || sp.arcRow || sp.wide ? 'full' : 'auto'), `<div class="sc"${sp.arcRow ? ' style="padding-bottom:52px"' : ''}><table class="cells${sp.headRow ? ' hr' : ''}">${sp.labels.map(l => `<tr><th>${esc(l)}</th>${'<td></td>'.repeat(sp.n)}</tr>`).join('')}</table>${sp.arcRow ? '<svg class="arcs"></svg>' : ''}</div>`), T = el.querySelector('table'), A = el.querySelector('.arcs'), box = el.firstChild;
    return { el, set(s) {
      el.classList.toggle('hid', !!s.hide); const hl = s.hl || {}; let foc = null;
      (s.rows || []).forEach((r, i) => r.forEach((v, c) => { const td = T.rows[i].cells[c + 1], ch = td.textContent !== v, cl = hl[`${i},${c}`] || ''; if (ch) td.textContent = v; td.className = cl + (ch && v ? ' pop' : ''); if (cl && (!foc || cl === 'new')) foc = td; }));
      if (foc && box.scrollWidth > box.clientWidth) box.scrollTo({ left: foc.offsetLeft - box.clientWidth / 2, behavior: 'smooth' });
      if (A) { const last = T.rows[T.rows.length - 1], y = last.offsetTop + last.offsetHeight + 2, x = c => { const td = T.rows[0].cells[c + 1]; return td.offsetLeft + td.offsetWidth / 2; };
        A.innerHTML = (s.arcs || []).map(([a, b, c]) => { const h = 14 + Math.min(44, (b - a) * 9) ; return `<path class="${c}" d="M${x(a)},${y}C${x(a)},${y + h} ${x(b)},${y + h} ${x(b)},${y}"/>`; }).join(''); }
    } };
  };

  W.match = sp => {
    const n = sp.T.length, el = div('w full', `<div class="cq"><div class="sc"><div class="match" style="--n:${n}"><div class="ix">${[...sp.T].map((_, i) => `<i>${i}</i>`).join('')}</div><div class="tx">${[...sp.T].map(c => `<i>${esc(c)}</i>`).join('')}</div><div class="pt">${[...sp.P].map(c => `<i>${esc(c)}</i>`).join('')}</div></div></div></div>`);
    const box = el.querySelector('.sc'), tx = [...el.querySelectorAll('.tx i')], pt = el.querySelector('.pt'), ps = [...pt.children], m = ps.length;
    return { el, set(s) {
      pt.style.transform = `translateX(calc(var(--c)*${s.at}))`; const hl = s.hl || {};
      ps.forEach((p, i) => { p.className = hl[i] || ''; p.style.transitionDelay = hl[i] ? 300 + (m - 1 - i) * 70 + 'ms' : '0ms'; });
      const bad = Object.keys(hl).find(i => hl[i] === 'bad'); tx.forEach((t, i) => { const k = bad !== undefined && i === s.at + (s.last ? m - 1 : +bad); t.className = k ? 'key' : ''; });
      const c = tx[0].offsetWidth; box.scrollTo({ left: s.at * c - Math.max(0, (box.clientWidth - m * c) / 2), behavior: 'smooth' });
    } };
  };

  W.lines = sp => {
    const el = div('w' + (sp.formula || sp.prose ? '' : ' full'), `<div class="lines${sp.formula ? ' sum' : sp.prose ? ' prose' : ' scr'}"></div>`), b = el.firstChild;
    const f = t => sp.formula ? esc(t).split(/(S\([^,()]+,[^()]+?\))/).map(x => { const k = x.match(/^S\(([^,]+),(.+)\)$/); return k ? `<span class="sig"><span>${k[2]}</span><b>∑</b><span>${k[1]}</span></span>` : x.trim() ? `<span>${x}</span>` : ''; }).join('') : esc(t).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
    return { el, set(s) { const L = s.lines || []; while (b.children.length > L.length) b.lastChild.remove(); L.forEach((t, i) => { let d = b.children[i]; if (!d) { d = div('pop'); b.append(d); } if (d.dataset.t !== t) { d.dataset.t = t; d.innerHTML = f(t); } }); b.scrollTop = b.scrollHeight; } };
  };
  W.code = sp => { const el = div('w cd', `<div class="code" tabindex="0" role="region" aria-label="الكود">${sp.code.map(l => `<div>${esc(l)}</div>`).join('')}</div>`), L = [...el.firstChild.children]; return { el, set(s) { L.forEach((d, i) => d.classList.toggle('on', (s.hl || []).includes(i))); } }; };
  W.dots = sp => { const el = div('w dots', sp.groups.map(g => `<section><p>${fmt(g.label)}</p>${g.rows.map((c, r) => `<div>${Array.from({ length: c }, (_, i) => `<i style="transition-delay:${(r * 3 + i) * 22}ms"></i>`).join('')}</div>`).join('')}</section>`).join('')); return { el, set(s) { [...el.children].forEach((g, i) => g.classList.toggle('on', i < s.on)); } }; };

  W.tree = sp => {
    const by = Object.fromEntries(sp.nodes.map(n => [n.id, n])), r = sp.r || 20, bw = 100, bh = 40;
    const el = div('w full', `<div class="sc"><svg class="tr" viewBox="0 0 ${sp.box.w} ${sp.box.h}" style="min-width:${Math.round(sp.box.w * .86)}px;width:100%;max-width:${Math.round(Math.max(sp.box.w * 1.15, 320))}px" role="img" aria-label="شجرة الحل">${sp.nodes.map(n => {
      const p = by[n.p], top = sp.boxes ? bh / 2 : r; let ln = '', lb = '';
      if (p) { ln = `<line x1="${p.x}" y1="${p.y + top}" x2="${n.x}" y2="${n.y - top}"/>`; if (n.el) lb = `<text class="el" x="${p.x + (n.x - p.x) * .55 + (n.x < p.x ? -9 : 9)}" y="${p.y + top + (n.y - p.y - 2 * top) * .55}">${esc(n.el)}</text>`; }
      const body = sp.boxes ? `<rect x="${n.x - bw / 2}" y="${n.y - bh / 2}" width="${bw}" height="${bh}" rx="8"/>` : `<circle cx="${n.x}" cy="${n.y}" r="${r}"/>`;
      return `<g class="tn" data-i="${n.id}">${ln}${lb}${body}${n.lines.map((t, i) => `<text x="${n.x}" y="${n.y + 1 + (i - (n.lines.length - 1) / 2) * 16}">${esc(t)}</text>`).join('')}${n.sub ? `<text class="sub" x="${n.x}" y="${n.y + r + 11}">${esc(n.sub)}</text>` : ''}</g>`;
    }).join('')}</svg></div>`), G = [...el.querySelectorAll('.tn')], box = el.firstChild, svg = el.querySelector('svg');
    return { el, set(s) {
      G.forEach((g, i) => { const n = sp.nodes[i], on = s.ids ? s.ids.includes(n.id) && (n.p == null || s.ids.includes(n.id)) : i < s.show; g.setAttribute('class', `tn${on ? ' in' : ''}${n.leaf ? ' leaf' : ''} ${(s.cls || {})[n.id] || ''}${s.cur === n.id && !['bad', 'ok'].includes((s.cls || {})[n.id]) ? ' at' : ''}`);
        const l = g.querySelector('line'), e = g.querySelector('.el'), v = !s.ids || n.p == null || s.ids.includes(n.p) ? '' : '0'; if (l) l.style.opacity = v; if (e) e.style.opacity = v; });
      if (s.cur != null && box.scrollWidth > box.clientWidth + 2) box.scrollTo({ left: by[s.cur].x * svg.clientWidth / sp.box.w - box.clientWidth / 2, behavior: 'smooth' });
    } };
  };

  W.gantt = sp => {
    const mx = Math.max(...sp.f), pc = v => v / mx * 100, el = div('w full', `<div class="gantt">${sp.s.map((s, i) => `<div><em>a${i + 1}</em><i style="left:${pc(s)}%;width:${pc(sp.f[i] - s)}%">${s}–${sp.f[i]}</i></div>`).join('')}<span style="position:absolute;left:40px;right:0;top:4px;bottom:0;pointer-events:none"><u></u>${Array.from({ length: mx + 1 }, (_, i) => i % 2 && mx > 14 ? '' : `<s style="left:${pc(i)}%">${i}</s>`).join('')}</span></div>`), B = [...el.querySelectorAll('.gantt i')], u = el.querySelector('u');
    return { el, set(s) { B.forEach((b, i) => (b.className = ((s.cls || {})[i + 1] || '') + (s.cur === i + 1 ? ' at' : ''))); u.style.left = pc(s.line || 0) + '%'; } };
  };
  W.chips = () => { const el = div('w full', '<div class="chips"></div>'); return { el, set(s) { el.firstChild.innerHTML = s.chips.map(([t, c]) => `<span class="${c}">${esc(t)}</span>`).join(''); } }; };
  W.state = sp => { const el = div('w full', `<ol class="state">${sp.items.map((q, i) => `<li><span>${i + 1}. ${esc(q)}</span><b></b></li>`).join('')}</ol>`), L = [...el.firstChild.children]; return { el, set(s) { L.forEach((li, i) => { const b = li.lastChild, a = s.ans[i] || ''; if (b.textContent !== a) { b.textContent = a; b.className = 'pop'; } li.className = s.cur === i ? 'cur' : ''; }); } }; };
  W.venn = () => {
    const el = div('w', `<svg class="venn" viewBox="0 0 560 330" role="img" aria-label="دوائر P و NP و NP-Complete"><rect data-k="all" x="6" y="6" width="548" height="318" rx="16"/><text class="s" data-t="all" x="280" y="27">All decision problems</text><ellipse data-k="np" cx="280" cy="182" rx="235" ry="128"/><text data-t="np" x="280" y="82">NP</text><text class="s" data-t="np" x="280" y="104">verify in polynomial time</text><ellipse data-k="p" cx="165" cy="200" rx="92" ry="66"/><text data-t="p" x="165" y="190">P</text><text class="s" data-t="p" x="165" y="213">solve in poly time</text><ellipse data-k="npc" cx="395" cy="200" rx="92" ry="66"/><text data-t="npc" x="395" y="190">NP-Complete</text><text class="s" data-t="npc" x="395" y="213">hardest in NP</text></svg>`);
    return { el, set(s) { el.querySelectorAll('[data-k]').forEach(x => x.setAttribute('class', s.on === x.dataset.k || (s.on === 'eq' && x.dataset.k !== 'all') ? 'on' : '')); el.querySelectorAll('[data-t]').forEach(x => x.classList.toggle('it', s.on === x.dataset.t || (s.on === 'eq' && x.dataset.t !== 'all') || (s.on === 'np' && false))); } };
  };

  function mount(host, list) { return list.map(sp => { const w = W[sp.type](sp); host.append(w.el); return w; }); }

  /* المشغل */
  const saved = { sp: 1 };
  function player(host, tr) {
    host.innerHTML = `<div class="stage"><div class="ws"></div><div class="dock"><p class="say" aria-live="polite"></p><div class="ctl"><button class="btn ghost pv" aria-label="الخطوة السابقة">السابق</button><button class="btn play">شغّل</button><button class="btn ghost nx" aria-label="الخطوة التالية">التالي</button><input class="sl" type="range" min="0" max="${tr.steps.length - 1}" value="0" aria-label="مكانك في الخطوات"><button class="btn ghost spd" aria-label="السرعة"></button></div></div></div>`;
    const $ = c => host.querySelector(c), ws = mount($('.ws'), tr.w), N = tr.steps.length; let i = 0, tm = 0, on = false;
    const show = k => { i = Math.max(0, Math.min(N - 1, k)); const s = tr.steps[i]; tr.w.forEach((w, j) => { if (s.s[w.id]) ws[j].set(s.s[w.id]); }); const y = $('.say'); y.innerHTML = `<span class="cnt">${i + 1}/${N}</span> ${fmt(s.t)}`; y.classList.remove('in'); void y.offsetWidth; y.classList.add('in'); $('.sl').value = i; $('.pv').disabled = i === 0; $('.nx').disabled = i === N - 1; if (!on) label(); };
    const label = () => { $('.play').textContent = on ? 'وقّف' : i === N - 1 ? 'من جديد' : 'شغّل'; $('.say').setAttribute('aria-live', on ? 'off' : 'polite'); };
    const next = () => { clearTimeout(tm); if (!on) return; if (i >= N - 1) return stop(); tm = setTimeout(() => { if (!host.isConnected) return; show(i + 1); next(); }, (650 + tr.steps[i].t.length * 30) / saved.sp); };
    const stop = () => { on = false; clearTimeout(tm); label(); };
    const go = k => { stop(); show(k); };
    $('.play').onclick = () => { if (on) return stop(); on = true; if (i === N - 1) show(0); else show(i + 1); label(); next(); };
    $('.pv').onclick = () => go(i - 1); $('.nx').onclick = () => go(i + 1); $('.sl').oninput = e => go(+e.target.value);
    const sp = () => ($('.spd').textContent = '×' + saved.sp); $('.spd').onclick = () => { saved.sp = { 1: 1.5, 1.5: 2, 2: 1 }[saved.sp]; sp(); if (on) next(); }; sp();
    show(0); return { go, stop, key(e) { if (e.key === 'ArrowLeft') go(i + 1); else if (e.key === 'ArrowRight') go(i - 1); else if (e.key === ' ') $('.play').click(); else return; e.preventDefault(); } };
  }
  root.UI = { esc, fmt, mount, player, div };
})(window);
