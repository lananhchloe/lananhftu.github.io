{
const D = window.DATA;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const ymd = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const today = () => ymd(new Date());
const addDays = (s, n) => { const [y, m, d] = s.split('-').map(Number); return ymd(new Date(y, m - 1, d + n)); };
const fold = s => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd');
const pyKey = s => fold(s).replace(/[^a-z]/g, '');

/* ---------- Từ vựng ---------- */
const W = [], byH = {};
for (const lv of [1, 2, 3]) D.vocab[lv].trim().split('\n').forEach((ln, i) => {
  const [h, p, v, hv] = ln.split('|'); const w = { h, p, v, hv, lv, i }; W.push(w); byH[h] = w;
});
const lvWords = lv => W.filter(w => w.lv === lv);
const gloss = {};
for (const it of [...D.read, ...D.stories]) for (const [h, p, v] of it.gl || []) if (!byH[h]) gloss[h] = { h, p, v, lv: 0 };
const look = h => byH[h] || gloss[h];
const SENTS = [];
for (const g of D.grammar) for (const x of g.x) if (/[。？！]$/.test(x[0])) SENTS.push(x);
for (const it of [...D.read, ...D.stories]) for (const s of it.s) SENTS.push(s);
const example = h => SENTS.find(s => s[0].includes(h) && s[0].length > h.length + 1);

/* ---------- Lưu tiến độ ---------- */
const KEY = 'taotao-v1';
let S = null;
try { S = JSON.parse(localStorage.getItem(KEY)); } catch {}
S = Object.assign({ name: '', lv: 1, rate: 0.8, srs: {}, log: {}, gram: {}, read: {} }, S || {});
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };
const bump = (k, n = 1) => { const L = S.log[today()] ||= {}; L[k] = (L[k] || 0) + n; save(); };
const INT = [0, 1, 2, 4, 7, 15, 30, 60];
const learn = h => { if (!S.srs[h]) { S.srs[h] = { b: 1, d: addDays(today(), 1), ok: 0, no: 0 }; save(); } };
const grade = (h, ok) => {
  const c = S.srs[h] ||= { b: 0, d: today(), ok: 0, no: 0 };
  if (ok) { c.b = Math.min(c.b + 1, 7); c.ok++; } else { c.b = 1; c.no++; }
  c.d = addDays(today(), INT[c.b]); save();
};
const dueList = () => Object.keys(S.srs).filter(h => byH[h] && S.srs[h].d <= today());
const streak = () => {
  let d = today(), n = 0;
  if (!S.log[d]) d = addDays(d, -1);
  while (S.log[d]) { n++; d = addDays(d, -1); }
  return n;
};

