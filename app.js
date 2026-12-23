{
  const { esc, fmt, mount, player } = UI, app = document.getElementById('app'), KEY = 'cpcs324';
  /* الحفظ */
  let mem = { done: {}, last: null, exam: null, tries: [], practice: {}, les: {} };
  try { mem = { ...mem, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch (e) { /* بدون حفظ */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch (e) { /* بدون حفظ */ } };
  const T = Object.fromEntries(TOPICS.map(t => [t.id, t]));
  const times = n => (n === 1 ? 'مرة' : n === 2 ? 'مرتين' : 'مرات');
  const num = n => `<div class="num h${n}" title="عدد الاختبارات اللي جا فيها هذا النوع"><b>${n}</b><small>${times(n)}</small></div>`;
  const same = q => (q.exact ? `<span class="same h${q.exact[0]}">نفسه ×${q.exact[0]}</span>` : '');
  const mk = m => (m === 2 ? 'درجتين' : m + ' درجات');
  let pl = null, tick = 0, les = null, keys = null;

  const ask = (t, y, fn) => { const d = document.getElementById('dlg'); document.getElementById('dlgt').textContent = t; const b = document.getElementById('dlgy'); b.textContent = y; b.onclick = () => { d.close(); fn(); }; document.getElementById('dlgn').onclick = () => d.close(); d.showModal(); };

  /* ---------- الرئيسية ---------- */
  function home() {
    const dn = QS.filter(q => mem.done[q.id]).length, nx = QS.find(q => q.id === mem.last && !mem.done[q.id]) || QS.find(q => !mem.done[q.id]) || QS[0];
    app.innerHTML = `<section class="hero"><div class="wrap"><div><h1>أسئلة الفاينل السابقة، محلولة قدامك خطوة بخطوة</h1><p>${QS.length} سؤال مرتبة من الأكثر تكرار للأقل. فوق كل سؤال شرح الجزئية بالفيديو، ثم احفظ طريقة الحل واختبر نفسك.</p></div>
      <div><div class="row" style="justify-content:space-between"><span>حفظت ${dn} من ${QS.length}</span></div><div class="prog"><i style="width:${dn / QS.length * 100}%"></i></div><div class="row" style="margin-top:14px"><a class="btn hi" href="#q-${nx.id}">${dn || mem.last ? 'كمّل المذاكرة' : 'ابدأ المذاكرة'}</a><a class="btn ghost" href="#exam">الاختبار</a></div></div></div></section>
      <div class="wrap"><div class="scale">كم مرة جا النوع في الاختبارات: <span>${[1, 2, 3, 4, 5, 6].map(n => `<b class="h${n}">${n}</b>`).join('')}</span></div>
      ${TOPICS.map(t => `<section class="topic">${num(t.count)}<div class="in"><h2><bdi>${t.name}</bdi></h2><p>${t.ar}، احتمال يجي ${`<bdi dir="ltr">${t.prob}</bdi>`}</p><p class="ex">${t.exams.map(x => `<bdi>${esc(x)}</bdi>`).join('، ')}</p></div><div class="qs">${t.qs.map(q => `<a href="#q-${q.id}" class="${mem.done[q.id] ? 'done' : ''}">${mem.done[q.id] ? '<span class="tick" aria-label="محفوظ">✓</span>' : ''}<bdi>${esc(q.title)}</bdi>${same(q)}</a>`).join('')}</div></section>`).join('')}<section class="more"><h2>شباتر بدون سؤال في الملف</h2><div class="qs">${Object.entries(CHAPTERS).map(([k, c]) => `<a href="#ch-${k}"><bdi>${c.name}</bdi></a>`).join('')}</div></section><section class="more"><h2>محذوف من الفاينل</h2><p class="out">${EXCLUDED.map(x => `<bdi>${esc(x)}</bdi>`).join('، ')}</p></section></div>`;
  }

  /* ---------- شرح الجزئية: فكرة، فيديو، أنيميشن ---------- */
  const mmss = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`, blobs = {};
  const lessonHTML = L => `<div class="idea">${L.idea.map(p => `<p>${fmt(p)}</p>`).join('')}${L.order ? `<p class="ord">${esc(L.order)}</p>` : ''}</div>
    ${L.v ? `<div class="vid"><div class="vb"><video controls playsinline preload="metadata" poster="videos/${L.v}.jpg" aria-label="فيديو شرح الشابتر"></video><button class="btn hi vl" hidden>شغّل الشرح</button><p class="vm" role="status" hidden></p></div><div class="jumps">${L.jumps.map(([t, x]) => `<button data-t="${t}"><span class="m" dir="ltr">${mmss(t)}</span><bdi>${x}</bdi></button>`).join('')}</div></div>` : ''}
    ${L.anim ? `<div class="an"><h3>${L.animTitle}</h3>${L.anim.length > 1 ? `<div class="tabs">${L.anim.map(([x], i) => `<button data-a="${i}">${i + 1}. ${x}</button>`).join('')}</div>` : ''}<div class="ap"></div></div>` : ''}`;
  function lesson(host, L) {
    host.innerHTML = lessonHTML(L); const $ = c => host.querySelector(c); let ap = null, v = null, ready = null, start = null;
    if (L.anim) {
      const tabs = [...host.querySelectorAll('[data-a]')], show = i => { if (ap) ap.stop(); ap = player($('.ap'), L.anim[i][1]()); keys = ap; tabs.forEach((b, k) => { b.classList.toggle('on', k === i); b.setAttribute('aria-pressed', k === i); }); };
      tabs.forEach((b, i) => (b.onclick = () => show(i))); show(0); $('.ap').addEventListener('pointerdown', () => (keys = ap));
    }
    if (L.v) {
      v = $('video'); const url = `videos/${L.v}.mp4`, at = L.at ? '#t=' + L.at : '', msg = $('.vm'), bt = $('.vl'), js = [...host.querySelectorAll('[data-t]')];
      const say = t => { msg.hidden = !t; msg.textContent = t; }, gone = () => { say('الفيديو مو موجود في هذي النسخة من الموقع.'); js.forEach(b => (b.disabled = true)); };
      const use = u => { v.onerror = gone; v.src = u + at; };
      /* التنقل داخل الفيديو يحتاج سيرفر يدعم Range، وإذا ما يدعمه ننزل الفيديو كامل أول */
      const pull = async () => { bt.hidden = true; say('نحمّل الفيديو…'); try { const r = await fetch(url), n = +r.headers.get('content-length'), rd = r.body.getReader(), a = []; let k = 0; for (;;) { const { done, value } = await rd.read(); if (done) break; a.push(value); k += value.length; say(n ? `نحمّل الفيديو… ${Math.min(100, Math.round(k / n * 100))}%` : `نحمّل الفيديو… ${(k / 1e6).toFixed(1)} MB`); } blobs[L.v] = URL.createObjectURL(new Blob(a, { type: 'video/mp4' })); say(''); use(blobs[L.v]); } catch (e) { say('ما قدرنا نحمّل الفيديو. تأكد من النت وجرّب مرة ثانية.'); bt.hidden = false; start = null; throw e; } };
      ready = blobs[L.v] ? Promise.resolve(use(blobs[L.v])) : fetch(url, { headers: { Range: 'bytes=0-1' } }).then(r => { if (r.body) r.body.cancel(); if (!r.ok) gone(); else if (r.status === 206) use(url); else { bt.hidden = false; start = pull; } }, () => use(url));
      const play = () => v.play().catch(() => { /* المتصفح يبي ضغطة ثانية على زر التشغيل */ });
      bt.onclick = () => pull().then(play, () => {});
      const seek = async t => { try { await ready; if (start && !v.src) await start(); } catch (e) { return; } if (!v.src) return; const go = () => { v.currentTime = t; }; if (v.readyState) go(); else v.addEventListener('loadedmetadata', go, { once: true }); play(); };
      js.forEach(b => (b.onclick = () => seek(+b.dataset.t)));
      v.ontimeupdate = () => { if (v.paused && !v.currentTime) return; const c = js.filter(b => +b.dataset.t <= v.currentTime + .3).pop(); js.forEach(b => b.classList.toggle('on', b === c)); };
      return { seek, stop() { v.pause(); if (ap) ap.stop(); } };
    }
    return { stop() { if (ap) ap.stop(); } };
  }
  function chapter(id) {
    const L = CHAPTERS[id]; if (!L) return home();
    app.innerHTML = `<div class="wrap"><div class="qh"><div><h1 style="font-size:clamp(22px,3.6vw,32px)"><bdi>${L.name}</bdi></h1><p class="mute">ما له سؤال في ملف الاختبارات اللي عندك، بس له فيديو شرح.</p></div></div><div class="les lb" id="ls"></div><div class="row foot"><a class="crumb" href="#home">كل الأسئلة</a></div></div>`;
    les = lesson(document.getElementById('ls'), L);
  }

  /* ---------- شرح سؤال ---------- */
  function question(id) {
    const q = QS.find(x => x.id === id); if (!q) return home();
    const t = T[q.topic], k = QS.indexOf(q), nx = QS[k + 1], tr = q.build(); mem.last = id; save();
    app.innerHTML = `<div class="wrap"><div class="qh">${num(t.count)}<div><h1 style="font-size:clamp(22px,3.6vw,32px)"><bdi>${t.name}</bdi></h1><p><bdi>${esc(q.title)}</bdi></p>
      <p class="mute" style="font-size:15px">هذا النوع جا في ${t.count === 1 ? 'اختبار واحد' : t.count === 2 ? 'اختبارين' : t.count + ' اختبارات'}. المصدر: <bdi>${esc(q.src)}</bdi>، ${q.marks} درجات</p>${q.exact ? `<p style="margin-top:6px"><span class="same h${q.exact[0]}" style="font-size:15px;padding:3px 10px">السؤال نفسه تكرر ${q.exact[0] === 2 ? 'مرتين' : q.exact[0] + ' مرات'} (${q.exact[1]})</span></p>` : ''}</div></div>
      <details class="les" id="ld"${mem.les[t.id] ? '' : ' open'}><summary><span>شرح الجزئية قبل السؤال</span></summary><div class="lb"><div id="ls"></div><button class="btn" id="go">فهمت الشرح، ابدأ السؤال</button></div></details>
      <div class="sq" id="sq"><h2>السؤال</h2>${SOLVED[id] ? `<button class="crumb" id="sv">شوفه محلول في الفيديو <bdi dir="ltr">${mmss(SOLVED[id])}</bdi></button>` : ''}</div>
      <div class="stmt ltr">${esc(q.text)}</div><div id="pl"></div>
      <div class="notes"><section><h2>احفظها كذا</h2><ol>${t.recipe.map(r => `<li>${fmt(r)}</li>`).join('')}</ol></section><section style="display:grid;gap:18px;align-content:start"><div class="trap"><h3>انتبه</h3>${fmt(t.trap)}</div><div><h3>الجواب النهائي</h3><div class="ans ltr">${esc(tr.answer)}</div></div></section></div>
      <div class="row foot"><button class="btn" id="ok">${mem.done[id] ? 'محفوظ ✓ ' : 'حفظته'}${nx ? '، السؤال الجاي' : ''}</button><a class="btn ghost" href="#try-${q.topic}">جرّب سؤال مشابه</a>${k ? `<a class="btn ghost" href="#q-${QS[k - 1].id}">السؤال السابق</a>` : ''}<a class="crumb" href="#home">كل الأسئلة</a><span class="mute">${k + 1} من ${QS.length}</span></div></div>`;
    const ld = document.getElementById('ld'); les = lesson(document.getElementById('ls'), LESSONS[t.id]);
    pl = player(document.getElementById('pl'), tr); if (!ld.open || !keys) keys = pl; document.getElementById('pl').addEventListener('pointerdown', () => (keys = pl));
    ld.ontoggle = () => { if (ld.open) delete mem.les[t.id]; else { mem.les[t.id] = 1; les.stop(); keys = pl; } save(); };
    document.getElementById('go').onclick = () => { ld.open = false; const s = document.getElementById('sq'); requestAnimationFrame(() => s.scrollIntoView({ block: 'start' })); };
    const sv = document.getElementById('sv'); if (sv) sv.onclick = () => { ld.open = true; les.seek(SOLVED[id]); ld.querySelector('.vid').scrollIntoView({ block: 'start' }); };
    document.getElementById('ok').onclick = () => { mem.done[id] = 1; mem.les[t.id] = 1; save(); location.hash = nx ? 'q-' + nx.id : 'exam'; };
  }

  /* ---------- نموذج الإجابة ---------- */
  function field(f, v, g) {
    if (f.hidden) return ''; const r = g ? g.res[f.id] : undefined, c = !g || r === null || r === undefined ? '' : r ? ' r-ok' : ' r-no';
    const fix = g && r === false && f.a !== '' ? `<span class="fix">${esc(f.opts ? f.opts.find(o => o[0] === f.a)[1] : f.show || f.a)}</span>` : '', dis = g ? ' disabled' : '';
    if (f.opts) return `<select class="f${c}" id="${f.id}" data-f="${f.id}"${dis} aria-label="اختر"><option value="">اختر</option>${f.opts.map(([k, t]) => `<option value="${esc(k)}"${v === k ? ' selected' : ''}>${esc(t)}</option>`).join('')}</select>${fix}`;
    return `<input class="f${f.wide ? ' wide' : f.k === 'list' || f.k === 'set' ? ' mid' : ''}${c}" id="${f.id}" data-f="${f.id}" value="${esc(v || '')}" placeholder="${esc(f.ph || '')}" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="next"${dis} aria-label="إجابة">${fix}`;
  }
  function form(q, vals, g) {
    return q.form.map(b => b.rows ? `<div class="tw ft${b.prose ? ' pr' : ''}"><table><thead><tr>${b.head.map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${b.rows.map(r => `<tr>${r.map(c => (typeof c === 'string' ? `<td class="p">${esc(c)}</td>` : `<td>${field(c, vals[c.id], g)}</td>`)).join('')}</tr>`).join('')}</tbody></table></div>`
      : `<div class="its">${b.items.filter(i => !i.f.hidden).map(i => i.radio ? `<fieldset><legend><bdi>${esc(i.label)}</bdi></legend>${i.f.opts.map(([k, t]) => { const on = vals[i.f.id] === k, c = !g ? '' : k === i.f.a ? ' r-ok' : on ? ' r-no' : ''; return `<label class="opt${c}"><input type="radio" name="${i.f.id}" data-f="${i.f.id}" value="${esc(k)}"${on ? ' checked' : ''}${g ? ' disabled' : ''}><span class="m">${esc(t)}</span></label>`; }).join('')}</fieldset>` : `<label><span>${esc(i.label)}</span>${field(i.f, vals[i.f.id], g)}</label>`).join('')}</div>`).join('');
  }
  function sheet(host, q, vals, g, onEdit) {
    host.innerHTML = `<p class="stmt ltr" style="margin:0">${esc(q.text)}</p>${q.show.length ? '<div class="show ws"></div>' : ''}${q.hint && !g ? `<p class="hint">${fmt(q.hint)}</p>` : ''}${form(q, vals, g)}${g ? `<div><h2>الحل خطوة بخطوة</h2>${q.multi ? `<p class="mute">${q.multi}</p>` : ''}<div id="pl" style="margin-top:10px"></div></div>` : ''}`;
    if (q.show.length) { const w = mount(host.querySelector('.show'), q.show.map(s => s.spec)); w.forEach((x, i) => { if (q.show[i].state) x.set(q.show[i].state); }); }
    if (g) pl = player(host.querySelector('#pl'), q.trace);
    else {
      host.oninput = e => { const f = e.target.dataset.f; if (f) { vals[f] = e.target.value; onEdit(); } };
      host.onkeydown = e => { if (e.key === 'Enter' && e.target.dataset.f) { e.preventDefault(); const a = [...host.querySelectorAll('[data-f]')]; const n = a[a.indexOf(e.target) + 1]; if (n) n.focus(); } };
    }
  }
  const filled = (q, v) => { const f = X.fieldsOf(q).filter(x => !x.hidden), c = f.filter(x => (v[x.id] || '').trim() !== '').length, need = f.filter(x => x.wt !== 0).length; return c === 0 ? '' : c >= need ? 'fullq' : 'part'; };
  const pts = (q, v) => Math.round(X.grade(q, v).frac * q.marks * 4) / 4;

  /* ---------- سؤال مشابه ---------- */
  function practice(topic) {
    if (!T[topic]) return home(); const t = T[topic], s = mem.practice[topic] || (mem.practice[topic] = { seed: Date.now() % 1e9, vals: {} }), q = X.make(topic, s.seed), g = s.done ? X.grade(q, s.vals) : null; save();
    app.innerHTML = `<div class="wrap"><div class="qh">${num(t.count)}<div><h1 style="font-size:clamp(22px,3.6vw,32px)">سؤال مشابه: <bdi>${t.name}</bdi></h1><p class="mute">${g ? `جبت ${Math.round(g.frac * 100)}%. الأخضر صح، والأحمر تحته الجواب الصحيح.` : 'أرقام جديدة وبنفس الفكرة. بدون وقت.'}</p></div></div><div class="eq" id="s" style="padding-top:4px;padding-bottom:20px"></div><div class="row foot">${g ? '<button class="btn" id="nw">سؤال ثاني</button>' : '<button class="btn" id="ck">صحّح</button><button class="btn ghost" id="nw">غيّر السؤال</button>'}<a class="crumb" href="#q-${t.qs[0].id}">رجوع للشرح</a></div></div>`;
    sheet(document.getElementById('s'), q, s.vals, g, save);
    const ck = document.getElementById('ck'); if (ck) ck.onclick = () => { s.done = 1; save(); practice(topic); scrollTo(0, 0); };
    document.getElementById('nw').onclick = () => { delete mem.practice[topic]; practice(topic); scrollTo(0, 0); };
  }

  /* ---------- الاختبار ---------- */
  let cache = null; const paper = () => { if (!cache || cache.seed !== mem.exam.seed) cache = { seed: mem.exam.seed, qs: X.exam(mem.exam.seed, mem.exam.v) }; return cache.qs; };
  const left = () => Math.max(0, mem.exam.start + X.MINUTES * 60000 - Date.now());
  const hms = ms => { const s = Math.ceil(ms / 1000), p = n => String(n).padStart(2, '0'); return `${Math.floor(s / 3600)}:${p(Math.floor(s / 60) % 60)}:${p(s % 60)}`; };
  function finish() { const e = mem.exam, qs = paper(); if (e.done) return; e.done = Date.now(); e.score = E.sum(qs.map((q, i) => pts(q, e.vals[i] || {}))); e.view = null; mem.tries = [{ at: e.done, s: e.score }, ...mem.tries].slice(0, 5); save(); if (location.hash === '#exam') { exam(); scrollTo(0, 0); } }
  const begin = () => { mem.exam = { v: 2, seed: Math.floor(Math.random() * 1e9), start: Date.now(), vals: {}, cur: 0 }; save(); exam(); scrollTo(0, 0); };
  function exam() {
    const e = mem.exam; if (pl) { pl.stop(); pl = null; }
    if (!e) {
      app.innerHTML = `<div class="wrap" style="padding-top:28px"><h1>اختبار تجريبي: ساعتين و 30 درجة</h1><p style="margin-top:8px;max-width:62ch">${X.PLAN.length} أسئلة جديدة بنفس أفكار الاختبارات السابقة، وتتغير كل مرة. الوقت يمشي حتى لو قفلت الصفحة، وإجاباتك محفوظة إذا رجعت.</p><ul class="plan">${X.PLAN.map(([m, t]) => `<li><span>${t.map(x => `<bdi>${T[x].name}</bdi>`).join(' أو ')}</span><b>${mk(m)}</b></li>`).join('')}</ul><button class="btn" id="go">ابدأ الاختبار</button>${mem.tries.length ? `<p class="mute" style="margin:18px 0 40px">محاولاتك السابقة: ${mem.tries.map(x => `<bdi dir="ltr">${x.s}/30</bdi>`).join('، ')}</p>` : '<div class="foot"></div>'}</div>`;
      document.getElementById('go').onclick = begin; return;
    }
    if (!e.done && left() <= 0) { finish(); return; }
    const qs = paper(); if (e.done) return result(e, qs);
    const i = e.cur, q = qs[i], v = e.vals[i] || (e.vals[i] = {});
    app.innerHTML = `<div class="wrap"><div class="strip"><div class="dotsn">${qs.map((x, k) => `<button data-k="${k}" class="${k === i ? 'on' : filled(x, e.vals[k] || {})}" aria-label="سؤال ${k + 1}"${k === i ? ' aria-current="true"' : ''}>${k + 1}</button>`).join('')}</div><span class="clock" id="ck" role="timer"></span></div>
      <div class="eq"><div class="row" style="justify-content:space-between"><h1 style="font-size:clamp(21px,3.2vw,28px)">سؤال ${i + 1}: <bdi>${T[q.topic].name}</bdi></h1><b>${mk(q.marks)}</b></div><div id="s" class="eq" style="padding:0"></div>
      <div class="row">${i < qs.length - 1 ? '<button class="btn" id="nx">السؤال الجاي</button>' : '<button class="btn" id="nx">سلّم الاختبار</button>'}${i ? '<button class="btn ghost" id="pv">السابق</button>' : ''}${i < qs.length - 1 ? '<button class="btn ghost" id="en" style="margin-inline-start:auto">سلّم الاختبار</button>' : ''}</div></div></div>`;
    sheet(document.getElementById('s'), q, v, null, save);
    const go = k => { e.cur = k; save(); exam(); scrollTo(0, 0); }, end = () => { const m = qs.map((x, k) => (filled(x, e.vals[k] || {}) === 'fullq' ? 0 : k + 1)).filter(Boolean); ask(m.length ? `باقي أسئلة ما كملتها: ${m.join('، ')}. تبي تسلّم الحين؟` : 'جاوبت على كل الأسئلة. تبي تسلّم؟', 'سلّم', finish); };
    app.querySelectorAll('[data-k]').forEach(b => (b.onclick = () => go(+b.dataset.k)));
    document.getElementById('nx').onclick = () => (i < qs.length - 1 ? go(i + 1) : end()); const pv = document.getElementById('pv'), en = document.getElementById('en'); if (pv) pv.onclick = () => go(i - 1); if (en) en.onclick = end;
    clock();
  }
  const heat = f => (f >= .85 ? '#16804a' : f >= .6 ? '#7fb72a' : f >= .4 ? '#f2c011' : f >= .2 ? '#ef8d1b' : '#c20f2c');
  function result(e, qs) {
    if (e.view != null) {
      const q = qs[e.view], v = e.vals[e.view] || {}, g = X.grade(q, v);
      app.innerHTML = `<div class="wrap"><div class="eq"><div class="row" style="justify-content:space-between"><h1 style="font-size:clamp(21px,3.2vw,28px)">سؤال ${e.view + 1}: <bdi>${T[q.topic].name}</bdi></h1><b dir="ltr">${pts(q, v)} / ${q.marks}</b></div><div id="s" class="eq" style="padding:0"></div><div class="row"><button class="btn" id="bk">رجوع للنتيجة</button>${e.view < qs.length - 1 ? '<button class="btn ghost" id="nx">السؤال الجاي</button>' : ''}<a class="btn ghost" href="#q-${T[q.topic].qs[0].id}">راجع الشرح</a></div></div></div>`;
      sheet(document.getElementById('s'), q, v, g); const go = k => { e.view = k; save(); exam(); scrollTo(0, 0); };
      document.getElementById('bk').onclick = () => go(null); const n = document.getElementById('nx'); if (n) n.onclick = () => go(e.view + 1); return;
    }
    const rs = qs.map((q, i) => pts(q, e.vals[i] || {})), weak = qs.map((q, i) => [q, rs[i] / q.marks]).filter(x => x[1] < .7).sort((a, b) => a[1] - b[1]);
    app.innerHTML = `<div class="wrap" style="padding-top:22px"><h1>نتيجتك</h1><div class="score">${e.score}<small> / 30</small></div><p>${weak.length ? `راجع أول: ${weak.slice(0, 3).map(([q]) => `<a href="#q-${T[q.topic].qs[0].id}"><bdi>${T[q.topic].name}</bdi></a>`).join('، ')}.` : 'ما عندك نقطة ضعف واضحة في هذا النموذج.'} اضغط أي سؤال تشوف تصحيحه وحله المتحرك.</p>
      <div style="margin:14px 0 24px">${qs.map((q, i) => `<button class="res" data-k="${i}"><span>${i + 1}. <bdi>${T[q.topic].name}</bdi></span><b>${rs[i]} / ${q.marks}</b><span class="t"><i style="width:${rs[i] / q.marks * 100}%;background:${heat(rs[i] / q.marks)}"></i></span></button>`).join('')}</div><div class="row foot"><button class="btn" id="ag">اختبار جديد</button><a class="btn ghost" href="#home">رجوع للأسئلة</a></div></div>`;
    app.querySelectorAll('[data-k]').forEach(b => (b.onclick = () => { e.view = +b.dataset.k; save(); exam(); scrollTo(0, 0); }));
    document.getElementById('ag').onclick = () => { mem.exam = null; save(); exam(); scrollTo(0, 0); };
  }
  function clock() {
    const e = mem.exam, on = e && !e.done, a = document.querySelector('[data-n=exam]'), ms = on ? left() : 0;
    a.textContent = on && location.hash !== '#exam' ? 'الاختبار ' + hms(ms) : 'الاختبار';
    if (!on) return; const c = document.getElementById('ck'); if (c) { c.textContent = hms(ms); c.classList.toggle('low', ms < 600000); } if (ms <= 0) finish();
  }

  function route() {
    if (pl) { pl.stop(); pl = null; } if (les) { les.stop(); les = null; } keys = null; const h = decodeURIComponent(location.hash.slice(1)), d = document.getElementById('dlg'); if (d.open) d.close();
    const ex = h === 'exam'; document.querySelectorAll('[data-n]').forEach(a => a.classList.toggle('on', (a.dataset.n === 'exam') === ex));
    if (h.startsWith('q-')) question(h.slice(2)); else if (h.startsWith('ch-')) chapter(h.slice(3)); else if (h.startsWith('try-')) practice(h.slice(4)); else if (ex) exam(); else home();
    scrollTo(0, 0); clock();
  }
  addEventListener('hashchange', route);
  addEventListener('keydown', e => { const k = keys || pl; if (k && !/^(INPUT|SELECT|BUTTON|A|VIDEO|SUMMARY)$/.test(e.target.tagName) && !document.getElementById('dlg').open) k.key(e); });
  tick = setInterval(clock, 1000);
  const hot = window.claude && window.claude.hot;
  if (hot && hot.snapshot) hot.snapshot(() => mem);
  const boot = d => { if (d && d.done && d.practice) mem = { ...mem, ...d }; route(); };
  if (hot && hot.ready) hot.ready(boot); else boot(hot && hot.data);
}