/* ---------- Biểu tượng ---------- */
const I = {
  home: '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  cards: '<rect x="3" y="6" width="13" height="15" rx="2"/><path d="M7 3h11a2 2 0 0 1 2 2v13"/>',
  review: '<path d="M3 12a9 9 0 1 0 3-6.7M3 4v5h5"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
  ear: '<path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="3" y="14" width="5" height="7" rx="2"/><rect x="16" y="14" width="5" height="7" rx="2"/>',
  book: '<path d="M4 5h6a2 2 0 0 1 2 2v13a2 2 0 0 0-2-2H4zM20 5h-6a2 2 0 0 0-2 2v13a2 2 0 0 1 2-2h6z"/>',
  pen: '<path d="M4 20l4-1 11-11-3-3L5 16z"/><path d="M14 6l3 3"/>',
  gram: '<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1.2"/><circle cx="4.5" cy="12" r="1.2"/><circle cx="4.5" cy="18" r="1.2"/>',
  check: '<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M8 12l3 3 5-6"/>',
  story: '<circle cx="12" cy="12" r="9"/><path d="M8 14s1.5 2 4 2 4-2 4-2M9 9.5h.01M15 9.5h.01"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M2 12h3M19 12h3M4.9 19.1L7 17M17 7l2.1-2.1"/>',
  vol: '<path d="M11 5L6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/>',
  left: '<path d="M15 6l-6 6 6 6"/>', right: '<path d="M9 6l6 6-6 6"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', ok: '<path d="M5 12l5 5 9-10"/>'
};
const ic = n => `<svg viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;
const sayBtn = (t, label = 'Nghe') => `<button class="say" data-say="${esc(t)}" aria-label="${label}">${ic('vol')}</button>`;
const APPLE = `<svg class="apple" viewBox="0 0 120 110" aria-hidden="true" style="stroke:none">
<path d="M62 26c3-9 8-15 14-19" stroke="#5a3b2a" stroke-width="5" fill="none" stroke-linecap="round"/>
<path d="M66 18c8-11 24-13 32-8-7 10-21 13-32 8z" fill="#7fae4e" stroke="#46682f" stroke-width="2"/>
<path d="M60 32C40 18 8 24 8 60c0 30 24 48 42 44 5-1 8-3 10-3s5 2 10 3c18 4 42-14 42-44 0-36-32-42-52-28z" fill="#d9534a" stroke="#8c2f28" stroke-width="2.5"/>
<path d="M60 40C44 29 18 34 18 62c0 24 18 36 32 33 5-1 8-3 10-3s5 2 10 3c14 3 32-9 32-33 0-28-26-33-42-22z" fill="#fbf3dc"/>
<ellipse cx="47" cy="65" rx="5" ry="8" fill="#3b2a20"/><ellipse cx="73" cy="65" rx="5" ry="8" fill="#3b2a20"/>
<ellipse cx="37" cy="78" rx="6" ry="3.5" fill="#f4a9a0"/><ellipse cx="83" cy="78" rx="6" ry="3.5" fill="#f4a9a0"/>
<path d="M55 77q5 5 10 0" stroke="#3b2a20" stroke-width="2.5" fill="none" stroke-linecap="round"/></svg>`;

/* ---------- Đọc tiếng Trung ---------- */
let voice = null, warned = false;
const pickVoice = () => { try { const vs = speechSynthesis.getVoices(); voice = vs.find(v => /zh[-_]CN/i.test(v.lang)) || vs.find(v => /^(zh|cmn)/i.test(v.lang)) || null; } catch {} };
if ('speechSynthesis' in window) { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }
const say = (t, onend) => {
  try {
    if (!('speechSynthesis' in window)) { toast('Trình duyệt này chưa đọc được. Hãy thử Chrome hoặc Safari.'); return; }
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(String(t).replace(/[“”"……]/g, ''));
    u.lang = 'zh-CN'; if (voice) u.voice = voice; u.rate = S.rate;
    if (onend) { u.onend = onend; u.onerror = onend; }
    speechSynthesis.speak(u);
    if (!voice && !warned) { warned = true; toast('Máy chưa thấy giọng đọc tiếng Trung, âm có thể chưa chuẩn (xem Cài đặt).'); }
  } catch {}
};
let tt;
const toast = m => { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 2800); };

/* Tách câu thành từ để bấm tra nghĩa */
const tok = text => {
  let out = '', i = 0; const cs = [...text];
  while (i < cs.length) {
    let hit = null;
    if (/\p{Script=Han}/u.test(cs[i])) for (let n = Math.min(4, cs.length - i); n > 0; n--) { const s = cs.slice(i, i + n).join(''); if (look(s)) { hit = s; break; } }
    if (hit) { out += `<span class="w" data-h="${esc(hit)}" role="button" tabindex="0">${esc(hit)}</span>`; i += [...hit].length; }
    else { out += esc(cs[i]); i++; }
  }
  return out;
};

/* ---------- Thanh điệu ---------- */
const TM = { a: 'āáǎà', e: 'ēéěè', i: 'īíǐì', o: 'ōóǒò', u: 'ūúǔù', 'ü': 'ǖǘǚǜ' };
const toneOf = p => { const m = p.normalize('NFD').match(/[̄́̌̀]/); return m ? '̄́̌̀'.indexOf(m[0]) + 1 : 0; };
const bare = p => p.normalize('NFD').replace(/[̄́̌̀]/g, '').normalize('NFC');
const mark = (b, t) => {
  let k = b.search(/[ae]/);
  if (k < 0) k = b.indexOf('ou');
  if (k < 0) { for (let j = b.length - 1; j >= 0; j--) if ('iouü'.includes(b[j])) { k = j; break; } }
  if (k < 0) return b;
  return b.slice(0, k) + TM[b[k]][t - 1] + b.slice(k + 1);
};

/* ---------- Khung chung ---------- */
const NAV = [
  ['Học', [['home', 'Bảng tin', 'home'], ['hoc-tu', 'Học từ mới', 'cards'], ['on-tap', 'Kiểm tra bài cũ', 'review'], ['tra-tu', 'Tra từ', 'search']]],
  ['Kỹ năng', [['nghe', 'Luyện nghe', 'ear'], ['doc', 'Luyện đọc', 'book'], ['viet', 'Luyện viết', 'pen']]],
  ['Ngữ pháp', [['ngu-phap', 'Tổng hợp ngữ pháp', 'gram'], ['bai-tap', 'Bài tập ngữ pháp', 'check']]],
  ['Thư giãn', [['truyen', 'Truyện vui', 'story'], ['cai-dat', 'Cài đặt', 'gear']]]
];
const V = {};
let cur = 'home', onKey = null, pend = {};
const view = () => $('#view');
const navRender = () => {
  const due = dueList().length;
  $('#nav').innerHTML = NAV.map(([g, items]) => `<h4>${g}</h4>` + items.map(([r, l, i]) =>
    `<a href="#${r}" class="${r === cur ? 'on' : ''}" ${r === cur ? 'aria-current="page"' : ''}>${ic(i)}<span>${l}</span>${r === 'on-tap' && due ? `<span class="badge">${due}</span>` : ''}</a>`).join('')).join('');
  $$('.tabs a').forEach(a => a.classList.toggle('on', a.dataset.r === cur));
  $$('.lv button').forEach(b => b.classList.toggle('on', +b.dataset.lv === S.lv));
  $('#streak b').textContent = streak();
  $('.host').textContent = 'taotao.hoc/' + (cur === 'home' ? '' : cur + '/');
};
const route = () => {
  const r = location.hash.slice(1);
  cur = V[r] ? r : 'home';
  onKey = null; try { speechSynthesis.cancel(); } catch {}
  hidePop(); navRender(); V[cur](); window.scrollTo(0, 0);
};
const rerender = () => { navRender(); V[cur](); };
const lvNote = () => S.lv > 1 ? `<div class="note">Bản thử: HSK${S.lv} hiện mới có ${lvWords(S.lv).length} từ mẫu. Ngữ pháp, bài đọc và truyện hiện đang ở mức HSK1.</div>` : '';

/* ---------- Bộ câu hỏi dùng chung ---------- */
const optsFrom = (w, key, pool) => {
  const seen = new Set([w[key]]), out = [w];
  for (const x of shuffle(pool)) { if (out.length >= 4) break; if (!seen.has(x[key])) { seen.add(x[key]); out.push(x); } }
  return shuffle(out);
};
const wordQ = (w, kind, pool) => {
  if (kind === 'mean') return { type: 'mc', w, play: w.h, prompt: `<div class="prompt hz">${esc(w.h)}</div>`, opts: optsFrom(w, 'v', pool).map(x => ({ t: x.v, ok: x === w })), after: `${esc(w.p)} · ${esc(w.v)}` };
  if (kind === 'hz') return { type: 'mc', w, prompt: `<p class="muted">Chữ nào có nghĩa là</p><div class="prompt">${esc(w.v)}</div>`, opts: optsFrom(w, 'h', pool).map(x => ({ t: x.h, hz: 1, ok: x === w })), after: `${esc(w.h)} · ${esc(w.p)}` };
  if (kind === 'aud') return { type: 'mc', w, auto: w.h, big: 1, prompt: '<p class="muted">Nghe và chọn từ đúng</p>', opts: optsFrom(w, 'h', pool).map(x => ({ t: x.h, sub: x.p, hz: 1, ok: x === w })), after: `${esc(w.h)} · ${esc(w.p)} · ${esc(w.v)}` };
  if (kind === 'audv') return { type: 'mc', w, auto: w.h, big: 1, prompt: '<p class="muted">Nghe và chọn nghĩa đúng</p>', opts: optsFrom(w, 'v', pool).map(x => ({ t: x.v, ok: x === w })), after: `${esc(w.h)} · ${esc(w.p)}` };
  if (kind === 'py') return { type: 'in', w, play: w.h, prompt: `<p class="muted">Gõ pinyin (không cần dấu)</p><div class="prompt hz">${esc(w.h)}</div>`, ans: [pyKey(w.p)], show: `${w.p} · ${w.v}` };
  if (kind === 'dict') return { type: 'in', w, auto: w.h, big: 1, prompt: '<p class="muted">Nghe rồi gõ pinyin (không cần dấu)</p>', ans: [pyKey(w.p)], show: `${w.h} · ${w.p} · ${w.v}` };
};

const quiz = (el, qs, o = {}) => {
  const list = [...qs], total = qs.length; let i = 0, right = 0; const miss = [];
  const answer = (q, ok, shown) => {
    if (!q.re) { if (ok) right++; else miss.push({ q, shown }); o.onAnswer?.(q, ok); }
    if (!ok && o.requeue && !q.re) list.push({ ...q, re: 1, opts: q.opts && shuffle(q.opts) });
    const fb = $('#fb', el);
    fb.className = 'fb ' + (ok ? 'ok' : 'no');
    fb.innerHTML = (ok ? 'Đúng rồi! ' : 'Chưa đúng. ') + (shown ? `<span class="hz">${shown}</span>` : '') + (q.e ? `<br><span class="muted">${esc(q.e)}</span>` : '');
    if (q.w && o.sayAfter !== false) say(q.w.h);
    $('#nx', el).innerHTML = `<button class="btn pri" id="next">${i + 1 >= list.length ? 'Xem kết quả' : 'Câu tiếp'} ${ic('right')}</button>`;
    $('#next', el).onclick = () => { i++; show(); };
    $('#next', el).focus({ preventScroll: true });
  };
  const show = () => {
    if (i >= list.length) return finish();
    const q = list[i];
    el.innerHTML = `<div class="quiz"><div class="row" style="justify-content:space-between"><b>${esc(o.title || 'Kiểm tra')}</b><span class="muted">${q.re ? 'Làm lại câu sai' : `Câu ${i + 1}/${list.length}`}</span></div>
      <div class="prog"><i style="width:${i / list.length * 100}%"></i></div>
      <div class="qbox">${q.big ? `<button class="bigplay" data-say="${esc(q.auto)}" aria-label="Nghe lại">${ic('vol')}</button>` : ''}${q.prompt}${q.play ? `<div style="margin:-8px 0 14px">${sayBtn(q.play)}</div>` : ''}
      ${q.type === 'mc' ? `<div class="opts">${q.opts.map((x, k) => `<button class="opt ${x.hz ? 'hz' : ''}" data-k="${k}">${esc(x.t)}${x.sub ? `<small style="display:block;font:600 13px Nunito,sans-serif;opacity:.75">${esc(x.sub)}</small>` : ''}</button>`).join('')}</div>` : ''}
      ${q.type === 'in' ? `<form id="inf" class="row" style="justify-content:center"><input class="tin" id="tin" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Câu trả lời"><button class="btn pri">Kiểm tra</button></form>` : ''}
      ${q.type === 'ord' ? `<p class="muted">${esc(q.v)}</p><div class="ans" id="ans" aria-label="Câu của bạn"></div><div class="pool" id="pool">${q.words.map((w, k) => `<button data-k="${k}">${esc(w)}</button>`).join('')}</div><div class="row" style="justify-content:center;margin-top:10px"><button class="btn sm" id="clr">Xóa</button><button class="btn pri" id="chk">Kiểm tra</button></div>` : ''}
      <div class="fb" id="fb"></div><div class="row" style="justify-content:center;margin-top:10px" id="nx"></div></div></div>`;
    if (q.auto) setTimeout(() => say(q.auto), 250);
    if (q.type === 'mc') $$('.opt', el).forEach(b => b.onclick = () => {
      const x = q.opts[+b.dataset.k]; $$('.opt', el).forEach(z => { z.disabled = true; if (q.opts[+z.dataset.k].ok) z.classList.add('ok'); });
      if (!x.ok) b.classList.add('no');
      answer(q, x.ok, q.after);
    });
    if (q.type === 'in') {
      const inp = $('#tin', el); inp.focus({ preventScroll: true });
      $('#inf', el).onsubmit = e => { e.preventDefault(); if (!inp.value.trim()) return; inp.disabled = true; $('#inf button', el).disabled = true; answer(q, q.ans.includes(pyKey(inp.value)), esc(q.show)); };
    }
    if (q.type === 'ord') {
      const picked = [];
      const draw = () => {
        $('#ans', el).innerHTML = picked.map((k, n) => `<button data-n="${n}">${esc(q.words[k])}</button>`).join('');
        $$('#pool button', el).forEach(b => b.style.visibility = picked.includes(+b.dataset.k) ? 'hidden' : '');
        $$('#ans button', el).forEach(b => b.onclick = () => { picked.splice(+b.dataset.n, 1); draw(); });
      };
      $$('#pool button', el).forEach(b => b.onclick = () => { picked.push(+b.dataset.k); draw(); });
      $('#clr', el).onclick = () => { picked.length = 0; draw(); };
      $('#chk', el).onclick = () => {
        if (picked.length < q.words.length) { toast('Hãy dùng hết các mảnh từ nhé.'); return; }
        $$('.pool button,.ans button,#clr,#chk', el).forEach(b => b.disabled = true);
        const s = picked.map(k => q.words[k]).join('');
        answer(q, q.a.includes(s), esc(q.a[0] + '。'));
        say(q.a[0]);
      };
    }
  };
  const finish = () => {
    const pct = Math.round(right / total * 100);
    o.onDone?.(right, total, miss);
    el.innerHTML = `<div class="quiz"><div class="qbox result"><h2>${pct >= 80 ? 'Giỏi quá!' : pct >= 50 ? 'Khá lắm, cố thêm chút nữa!' : 'Không sao, mình ôn lại nhé!'}</h2>
      <div class="score">${right}/${total}</div><p class="muted">Đúng ${pct}% ở lần trả lời đầu tiên</p>
      ${miss.length ? `<h3 style="margin-top:16px;text-align:left">Câu cần nhớ lại</h3><div class="miss">${miss.map(m => `<div>${m.q.w ? `<span class="hz" style="font-size:20px">${esc(m.q.w.h)}</span> · ${esc(m.q.w.p)} · ${esc(m.q.w.v)}` : `${esc(m.q.q || m.q.v || '')} → <span class="hz">${m.shown || ''}</span>`}</div>`).join('')}</div>` : ''}
      <div class="row" style="justify-content:center;margin-top:14px"><button class="btn pri" id="again">Làm lượt mới</button><button class="btn" id="qback">${esc(o.backLabel || 'Quay lại')}</button></div></div></div>`;
    $('#again', el).onclick = () => o.again ? o.again() : quiz(el, shuffle(qs), o);
    $('#qback', el).onclick = () => o.back ? o.back() : rerender();
  };
  show();
};

/* ---------- Trang chủ ---------- */
let homeSel = null, calOff = 0;
V.home = () => {
  const lw = lvWords(S.lv), learned = lw.filter(w => S.srs[w.h]);
  const due = dueList(), hr = new Date().getHours();
  const hi = hr < 11 ? 'Chào buổi sáng' : hr < 14 ? 'Chào buổi trưa' : hr < 18 ? 'Chào buổi chiều' : 'Chào buổi tối';
  const zh = hr < 11 ? '早上好！Zǎoshang hǎo!' : hr < 18 ? '你好！Nǐ hǎo!' : '晚上好！Wǎnshang hǎo!';
  const box = [1, 2, 3, 4, 5, 6, 7].map(b => lw.filter(w => S.srs[w.h]?.b === b).length);
  const mx = Math.max(1, ...box);
  const days = [...Array(14)].map((_, k) => { const d = addDays(today(), k - 13); const L = S.log[d] || {}; return Object.values(L).reduce((a, b) => a + b, 0); });
  const dmx = Math.max(1, ...days);
  const gDone = D.grammar.filter(g => S.gram[g.id] != null);
  const L = S.log[today()] || {};
  const forgot = Object.entries(S.srs).filter(([h, c]) => byH[h] && c.no > 0).sort((a, b) => b[1].no - a[1].no || a[1].b - b[1].b).slice(0, 5).map(([h]) => byH[h]);
  const list = forgot.length ? forgot : lw.filter(w => !S.srs[w.h]).slice(0, 5);
  if (!homeSel || !list.includes(homeSel)) homeSel = list[0];
  const sel = homeSel, ex = sel && example(sel.h), sc = sel && S.srs[sel.h];
  const newLeft = lw.length - learned.length;
  const PLAN = [
    ['review', 'Kiểm tra bài cũ', 'on-tap', 'review', due.length ? `${due.length} từ đến hạn ôn` : 'Ôn nhanh 10 từ'],
    ['new', 'Học từ mới', 'hoc-tu', 'cards', newLeft ? '1 bài · 10 từ' : 'Đã học hết cấp này'],
    ['listen', 'Luyện nghe', 'nghe', 'ear', '1 lượt · 10 câu'],
    ['grammar', 'Bài tập ngữ pháp', 'bai-tap', 'check', '1 chủ điểm'],
    ['read', 'Đọc truyện vui', 'truyen', 'story', '1 truyện ngắn'],
    ['write', 'Luyện viết', 'viet', 'pen', '5 chữ Hán']
  ];
  const firstTodo = PLAN.findIndex(p => !L[p[0]]);
  view().innerHTML = `<div class="home"><div>
    <section class="hero">
      <h1>${hi}, ${esc(S.name || 'bạn')}!</h1>
      <div class="sub hz">${zh}</div>
      <p>${due.length ? `Hôm nay có <b>${due.length} từ</b> đến lúc ôn lại.` : 'Hôm nay chưa có từ nào đến hạn ôn.'} ${newLeft ? `Còn ${newLeft} từ HSK${S.lv} mới đang chờ bạn.` : `Bạn đã học hết từ HSK${S.lv}!`} Học một chút mỗi ngày là nhớ lâu.</p>
      <div class="row"><a class="btn pri" href="#on-tap">${ic('review')} Kiểm tra bài cũ</a><a class="btn" href="#hoc-tu">${ic('cards')} Học từ mới</a></div>
      <svg class="squig" viewBox="0 0 90 60" aria-hidden="true"><path d="M4 50c20 0 30-10 30-24S22 4 14 14s4 30 26 30 30-20 44-36"/></svg>
      ${APPLE}
    </section>
    <div class="tiles">
      <a class="tile y" href="#hoc-tu"><h3>Từ vựng HSK${S.lv}</h3>
        <div class="nums"><div><b>${learned.length}/${lw.length}</b><span>đã học</span></div><div><b>${lw.filter(w => S.srs[w.h]?.b >= 4).length}</b><span>đã thuộc</span></div><div><b>${due.length}</b><span>cần ôn</span></div></div>
        <div class="bars">${box.map(n => `<i class="${n ? '' : 'h'}" style="height:${n ? Math.max(8, n / mx * 100) : 30}%" title="${n} từ"></i>`).join('')}</div>
        <div class="bars-l"><span>Mới học</span><span></span><span></span><span></span><span></span><span></span><span>Thuộc</span></div></a>
      <a class="tile p" href="#on-tap"><h3>14 ngày qua</h3>
        <div class="nums"><div><b>${streak()}</b><span>ngày liên tiếp</span></div><div><b>${days[13]}</b><span>lượt học hôm nay</span></div><div><b>${days.filter(Boolean).length}</b><span>ngày có học</span></div></div>
        <div class="bars">${days.map((n, k) => `<i class="${n ? '' : 'h'}" style="height:${n ? Math.max(8, n / dmx * 100) : 6}%;${k === 13 ? 'background:var(--apple)' : ''}" title="${n} lượt"></i>`).join('')}</div>
        <div class="bars-l"><span style="text-align:left">2 tuần trước</span><span style="text-align:right">Hôm nay</span></div></a>
      <a class="tile g" href="#bai-tap"><h3>Ngữ pháp</h3>
        <div class="nums"><div><b>${gDone.length}/${D.grammar.length}</b><span>chủ điểm đã luyện</span></div><div><b>${gDone.length ? Math.round(gDone.reduce((a, g) => a + S.gram[g.id], 0) / gDone.length) : 0}%</b><span>điểm trung bình</span></div></div>
        <p class="muted" style="margin-top:10px">${D.ex.length} câu bài tập: điền từ, chọn câu đúng, sắp xếp câu.</p></a>
      <a class="tile s" href="#nghe"><h3>Kỹ năng hôm nay</h3>
        <div class="nums"><div><b>${L.listen || 0}</b><span>câu nghe</span></div><div><b>${L.read || 0}</b><span>bài đọc</span></div><div><b>${L.write || 0}</b><span>chữ đã viết</span></div></div>
        <p class="muted" style="margin-top:10px">Nghe, đọc và viết đều đặn để không quên mặt chữ.</p></a>
    </div>
    <div class="lists">
      <div><h3>${forgot.length ? 'Từ hay quên' : 'Từ mới sắp học'}<a class="btn sm" href="#on-tap">Ôn ngay</a></h3>
        <div class="wl">${list.map(w => `<button data-h="${esc(w.h)}" class="${w === sel ? 'on' : ''}"><span class="ic">${esc([...w.h][0])}</span><span><b class="hz">${esc(w.h)}</b> <small class="muted">${esc(w.p)}</small><br><small>${esc(w.v)}</small></span><span class="tm">${S.srs[w.h] ? `sai ${S.srs[w.h].no} lần` : 'mới'}</span></button>`).join('')}</div></div>
      <div><h3>Chi tiết từ</h3>${sel ? `<div class="detail">
        <div class="row" style="justify-content:space-between"><span class="big">${esc(sel.h)}</span>${sayBtn(sel.h)}</div>
        <dl class="dl"><dt>Pinyin</dt><dd><b>${esc(sel.p)}</b></dd><dt>Nghĩa</dt><dd>${esc(sel.v)}</dd><dt>Hán Việt</dt><dd>${esc(sel.hv)}</dd>
        ${ex ? `<dt>Ví dụ</dt><dd><span class="hz">${esc(ex[0])}</span><br><small class="muted">${esc(ex[2])}</small></dd>` : ''}
        <dt>Trạng thái</dt><dd>${sc ? `Hộp ${sc.b}/7 · ôn lại ngày ${sc.d.split('-').reverse().join('/')}` : 'Chưa học'}</dd></dl>
        <div class="row" style="margin-top:12px"><a class="btn sm" href="#viet" data-w="${esc(sel.h)}">${ic('pen')} Tập viết</a>${sc ? '' : `<button class="btn sm" data-learn="${esc(sel.h)}">${ic('plus')} Thêm vào ôn tập</button>`}</div></div>` : ''}</div>
    </div></div>
    <aside class="rail">
      <div class="card cal" id="cal"></div>
      <div class="card"><h3 style="margin-bottom:10px">Lịch học hôm nay</h3><div class="tl">${PLAN.map((p, k) => `<a href="#${p[2]}" class="${L[p[0]] ? 'done' : k === firstTodo ? 'now' : ''}"><span class="ic">${ic(L[p[0]] ? 'ok' : p[3])}</span><span><b>${p[1]}</b><small>${L[p[0]] ? 'Xong rồi' : p[4]}</small></span></a>`).join('')}</div></div>
    </aside></div>`;
  drawCal();
  $$('.wl button').forEach(b => b.onclick = () => { homeSel = byH[b.dataset.h]; V.home(); });
  $$('[data-learn]').forEach(b => b.onclick = () => { learn(b.dataset.learn); toast('Đã thêm vào danh sách ôn tập'); V.home(); });
};
const drawCal = () => {
  const el = $('#cal'); if (!el) return;
  const now = new Date(), m = new Date(now.getFullYear(), now.getMonth() + calOff, 1);
  const start = (m.getDay() + 6) % 7, dim = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate();
  const cells = [];
  for (let k = 0; k < 42; k++) { const d = new Date(m.getFullYear(), m.getMonth(), k - start + 1); cells.push(d); }
  const rows = []; for (let r = 0; r < 6; r++) { const wk = cells.slice(r * 7, r * 7 + 7); if (r > 3 && wk[0].getMonth() !== m.getMonth()) break; rows.push(wk); }
  const t = today();
  el.innerHTML = `<div class="mh"><button class="nb" id="cp" aria-label="Tháng trước">${ic('left')}</button><b>Tháng ${m.getMonth() + 1}/${m.getFullYear()}</b><button class="nb" id="cn" aria-label="Tháng sau">${ic('right')}</button></div>
    <table><thead><tr>${['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map(d => `<th>${d}</th>`).join('')}</tr></thead><tbody>${rows.map(wk => `<tr>${wk.map(d => { const s = ymd(d); return `<td class="${d.getMonth() !== m.getMonth() ? 'o' : ''} ${s === t ? 't' : S.log[s] ? 'd' : ''}"><span>${d.getDate()}</span></td>`; }).join('')}</tr>`).join('')}</tbody></table>
    <p class="muted" style="font-size:13px;margin-top:8px"><span class="tag">xanh</span> ngày đã học · <span class="tag" style="background:var(--apple);color:#fff">đỏ</span> hôm nay</p>`;
  $('#cp').onclick = () => { calOff--; drawCal(); };
  $('#cn').onclick = () => { calOff++; drawCal(); };
  void dim;
};

/* ---------- Học từ mới ---------- */
let lesson = null;
V['hoc-tu'] = () => {
  const lw = lvWords(S.lv);
  if (lesson) return flash();
  const groups = []; for (let k = 0; k < lw.length; k += 10) groups.push(lw.slice(k, k + 10));
  view().innerHTML = `<div class="head"><div><h1>Học từ mới</h1><p>Mỗi bài 10 từ. Lật thẻ, nghe phát âm, rồi làm bài kiểm tra nhanh. Từ đã học sẽ tự động vào lịch ôn tập.</p></div></div>${lvNote()}
    <div class="lessons">${groups.map((g, k) => { const n = g.filter(w => S.srs[w.h]).length; return `<button class="lesson ${n === g.length ? 'done' : ''}" data-k="${k}"><b>Bài ${k + 1}</b><span class="hz">${g.map(w => esc(w.h)).join(' ')}</span><div class="prog" style="margin:0"><i style="width:${n / g.length * 100}%"></i></div><small class="muted">${n}/${g.length} từ đã học</small></button>`; }).join('')}</div>`;
  $$('.lesson').forEach(b => b.onclick = () => { lesson = { ws: groups[+b.dataset.k], k: +b.dataset.k, i: 0 }; flash(); });
};
const flash = () => {
  const { ws, i, k } = lesson, w = ws[i], ex = example(w.h);
  view().innerHTML = `<div class="head"><div><h1>Bài ${k + 1}: thẻ từ</h1><p>Bấm vào thẻ (hoặc phím cách) để lật. Phím ← → để chuyển thẻ.</p></div><button class="btn" id="out">${ic('left')} Danh sách bài</button></div>
    <div class="flash"><div class="prog"><i style="width:${(i + 1) / ws.length * 100}%"></i></div>
    <button class="fc" id="fc" aria-label="Lật thẻ"><div class="fr"><span class="hzb">${esc(w.h)}</span><span class="muted">Thẻ ${i + 1}/${ws.length} · bấm để lật</span></div>
    <div class="bk"><span class="hzb" style="font-size:56px">${esc(w.h)}</span><span class="py">${esc(w.p)}</span><span class="vn">${esc(w.v)}</span><span class="hv">Hán Việt: ${esc(w.hv)}</span>${ex ? `<span class="hz" style="font-size:18px;margin-top:6px">${esc(ex[0])}</span><small class="muted">${esc(ex[2])}</small>` : ''}</div></button>
    <div class="row" style="justify-content:center;margin-top:16px"><button class="btn" id="pv" ${i ? '' : 'disabled'}>${ic('left')} Trước</button>${sayBtn(w.h)}<button class="btn" id="nx2">${i + 1 < ws.length ? 'Sau' : 'Hết thẻ'} ${ic('right')}</button></div>
    <div class="row" style="justify-content:center;margin-top:16px"><button class="btn pri" id="go">${ic('check')} Kiểm tra nhanh bài này</button></div></div>`;
  const fc = $('#fc');
  fc.onclick = () => { fc.classList.toggle('flip'); if (fc.classList.contains('flip')) say(w.h); };
  const mv = d => { const n = i + d; if (n < 0) return; if (n >= ws.length) { toast('Hết thẻ rồi! Làm bài kiểm tra nhanh nhé.'); return; } lesson.i = n; flash(); };
  $('#pv').onclick = () => mv(-1); $('#nx2').onclick = () => mv(1);
  $('#out').onclick = () => { lesson = null; V['hoc-tu'](); };
  $('#go').onclick = () => lessonQuiz();
  onKey = e => { if (e.key === 'ArrowRight') mv(1); else if (e.key === 'ArrowLeft') mv(-1); else if (e.key === ' ' && e.target === document.body) { e.preventDefault(); fc.click(); } };
};
const lessonQuiz = () => {
  onKey = null;
  const { ws } = lesson, pool = lvWords(S.lv);
  const qs = shuffle([...ws.map(w => wordQ(w, 'mean', pool)), ...shuffle(ws).slice(0, 5).map(w => wordQ(w, 'hz', pool))]);
  view().innerHTML = '<div id="qz"></div>';
  quiz($('#qz'), qs, {
    title: `Kiểm tra nhanh bài ${lesson.k + 1}`, requeue: true, backLabel: 'Về danh sách bài',
    onAnswer: (q, ok) => { if (!S.srs[q.w.h]) learn(q.w.h); if (!ok) { S.srs[q.w.h].no++; S.srs[q.w.h].d = today(); save(); } },
    onDone: () => { bump('new', lesson.ws.length); navRender(); },
    back: () => { lesson = null; V['hoc-tu'](); }, again: () => lessonQuiz()
  });
};

/* ---------- Ôn tập ---------- */
V['on-tap'] = () => {
  const due = dueList(), all = Object.keys(S.srs).filter(h => byH[h]);
  const hard = all.filter(h => S.srs[h].no >= 2);
  const bx = [1, 2, 3, 4, 5, 6, 7].map(b => all.filter(h => S.srs[h].b === b).length);
  view().innerHTML = `<div class="head"><div><h1>Kiểm tra bài cũ</h1><p>Ôn theo phương pháp lặp lại ngắt quãng: trả lời đúng thì từ lên hộp cao hơn và lâu hơn mới hỏi lại; trả lời sai thì về hộp 1 để ôn sớm. Câu sai sẽ được hỏi lại ngay cuối lượt.</p></div></div>
  <div class="tiles" style="margin:0 0 18px">
    <div class="tile p" style="min-height:0"><h3>Đến hạn hôm nay</h3><div class="nums"><div><b>${due.length}</b><span>từ</span></div></div>
      <div class="row" style="margin-top:12px"><button class="btn pri" id="st" ${due.length ? '' : 'disabled'}>${ic('review')} Bắt đầu ôn ${due.length ? `(${Math.min(due.length, 20)})` : ''}</button></div></div>
    <div class="tile y" style="min-height:0"><h3>Mình còn nhớ gì?</h3><p>20 câu ngẫu nhiên trong toàn bộ HSK${S.lv}. Câu nào đúng sẽ được ghi nhận là đã biết, câu sai đưa vào lịch ôn.</p>
      <div class="row"><button class="btn" id="pl">${ic('check')} Kiểm tra cả cấp</button></div></div>
  </div>
  <div class="grid g2">
    <div class="card"><h3>Các hộp ghi nhớ</h3><div style="display:grid;gap:8px;margin-top:12px">${bx.map((n, k) => `<div class="row" style="flex-wrap:nowrap"><span style="width:7.5em;font-weight:700;font-size:14px">Hộp ${k + 1} <small class="muted">· ${INT[k + 1]} ngày</small></span><div class="prog" style="flex:1;margin:0"><i style="width:${all.length ? n / all.length * 100 : 0}%"></i></div><b style="width:2.5em;text-align:right">${n}</b></div>`).join('')}</div></div>
    <div class="card"><h3>Ôn thêm</h3><p class="muted">Đã học ${all.length} từ · ${hard.length} từ hay quên (sai từ 2 lần).</p>
      <div class="row" style="margin-top:12px"><button class="btn" id="rd" ${all.length >= 4 ? '' : 'disabled'}>Ôn ngẫu nhiên 10 từ</button><button class="btn red" id="hd" ${hard.length ? '' : 'disabled'}>Ôn từ hay quên</button></div>
      ${all.length < 4 ? '<p class="muted" style="margin-top:10px">Học ít nhất một bài từ mới để mở phần này.</p>' : ''}</div>
  </div>`;
  const run = (hs, title, placement) => {
    const pool = lvWords(S.lv).length >= 4 ? lvWords(S.lv) : W;
    const kinds = ['mean', 'hz', 'aud', 'py'];
    const qs = shuffle(hs).map(h => { const c = S.srs[h]; const k = placement ? kinds[Math.random() * 3 | 0] : kinds[Math.min(3, Math.max(0, (c?.b || 1) - 1 + (Math.random() < .3 ? 1 : 0)))]; return wordQ(byH[h], k, pool); });
    view().innerHTML = '<div id="qz"></div>';
    let n = 0;
    quiz($('#qz'), qs, { title, requeue: true, backLabel: 'Về trang ôn tập',
      onAnswer: (q, ok) => { n++; if (placement && ok && !S.srs[q.w.h]) { learn(q.w.h); grade(q.w.h, true); } else grade(q.w.h, ok); },
      onDone: () => { bump('review', n); navRender(); }, again: () => V['on-tap']() });
  };
  $('#st').onclick = () => run(shuffle(due).slice(0, 20), 'Ôn từ đến hạn');
  $('#rd').onclick = () => run(shuffle(all).slice(0, 10), 'Ôn ngẫu nhiên');
  $('#hd').onclick = () => run(shuffle(hard).slice(0, 15), 'Ôn từ hay quên');
  $('#pl').onclick = () => run(shuffle(lvWords(S.lv).map(w => w.h)).slice(0, 20), `Kiểm tra cả HSK${S.lv}`, true);
};

/* ---------- Luyện nghe ---------- */
const MODES = [
  ['audv', 'Nghe từ → chọn nghĩa', 'Nghe một từ rồi chọn nghĩa tiếng Việt.'],
  ['aud', 'Nghe từ → chọn chữ', 'Nghe rồi chọn đúng chữ Hán (có pinyin gợi ý).'],
  ['tone', 'Thanh điệu', 'Nghe một âm tiết và đoán thanh 1, 2, 3 hay 4.'],
  ['sent', 'Nghe câu', 'Nghe cả câu rồi chọn nghĩa đúng.'],
  ['dict', 'Chính tả pinyin', 'Nghe rồi gõ lại pinyin.']
];
V.nghe = () => {
  view().innerHTML = `<div class="head"><div><h1>Luyện nghe</h1><p>Mỗi lượt 10 câu. Bấm nút loa to để nghe lại bao nhiêu lần cũng được. Tốc độ đọc chỉnh ở thanh bên dưới.</p></div></div>${lvNote()}
    <div class="row" style="margin-bottom:16px"><label for="rt" style="font-weight:700">Tốc độ đọc</label><input type="range" id="rt" min="0.5" max="1.2" step="0.1" value="${S.rate}" style="accent-color:var(--apple)"><b id="rv">${S.rate}×</b><button class="btn sm" data-say="你好，我叫苹果。">${ic('vol')} Thử giọng</button></div>
    <div class="grid g3">${MODES.map(([k, t, d]) => `<button class="lesson" data-m="${k}"><b>${t}</b><small class="muted">${d}</small></button>`).join('')}</div>
    <div class="card" style="margin-top:18px"><h3>Nghe hội thoại</h3><p class="muted">Các bài đọc đều có nút "Nghe cả bài" — thử che phần chữ đi và nghe trước nhé.</p><a class="btn sm" href="#doc" style="margin-top:8px">${ic('book')} Mở bài đọc</a></div>`;
  $('#rt').oninput = e => { S.rate = +e.target.value; $('#rv').textContent = S.rate + '×'; save(); };
  $$('[data-m]').forEach(b => b.onclick = () => listen(b.dataset.m));
};
const listen = m => {
  const learned = lvWords(S.lv).filter(w => S.srs[w.h]);
  const pool = lvWords(S.lv), src = learned.length >= 8 ? learned : pool;
  let qs;
  if (m === 'tone') {
    const one = W.filter(w => w.lv <= Math.max(1, S.lv) && [...w.h].length === 1 && !/\s/.test(w.p) && toneOf(w.p));
    qs = shuffle(one).slice(0, 10).map(w => { const b = bare(w.p).toLowerCase(), t = toneOf(w.p); return { type: 'mc', auto: w.h, big: 1, prompt: '<p class="muted">Âm này mang thanh mấy?</p>', opts: [1, 2, 3, 4].map(n => ({ t: `${mark(b, n)}  (thanh ${n})`, ok: n === t })), after: `${esc(w.h)} · ${esc(w.p)} · ${esc(w.v)}` }; });
  } else if (m === 'sent') {
    qs = shuffle(SENTS).slice(0, 10).map(s => { const others = shuffle(SENTS.filter(x => x[2] !== s[2])).slice(0, 3); return { type: 'mc', auto: s[0], big: 1, prompt: '<p class="muted">Câu vừa nghe có nghĩa là gì?</p>', opts: shuffle([s, ...others]).map(x => ({ t: x[2], ok: x === s })), after: `${esc(s[0])}<br><small>${esc(s[1])}</small>` }; });
  } else qs = shuffle(src).slice(0, 10).map(w => wordQ(w, m, pool));
  view().innerHTML = `<div id="qz"></div>`;
  quiz($('#qz'), qs, { title: MODES.find(x => x[0] === m)[1], sayAfter: m === 'dict' || m === 'audv', backLabel: 'Về luyện nghe',
    onDone: (r, t) => { bump('listen', t); navRender(); }, again: () => listen(m), back: () => V.nghe() });
};

/* ---------- Đọc & truyện ---------- */
const STICON = { s1: '猫', s2: '说', s3: '医', s4: '车', s5: '狗' };
const reader = (it, back, kind) => {
  let py = true, vi = false, playing = false;
  view().innerHTML = `<div class="reader"><div class="head"><div><span class="tag">${kind === 'story' ? 'Truyện vui' : 'Bài đọc'}</span><h1 class="hz" style="margin-top:6px">${esc(it.t)}</h1><p>${esc(it.v)}</p></div><button class="btn" id="bk">${ic('left')} Danh sách</button></div>
    <div class="row" style="margin-bottom:8px"><button class="chip on" id="tp">Pinyin</button><button class="chip" id="tv">Nghĩa tiếng Việt</button><button class="btn sm pri" id="pa">${ic('vol')} Nghe cả bài</button></div>
    <p class="muted" style="font-size:14px">Bấm vào từ có gạch chấm để xem nghĩa. Bấm nút loa để nghe từng câu.</p>
    <div class="card" id="txt">${it.s.map((s, k) => `<div class="sent" data-k="${k}">${sayBtn(s[0])}<div><div class="py">${esc(s[1])}</div><div class="zh">${s[3] ? `<span class="spk">${esc(s[3])}</span>` : ''}${tok(s[0])}</div><div class="vi">${esc(s[2])}</div></div></div>`).join('')}</div>
    ${it.gl?.length ? `<h3 style="margin-top:16px">Từ mới trong bài</h3><div class="gls">${it.gl.map(g => `<span><b class="hz">${esc(g[0])}</b> ${esc(g[1])} · ${esc(g[2])}</span>`).join('')}</div>` : ''}
    <h3 style="margin-top:16px">Câu hỏi đọc hiểu</h3><div class="qs">${it.q.map((q, k) => { const o = shuffle(q.o.map((t, j) => ({ t, ok: j === 0 }))); return `<div class="q" data-q="${k}"><p>${k + 1}. ${esc(q.q)}</p><div class="opts">${o.map(x => `<button class="opt" data-ok="${x.ok ? 1 : 0}">${esc(x.t)}</button>`).join('')}</div></div>`; }).join('')}</div>
    <p class="fb" id="rs"></p></div>`;
  const txt = $('#txt');
  const setT = () => { txt.classList.toggle('hide-py', !py); txt.classList.toggle('hide-vi', !vi); $('#tp').classList.toggle('on', py); $('#tv').classList.toggle('on', vi); };
  setT();
  $('#tp').onclick = () => { py = !py; setT(); };
  $('#tv').onclick = () => { vi = !vi; setT(); };
  $('#bk').onclick = back;
  $('#pa').onclick = () => {
    if (playing) { playing = false; speechSynthesis.cancel(); $$('.sent').forEach(s => s.classList.remove('playing')); $('#pa').lastChild.textContent = ' Nghe cả bài'; return; }
    playing = true; $('#pa').lastChild.textContent = ' Dừng';
    const step = k => {
      $$('.sent').forEach(s => s.classList.toggle('playing', +s.dataset.k === k));
      if (!playing || k >= it.s.length) { playing = false; $$('.sent').forEach(s => s.classList.remove('playing')); const b = $('#pa'); if (b) b.lastChild.textContent = ' Nghe cả bài'; return; }
      say(it.s[k][0], () => setTimeout(() => step(k + 1), 350));
    };
    step(0);
  };
  let got = 0, done = 0;
  $$('.qs .q').forEach(q => $$('.opt', q).forEach(b => b.onclick = () => {
    $$('.opt', q).forEach(z => { z.disabled = true; if (z.dataset.ok === '1') z.classList.add('ok'); });
    if (b.dataset.ok !== '1') b.classList.add('no'); else got++;
    if (++done === it.q.length) {
      $('#rs').className = 'fb ok'; $('#rs').textContent = `Bạn trả lời đúng ${got}/${it.q.length} câu. ${got === it.q.length ? 'Tuyệt vời!' : 'Đọc lại đoạn có câu sai nhé.'}`;
      S.read[it.id] = Math.max(S.read[it.id] || 0, got); bump('read'); navRender();
    }
  }));
};
let openRead = null, openStory = null;
V.doc = () => {
  if (openRead) return reader(openRead, () => { openRead = null; V.doc(); }, 'read');
  view().innerHTML = `<div class="head"><div><h1>Luyện đọc</h1><p>Bài đọc ngắn dùng từ HSK1, có pinyin, bản dịch, từ mới và câu hỏi đọc hiểu. Thử tắt pinyin để luyện nhận mặt chữ.</p></div></div>
  <div class="stcards">${D.read.map((r, k) => `<button class="stc" data-k="${k}"><div class="pic" style="background:${['#6f9a4a', '#d9534a', '#e0a526', '#5b8fb0'][k % 4]}">${esc([...r.t][0])}</div><div class="tx"><b>${esc(r.t)}</b><span class="muted">${esc(r.v)}</span><br><small>${S.read[r.id] != null ? `Đã làm: ${S.read[r.id]}/${r.q.length} câu đúng` : `${r.s.length} câu · ${r.q.length} câu hỏi`}</small></div></button>`).join('')}</div>`;
  $$('.stc').forEach(b => b.onclick = () => { openRead = D.read[+b.dataset.k]; V.doc(); });
};
V.truyen = () => {
  if (openStory) return reader(openStory, () => { openStory = null; V.truyen(); }, 'story');
  view().innerHTML = `<div class="head"><div><h1>Truyện vui</h1><p>Những mẩu chuyện ngắn, hơi ngớ ngẩn một chút, viết bằng từ HSK1. Đọc cho vui, gặp lại từ cũ mà không thấy chán.</p></div></div>
  <div class="stcards">${D.stories.map((s, k) => `<button class="stc" data-k="${k}"><div class="pic" style="background:${s.c}">${STICON[s.id] || '书'}</div><div class="tx"><b>${esc(s.t)}</b><span class="muted">${esc(s.v)}</span><br><small>${S.read[s.id] != null ? `Đã đọc · ${S.read[s.id]}/${s.q.length} câu đúng` : 'Chưa đọc'}</small></div></button>`).join('')}</div>`;
  $$('.stc').forEach(b => b.onclick = () => { openStory = D.stories[+b.dataset.k]; V.truyen(); });
};

/* ---------- Ngữ pháp ---------- */
let gramPick = null;
V['ngu-phap'] = () => {
  view().innerHTML = `<div class="head"><div><h1>Tổng hợp ngữ pháp HSK1</h1><p>${D.grammar.length} chủ điểm, mỗi điểm có công thức, ví dụ có phát âm và lỗi hay gặp của người Việt.</p></div><a class="btn pri" href="#bai-tap">${ic('check')} Làm bài tập</a></div>
  ${D.grammar.map((g, k) => { const n = D.ex.filter(e => e.g === g.id).length; return `<details class="gp" id="${g.id}"><summary><span class="n">${k + 1}</span><span>${esc(g.t)}</span><span class="sc">${S.gram[g.id] != null ? `<span class="tag">${S.gram[g.id]}%</span>` : ''}</span></summary><div class="bd">
    <div class="pat">${esc(g.p)}</div><p>${esc(g.n)}</p>
    <div class="exl">${g.x.map(x => `<div>${sayBtn(x[0])}<span><span class="zh">${tok(x[0])}</span><small>${esc(x[1])} · ${esc(x[2])}</small></span></div>`).join('')}</div>
    <div class="tip">Lưu ý: ${esc(g.tip)}</div>
    <div class="row" style="margin-top:12px"><button class="btn sm pri" data-g="${g.id}">Luyện ${n} câu bài tập</button></div></div></details>`; }).join('')}`;
  $$('[data-g]').forEach(b => b.onclick = () => { gramPick = b.dataset.g; location.hash = '#bai-tap'; });
};
const toQ = e => e.t === 'mc'
  ? { type: 'mc', q: e.q, e: e.e, g: e.g, prompt: `<div class="q2">${esc(e.q)}</div>`, opts: shuffle(e.o.map((t, j) => ({ t, ok: j === 0, hz: /\p{Script=Han}/u.test(t) && !/[a-zà-ỹ]/i.test(t) }))), after: esc(e.o[0]) }
  : { type: 'ord', g: e.g, v: e.v, words: shuffle(e.w), a: e.a, prompt: '<p class="muted">Sắp xếp thành câu đúng</p>' };
V['bai-tap'] = () => {
  if (gramPick) { const id = gramPick; gramPick = null; return runG(id); }
  view().innerHTML = `<div class="head"><div><h1>Bài tập ngữ pháp</h1><p>Chọn một chủ điểm để luyện, hoặc trộn ngẫu nhiên. Điểm cao nhất của mỗi chủ điểm được lưu lại.</p></div><button class="btn pri" id="mix">${ic('check')} Trộn 15 câu ngẫu nhiên</button></div>
  <div class="lessons">${D.grammar.map((g, k) => `<button class="lesson ${S.gram[g.id] >= 80 ? 'done' : ''}" data-g="${g.id}"><b>${k + 1}. ${esc(g.t)}</b><small class="muted">${D.ex.filter(e => e.g === g.id).length} câu · ${S.gram[g.id] != null ? `cao nhất ${S.gram[g.id]}%` : 'chưa làm'}</small></button>`).join('')}</div>`;
  $('#mix').onclick = () => runG(null);
  $$('[data-g]').forEach(b => b.onclick = () => runG(b.dataset.g));
};
const runG = id => {
  const g = D.grammar.find(x => x.id === id);
  const qs = (id ? D.ex.filter(e => e.g === id) : shuffle(D.ex).slice(0, 15)).map(toQ);
  view().innerHTML = `${g ? `<details class="gp" style="max-width:720px;margin:0 auto 14px"><summary><span class="n">?</span>Xem lại: ${esc(g.t)}</summary><div class="bd"><div class="pat">${esc(g.p)}</div><p>${esc(g.n)}</p><div class="tip">Lưu ý: ${esc(g.tip)}</div></div></details>` : ''}<div id="qz"></div>`;
  const per = {};
  quiz($('#qz'), shuffle(qs), { title: g ? g.t : 'Bài tập tổng hợp', sayAfter: false, backLabel: 'Về danh sách bài tập',
    onAnswer: (q, ok) => { const p = per[q.g] ||= [0, 0]; p[1]++; if (ok) p[0]++; },
    onDone: () => { for (const [k, [a, b]] of Object.entries(per)) if (id || b >= 2) S.gram[k] = Math.max(S.gram[k] || 0, Math.round(a / b * 100)); bump('grammar'); navRender(); },
    again: () => runG(id), back: () => V['bai-tap']() });
};

/* ---------- Tra từ ---------- */
V['tra-tu'] = () => {
  const q0 = pend.q ?? ''; pend.q = undefined;
  view().innerHTML = `<div class="head"><div><h1>Tra từ</h1><p>Gõ chữ Hán, pinyin (có hoặc không dấu) hay nghĩa tiếng Việt. Tìm trong toàn bộ HSK1–3 và cả ngữ pháp.</p></div></div>
    <form class="sbox" id="sf" role="search"><label for="si" class="sr">Từ cần tra</label><input id="si" value="${esc(q0)}" placeholder="vd: 苹果 · pingguo · quả táo · mèo" autocomplete="off"></form><div id="sr"></div>`;
  const inp = $('#si'); inp.focus({ preventScroll: true });
  const run = () => {
    const q = inp.value.trim(), fq = fold(q), pq = pyKey(q), hasHan = /\p{Script=Han}/u.test(q);
    let res, gr = [];
    if (!q) res = lvWords(S.lv);
    else {
      res = W.map(w => {
        let s = 0;
        if (hasHan) { if (w.h === q) s = 100; else if (w.h.includes(q) || q.includes(w.h)) s = 60; }
        else {
          const wp = pyKey(w.p), wv = fold(w.v);
          if (pq && wp === pq) s = 90; else if (pq.length >= 2 && wp.startsWith(pq)) s = 70;
          if (fq.length >= 2 && new RegExp(`(^|[^a-z])${fq.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`).test(wv)) s = Math.max(s, wv.startsWith(fq) ? 80 : 65);
          if (fq.length >= 2 && fold(w.hv) === fq) s = Math.max(s, 50);
        }
        return [s, w];
      }).filter(x => x[0]).sort((a, b) => b[0] - a[0]).map(x => x[1]);
      gr = D.grammar.filter(g => (hasHan ? g.p + g.t + g.x.map(x => x[0]).join('') : fold(g.t + ' ' + g.n)).includes(hasHan ? q : fq));
    }
    $('#sr').innerHTML = `${q ? `<p class="muted">${res.length} từ${gr.length ? ` · ${gr.length} điểm ngữ pháp` : ''}</p>` : `<p class="muted">Toàn bộ ${res.length} từ HSK${S.lv}</p>`}
      ${gr.length ? `<div class="res" style="margin-bottom:12px">${gr.map(g => `<a class="ri" href="#ngu-phap" data-gid="${g.id}" style="text-decoration:none"><span class="tag">Ngữ pháp</span><span><b>${esc(g.t)}</b><div class="eg hz">${esc(g.p)}</div></span></a>`).join('')}</div>` : ''}
      <div class="res">${res.slice(0, 80).map(w => { const ex = example(w.h), c = S.srs[w.h]; return `<div class="ri"><span class="hz">${esc(w.h)}</span><div><span class="py">${esc(w.p)}</span> · <b>${esc(w.v)}</b> <span class="tag">HSK${w.lv}</span><div class="eg">Hán Việt: ${esc(w.hv)}${ex ? ` · <span class="hz">${esc(ex[0])}</span> ${esc(ex[2])}` : ''}</div></div>
        <div class="act">${sayBtn(w.h)}<a class="btn sm" href="#viet" data-w="${esc(w.h)}">${ic('pen')} Viết</a>${c ? `<span class="tag" style="align-self:center">Hộp ${c.b}</span>` : `<button class="btn sm" data-learn="${esc(w.h)}">${ic('plus')} Ôn</button>`}</div></div>`; }).join('')}</div>
      ${q && !res.length && !gr.length ? '<p>Chưa tìm thấy. Bản thử hiện có đủ 150 từ HSK1 và 40 từ mẫu HSK2–3.</p>' : ''}`;
    $$('#sr [data-learn]').forEach(b => b.onclick = () => { learn(b.dataset.learn); toast('Đã thêm vào danh sách ôn tập'); navRender(); run(); });
    $$('#sr [data-gid]').forEach(a => a.onclick = () => { pend.g = a.dataset.gid; });
  };
  let t; inp.oninput = () => { clearTimeout(t); t = setTimeout(run, 120); };
  $('#sf').onsubmit = e => { e.preventDefault(); run(); };
  run();
};

/* ---------- Luyện viết ---------- */
let wrSel = null;
let charsP = null;
const getChars = () => charsP ||= fetch('data/chars.json').then(r => { if (!r.ok) throw new Error(r.status); return r.json(); });
const colorOf = v => { const s = document.createElement('span'); s.style.color = `var(${v})`; document.body.append(s); const c = getComputedStyle(s).color; s.remove(); return c; };
V.viet = () => {
  const lw = lvWords(S.lv);
  if (pend.w) { wrSel = byH[pend.w] || wrSel; pend.w = undefined; }
  if (!wrSel || (wrSel.lv !== S.lv && !lw.includes(wrSel))) wrSel = lw[0];
  const w = wrSel, done = S.wrote || {};
  view().innerHTML = `<div class="head"><div><h1>Luyện viết chữ Hán</h1><p>Xem thứ tự nét, tô theo chữ mờ, rồi thử viết lại từ trí nhớ. Dùng chuột, bút cảm ứng hoặc ngón tay vẽ trực tiếp vào ô.</p></div></div>${lvNote()}
  <div class="wr"><div class="card">
    <div class="row" style="justify-content:space-between;margin-bottom:12px"><div><span class="hz" style="font-size:30px">${esc(w.h)}</span> <b style="color:var(--apple)">${esc(w.p)}</b> · ${esc(w.v)}<br><small class="muted">Hán Việt: ${esc(w.hv)}</small></div>${sayBtn(w.h)}</div>
    <div class="row" style="margin-bottom:14px"><button class="chip on" data-md="show">Xem thứ tự nét</button><button class="chip" data-md="trace">Tô theo mẫu</button><button class="chip" data-md="recall">Viết nhớ</button></div>
    <div class="boards" id="boards">${[...w.h].map((c, k) => `<div class="board" id="b${k}" aria-label="Ô viết chữ ${esc(c)}"></div>`).join('')}</div>
    <p class="fb" id="wfb" style="text-align:center"></p>
    <div class="row" style="justify-content:center"><button class="btn" id="wpv">${ic('left')} Từ trước</button><button class="btn" id="wag">Làm lại</button><button class="btn" id="wnx">Từ sau ${ic('right')}</button></div>
  </div>
  <div class="card"><h3 style="margin-bottom:8px">Chọn từ (HSK${S.lv})</h3><p class="muted" style="font-size:14px">Ô xanh là từ bạn đã viết xong.</p><div class="wlist">${lw.map(x => `<button data-h="${esc(x.h)}" class="${x === w ? 'on' : done[x.h] ? 'k' : ''}">${esc(x.h)}</button>`).join('')}</div></div></div>`;
  let mode = 'show', writers = [];
  const fb = $('#wfb');
  const build = () => {
    if (!window.HanziWriter) { fb.textContent = 'Đang tải công cụ viết…'; setTimeout(build, 400); return; }
    const ink = colorOf('--ink'), ol = colorOf('--sage'), red = colorOf('--apple'), lf = colorOf('--leaf');
    writers = [...w.h].map((c, k) => {
      const el = $('#b' + k); el.innerHTML = '';
      const s = el.clientWidth || 240;
      return HanziWriter.create(el, c, { width: s, height: s, padding: 18, strokeColor: ink, radicalColor: red, outlineColor: ol, drawingColor: red, highlightColor: lf,
        drawingWidth: 24, strokeAnimationSpeed: 1, delayBetweenStrokes: 280, showOutline: mode !== 'recall', showCharacter: mode === 'show', showHintAfterMisses: 3,
        charDataLoader: (ch, ok, bad) => getChars().then(m => m[ch] ? ok(m[ch]) : bad(new Error('missing'))).catch(e => { fb.textContent = 'Chưa tải được dữ liệu nét chữ.'; bad(e); }) });
    });
    fb.className = 'fb'; fb.textContent = '';
    if (mode === 'show') {
      fb.textContent = 'Xem chữ được viết từng nét (nét đỏ là bộ thủ).';
      const chain = k => { if (k >= writers.length || mode !== 'show') return; writers[k].animateCharacter({ onComplete: () => setTimeout(() => chain(k + 1), 400) }); };
      chain(0);
    } else {
      fb.textContent = mode === 'trace' ? 'Tô theo nét mờ, đúng thứ tự từ trên xuống, trái sang phải.' : 'Viết lại từ trí nhớ. Sai 3 lần sẽ có gợi ý.';
      let fin = 0, mistakes = 0;
      writers.forEach(wr => wr.quiz({ onMistake: () => { mistakes++; }, onComplete: s => { fin++; mistakes += 0; void s;
        if (fin === writers.length) {
          fb.className = 'fb ok'; fb.textContent = mistakes ? `Xong! Có ${mistakes} nét chưa đúng, thử lại lần nữa nhé.` : 'Hoàn hảo! Không sai nét nào.';
          (S.wrote ||= {})[w.h] = 1; bump('write', writers.length); navRender(); say(w.h);
        } } }));
    }
  };
  $$('[data-md]').forEach(b => b.onclick = () => { mode = b.dataset.md; $$('[data-md]').forEach(z => z.classList.toggle('on', z === b)); build(); });
  $('#wag').onclick = build;
  const mv = d => { const i = lw.indexOf(w); wrSel = lw[(i + d + lw.length) % lw.length]; V.viet(); };
  $('#wpv').onclick = () => mv(-1); $('#wnx').onclick = () => mv(1);
  $$('.wlist button').forEach(b => b.onclick = () => { wrSel = byH[b.dataset.h]; V.viet(); });
  $('.wlist .on')?.scrollIntoView({ block: 'nearest' });
  build();
};

/* ---------- Cài đặt ---------- */
V['cai-dat'] = () => {
  const vs = (() => { try { return speechSynthesis.getVoices().filter(v => /^(zh|cmn)/i.test(v.lang)); } catch { return []; } })();
  let armed = false;
  view().innerHTML = `<div class="head"><div><h1>Cài đặt</h1><p>Mọi tiến độ được lưu ngay trên trình duyệt của máy này. Hãy sao lưu nếu muốn chuyển sang máy khác.</p></div></div>
  <div class="set">
    <label>Tên của bạn (hiện ở lời chào)<input type="text" id="nm" value="${esc(S.name)}" placeholder="vd: Lan Anh"></label>
    <label>Tốc độ đọc tiếng Trung: <b id="rv">${S.rate}×</b><input type="range" id="rt" min="0.5" max="1.2" step="0.1" value="${S.rate}"></label>
    <div class="card"><h3>Giọng đọc</h3><p>${vs.length ? `Đã tìm thấy ${vs.length} giọng tiếng Trung: ${esc(vs.map(v => v.name).slice(0, 3).join(', '))}.` : 'Chưa thấy giọng tiếng Trung trên máy này. Trên Windows: Cài đặt → Thời gian & ngôn ngữ → Giọng nói → thêm Tiếng Trung (giản thể). Trên điện thoại: thêm ngôn ngữ đọc Tiếng Trung trong phần Chuyển văn bản thành giọng nói. Chrome và Safari thường có sẵn.'}</p><button class="btn sm" data-say="你好！我是苹果。认识你很高兴！">${ic('vol')} Nghe thử</button></div>
    <div class="card"><h3>Sao lưu tiến độ</h3><p class="muted">Bấm Sao chép rồi dán vào ghi chú. Ở máy khác, dán vào ô dưới và bấm Khôi phục.</p>
      <textarea id="bk" aria-label="Dữ liệu sao lưu">${esc(JSON.stringify(S))}</textarea>
      <div class="row" style="margin-top:8px"><button class="btn sm" id="cp">Sao chép</button><button class="btn sm" id="rs">Khôi phục từ ô trên</button></div></div>
    <div class="card"><h3>Xóa tiến độ</h3><p class="muted">Xóa toàn bộ từ đã học, lịch sử và điểm số trên máy này.</p><button class="btn sm red" id="rz">Xóa tất cả</button></div>
  </div>`;
  $('#nm').oninput = e => { S.name = e.target.value.slice(0, 30); save(); };
  $('#rt').oninput = e => { S.rate = +e.target.value; $('#rv').textContent = S.rate + '×'; save(); };
  $('#cp').onclick = async () => { try { await navigator.clipboard.writeText($('#bk').value); toast('Đã sao chép'); } catch { $('#bk').select(); toast('Hãy bôi đen và sao chép thủ công'); } };
  $('#rs').onclick = () => { try { const o = JSON.parse($('#bk').value); if (!o || typeof o.srs !== 'object') throw 0; S = Object.assign(S, o); save(); toast('Đã khôi phục tiến độ'); rerender(); } catch { toast('Dữ liệu không hợp lệ'); } };
  $('#rz').onclick = e => { if (!armed) { armed = true; e.target.textContent = 'Bấm lần nữa để xác nhận xóa'; return; } S = { name: S.name, lv: 1, rate: S.rate, srs: {}, log: {}, gram: {}, read: {} }; save(); toast('Đã xóa tiến độ'); rerender(); };
};

/* ---------- Popup tra nhanh ---------- */
const pop = $('#pop');
const hidePop = () => { pop.hidden = true; };
const showPop = el => {
  const w = look(el.dataset.h); if (!w) return;
  const c = byH[w.h] && S.srs[w.h];
  pop.innerHTML = `<div class="row" style="justify-content:space-between;flex-wrap:nowrap"><span class="hz">${esc(w.h)}</span>${sayBtn(w.h)}</div><div class="py">${esc(w.p)}</div><div>${esc(w.v)}</div>${w.hv ? `<small class="muted">Hán Việt: ${esc(w.hv)} · HSK${w.lv}</small>` : '<small class="muted">Từ mới ngoài HSK1</small>'}
    ${byH[w.h] ? `<div class="row" style="margin-top:8px">${c ? `<span class="tag">Đang ôn · hộp ${c.b}</span>` : `<button class="btn sm" data-learn-pop="${esc(w.h)}">${ic('plus')} Thêm vào ôn tập</button>`}</div>` : ''}`;
  pop.hidden = false;
  const r = el.getBoundingClientRect(), pw = pop.offsetWidth, ph = pop.offsetHeight;
  pop.style.left = Math.max(8, Math.min(innerWidth - pw - 8, r.left)) + 'px';
  pop.style.top = (r.bottom + ph + 12 > innerHeight ? r.top - ph - 8 : r.bottom + 8) + 'px';
  say(w.h);
};

/* ---------- Sự kiện toàn cục ---------- */
document.addEventListener('click', e => {
  const s = e.target.closest('[data-say]'); if (s) { e.preventDefault(); say(s.dataset.say); return; }
  const w = e.target.closest('.w'); if (w) { showPop(w); return; }
  const lp = e.target.closest('[data-learn-pop]'); if (lp) { learn(lp.dataset.learnPop); toast('Đã thêm vào danh sách ôn tập'); hidePop(); navRender(); return; }
  const wl = e.target.closest('a[data-w]'); if (wl) pend.w = wl.dataset.w;
  if (!e.target.closest('#pop')) hidePop();
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') hidePop();
  if ((e.key === 'Enter' || e.key === ' ') && e.target.classList?.contains('w')) { e.preventDefault(); showPop(e.target); return; }
  if (e.key === 'Enter' && $('#next') && !e.target.closest('input,textarea') && e.target.id !== 'next') { e.preventDefault(); $('#next').click(); return; }
  if (onKey && !e.target.closest('input,textarea,select')) onKey(e);
});
window.addEventListener('scroll', hidePop, { passive: true });
$('#back').onclick = () => history.back();
$('#fwd').onclick = () => history.forward();
$('#reload').onclick = () => { location.hash = '#home'; route(); };
$('#search').onsubmit = e => { e.preventDefault(); pend.q = $('#q').value.trim(); $('#q').value = ''; if (cur === 'tra-tu') V['tra-tu'](); else location.hash = '#tra-tu'; };
$$('.lv button').forEach(b => b.onclick = () => { S.lv = +b.dataset.lv; save(); lesson = null; rerender(); });
const _ng = V['ngu-phap'];
V['ngu-phap'] = () => { _ng(); if (pend.g) { const d = $('#' + pend.g); pend.g = undefined; if (d) { d.open = true; d.scrollIntoView({ block: 'start' }); } } };
window.addEventListener('hashchange', route);
route();
}
