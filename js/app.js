(() => {
const { esc, rich, bn, clock, shuffle, el, toast } = window.UI;
const C = window.CONFIG, L = window.LESSONS, V = window.LEVELS, Q = window.QUESTIONS, KEY = "cholen-ai-1";
const app = document.getElementById("app"), top = document.getElementById("top");
const byId = id => L.find(l => l.id === id);

/* ---------- জমা রাখা ---------- */
const blank = () => ({ user: null, lessons: {}, exam: null, write: null, results: [] });
let S = blank();
try { S = Object.assign(blank(), JSON.parse(localStorage.getItem(KEY) || "{}")); } catch { /* নতুন করে শুরু */ }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* প্রাইভেট মোড */ } };
const rec = id => (S.lessons[id] ||= { ms: 0 });
const passed = id => !!S.lessons[id]?.total;
const allDone = () => L.every(l => passed(l.id));

/* ---------- পড়ার সময় ---------- */
const words = l => JSON.stringify(l.cards.map(c => [c.h, c.p, c.list, c.before, c.after, c.tail])).split(/\s+/).length;
const minRead = n => Math.round(n / C.fastestReading * 60000);
const about = l => Math.round(words(l) / 130 + l.cards.length + 3); // পড়া, হাতে করা আর কুইজ মিলিয়ে
const mins = ms => ms < 60000 ? "১ মিনিটের কম" : bn(Math.round(ms / 60000)) + " মিনিট";

/* ---------- পাতা বদল ---------- */
let stop = []; // পাতা ছাড়ার সময় যা যা থামাতে হবে
const go = r => { if (location.hash === "#/" + r) render(); else location.hash = "/" + r; };
const every = (ms, f) => { const t = setInterval(f, ms); stop.push(() => clearInterval(t)); };
function show(node, bar) {
  top.replaceChildren(...(bar ? [bar] : []));
  app.replaceChildren(node);
  window.scrollTo(0, 0);
  const h = app.querySelector("[data-focus]"); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); }
}
function render() {
  stop.forEach(f => f()); stop = [];
  const [page, id] = location.hash.replace(/^#\//, "").split("/");
  if (page === "sources" && !S.exam && !S.write) return sources();
  if (!S.user) return home();
  if (S.exam) return exam();
  if (S.write) return write();
  if (page === "result" && S.results.length) return result();
  if (page === "review" && allDone()) return review();
  const i = L.findIndex(l => l.id === id);
  if (i >= 0 && (i === 0 || passed(L[i - 1].id) || passed(id))) {
    if (page === "lesson") return lesson(L[i]);
    if (page === "quiz" && rec(id).read) return quiz(L[i]);
  }
  home();
}
addEventListener("hashchange", render);

function bar(title, frac, extra) {
  const b = el(`<header class="bar"><button type="button" class="home">সব পাঠ</button><span class="ttl">${esc(title)}</span>${extra || ""}
    <div class="road" aria-hidden="true" style="--at:${frac}">${ART.rickshaw}</div></header>`);
  b.querySelector(".home").onclick = () => go("");
  return b;
}

/* ---------- শুরু আর পাঠের তালিকা ---------- */
// ইমেইল, নয়তো ১০ থেকে ১৫ অঙ্কের নম্বর। বাংলা অঙ্কেও চলে
const isContact = t => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(t) || (/^[+\d০-৯\s()-]+$/.test(t) && /^.{10,15}$/.test(t.replace(/[^\d০-৯]/g, "")));
function home() {
  const u = S.user, next = L.find(l => !passed(l.id)), total = L.reduce((n, l) => n + about(l), 0) + C.examMinutes + C.promptMinutes;
  const root = el(`<div class="homepage${u ? " in" : ""}"></div>`), done = L.filter(l => passed(l.id)).length, best = S.results.length;
  if (u) {
    // এক পাতায় একটাই বড় বাটন: এরপর কী করতে হবে
    const hi = el(`<section class="hi"><h1>${esc(u.name)}, চলেন</h1><div class="road" aria-hidden="true" style="--at:${done / L.length}">${ART.rickshaw}</div>
      <p class="lead">${done ? (next ? `${bn(L.length)}টার মধ্যে ${bn(done)}টা পাঠ শেষ।` : best ? "টেস্ট দেওয়া শেষ।" : "সব পাঠ শেষ। এবার ফাইনাল টেস্ট।") : "প্রথম পাঠ দিয়ে শুরু করুন।"}</p><div class="act"></div></section>`);
    const add = (t, f, ghost) => { const b = el(`<button type="button" class="btn big ${ghost ? "ghost" : ""}">${esc(t)}</button>`); b.onclick = f; hi.querySelector(".act").append(b); };
    if (next) add(`পাঠ ${bn(L.indexOf(next) + 1)} ${S.lessons[next.id]?.ms ? "যেখানে ছিলাম" : "শুরু করি"}`, () => go("lesson/" + next.id));
    else if (best) { add("আমার রেজাল্ট দেখি", () => go("result")); add("আবার টেস্ট দিই", () => go("review"), true); }
    else add("ফাইনাল টেস্টে যাই", () => go("review"));
    root.append(hi);
  } else root.append(el(`<section class="hero"><div class="scene" aria-hidden="true"><p class="bubble me">মামা, চলেন।</p><p class="bubble ai">যাইবেন কই?</p>${ART.rickshaw}</div>
      <h1>চলেন, AI শিখি</h1>
      <p class="lead">রিকশায় উঠে শুধু "চলেন" বললে মামা জিজ্ঞেস করেন, "যাইবেন কই?" AI অনেক সময় জিজ্ঞেসও করে না, আন্দাজে একটা উত্তর দিয়ে দেয়।</p>
      <p>এখানে একদম শুরু থেকে শিখবেন AI কীভাবে উত্তর বানায়, তাকে কীভাবে কাজ বুঝিয়ে বলতে হয়, আর Claude ও ChatGPT কীভাবে সাজালে সেটা আপনার নিজের সহকারী হয়ে যায়।</p>
      <p>${bn(V.length)}টা ধাপে ${bn(L.length)}টা ছোট পাঠ, তারপর ফাইনাল টেস্ট। সব মিলিয়ে ${bn(Math.round(total / 60))} ঘণ্টার মতো লাগবে। রোজ একটা-দুইটা করে পড়ুন, যেখানে থামবেন সেখান থেকেই আবার শুরু হবে।</p></section>`));
  if (!u) {
    const f = el(`<form class="join" novalidate><h2>আগে পরিচয়টা দিন</h2>
      ${[["name", "আপনার নাম", 60, 'autocomplete="name"'], ["contact", "মোবাইল বা ইমেইল", 80, ""], ["group", "কোন ব্যাচ বা অফিস", 80, 'autocomplete="organization"']]
        .map(([k, t, n, x]) => `<div><label>${t}<input name="${k}" maxlength="${n}" ${x} required aria-describedby="e-${k}"></label><p class="err" id="e-${k}"></p></div>`).join("")}
      <button class="btn big">প্রথম পাঠ শুরু করি</button>
      <p class="fine">টেস্ট শেষে আপনার পরিচয়, উত্তর আর নম্বর শুধু যিনি টেস্ট নিচ্ছেন তাঁর কাছে যাবে।</p></form>`);
    f.onsubmit = e => {
      e.preventDefault();
      const v = k => f.elements[k].value.trim();
      const bad = Object.entries({
        name: !v("name") && "নামটা লিখুন।",
        contact: !v("contact") ? "মোবাইল নম্বর বা ইমেইল লিখুন।" : !isContact(v("contact")) && "নম্বর বা ইমেইলটা ঠিক আছে তো? আরেকবার দেখুন।",
        group: !v("group") && "ব্যাচ বা অফিসের নাম লিখুন।"
      }).filter(([k, m]) => { f.querySelector("#e-" + k).textContent = m || ""; f.elements[k].setAttribute("aria-invalid", !!m); return m; });
      if (bad.length) { f.elements[bad[0][0]].focus(); return; }
      S.user = { name: v("name"), contact: v("contact"), group: v("group"), started: Date.now() };
      save(); go("lesson/" + L[0].id);
    };
    root.append(f);
  }
  const map = el(`<section class="map"><h2>${u ? "সব পাঠ" : "কী কী পড়বেন"}</h2></section>`);
  const level = (t, d) => { const s = el(`<section class="lvl"><div><h3>${esc(t)}</h3><p>${esc(d)}</p></div><ol></ol></section>`); map.append(s); return s.lastElementChild; };
  let ol;
  const stopRow = (n, title, sub, state, act) => {
    const li = el(`<li class="${state}"><span class="pin" aria-hidden="true">${state === "done" ? "✓" : n}</span><div><h4>${esc(title)}</h4><p>${esc(sub)}</p></div></li>`);
    if (act) { const b = el(`<button type="button" class="link">আবার পড়ি</button>`); b.setAttribute("aria-label", `আবার পড়ি: ${title}`); b.onclick = act; li.append(b); }
    ol.append(li);
  };
  L.forEach((l, i) => {
    const x = S.lessons[l.id], ok = passed(l.id);
    if (l.level !== L[i - 1]?.level) ol = level(`ধাপ ${bn(l.level + 1)}: ${V[l.level].t}`, V[l.level].d);
    stopRow(bn(i + 1), l.title, ok ? `কুইজে প্রথমবারেই ঠিক ${bn(x.first)}/${bn(x.total)}` : `${l.hook}। প্রায়\u00A0${bn(about(l))}\u00A0মিনিট`, ok ? "done" : u && l === next ? "now" : "later", ok ? () => go("lesson/" + l.id) : null);
  });
  ol = level("শেষে", "সব মিলিয়ে কতটা শিখলেন");
  stopRow("★", "ফাইনাল টেস্ট", `${bn(L.length * C.questionsPerLesson)}টা প্রশ্ন, তারপর নিজের হাতে একটা প্রম্পট লেখা`, best ? "done" : u && !next ? "now" : "later");
  const from = el(`<p class="from">লেখাগুলো ${bn(new Set(Object.values(SOURCES).map(s => s[1])).size)}টা গবেষণা আর অফিশিয়াল গাইড দেখে বানানো। </p>`), fb = el(`<button type="button" class="link">উৎসগুলো দেখি</button>`);
  fb.onclick = () => go("sources"); from.append(fb); map.append(from);
  root.append(map);
  if (u) {
    const b = el(`<button type="button" class="link">এই ডিভাইসে অন্য কেউ টেস্ট দেবে</button>`);
    b.onclick = () => { if (confirm(`${u.name}-এর সব পড়া আর নম্বর এই ডিভাইস থেকে মুছে যাবে। মুছব?`)) { S = blank(); save(); go(""); } };
    root.append(b);
  }
  show(root);
}

/* ---------- উৎস ---------- */
const srcList = keys => `<ul class="src">${keys.map(k => `<li><a href="${SOURCES[k][1]}" target="_blank" rel="noopener">${esc(SOURCES[k][0])}</a></li>`).join("")}</ul>`;
function sources() {
  const root = el(`<article class="sheet"><h1 data-focus>লেখাগুলো কোথা থেকে</h1>
    <p>নিয়ম, মেনু আর গবেষণার কথাগুলো নেওয়া হয়েছে কোম্পানির নিজের গাইড, হেল্প পাতা আর গবেষণা থেকে। সব লিংক শেষবার দেখা হয়েছে ডিসেম্বর ২০২৬-এ। বেশির ভাগই ইংরেজিতে।</p>
    <p>গল্প আর উদাহরণগুলো বোঝানোর জন্য বানানো।</p>
    ${L.map((l, i) => `<section><h2>${bn(i + 1)}. ${esc(l.title)}</h2>${srcList(l.src)}</section>`).join("")}</article>`);
  show(root, bar("উৎস", 0));
}

/* ---------- পাঠ ---------- */
const pair = c => (c.before ? `<div class="prompt old"><b>আগে</b><p>${rich(c.before)}</p></div>` : "") +
  (c.after ? `<div class="prompt new"><b>${c.before ? "পরে" : "এভাবে লিখুন"}</b><p>${rich(c.after)}</p></div>` : "");

function lesson(l) {
  const r = rec(l.id), n = L.indexOf(l) + 1, again = passed(l.id), need = again ? 0 : minRead(words(l));
  let at = again ? 0 : Math.min(r.at || 0, l.cards.length);
  let last = Date.now();
  // ফোনের স্ক্রিনে পাতাটা খোলা থাকলেই শুধু সময় গোনা হয়
  every(1000, () => { const now = Date.now(); if (!document.hidden && !again) { r.ms += Math.min(now - last, 2000); } last = now; tick(); });
  stop.push(save);
  let tick = () => {};

  const paint = () => {
    tick = () => {}; if (!again) r.at = at; save();
    const sheet = el(`<article class="sheet"></article>`), nav = el(`<nav class="nav"></nav>`);
    const back = el(`<button type="button" class="btn ghost">আগের পাতা</button>`), fwd = el(`<button type="button" class="btn">পরের পাতা</button>`);
    if (at > 0) { back.onclick = () => { at--; paint(); }; nav.append(back); }
    nav.append(fwd); fwd.onclick = () => { at++; paint(); };

    if (at === 0) { // পড়ার আগে আন্দাজ
      sheet.append(el(`<h1 data-focus>${esc(l.title)}</h1>`), el(`<p class="ask1">পড়ার আগে একটু আন্দাজ করুন। এতে নম্বর নেই।</p>`), el(`<h2>${rich(l.guess.q)}</h2>`));
      fwd.disabled = true;
      const order = shuffle(l.guess.opts.map((_, i) => i)), rows = order.map(i => {
        const b = el(`<button type="button" class="row"><b>${rich(l.guess.opts[i])}</b></button>`);
        b.onclick = () => {
          rows.forEach((x, k) => { x.disabled = true; if (order[k] === l.guess.a) x.classList.add("right"); });
          if (i !== l.guess.a) b.classList.add("wrong");
          nav.before(el(`<p class="say" role="status">${rich(l.guess.say)}</p>`)); fwd.disabled = false;
        };
        sheet.append(b); return b;
      });
    } else {
      const c = l.cards[at - 1];
      sheet.append(el(`<h1 data-focus>${rich(c.h)}</h1>`));
      (c.p || []).forEach(p => sheet.append(el(`<p>${rich(p)}</p>`)));
      if (c.list) sheet.append(el(`<div class="lst"><h2>${rich(c.listTitle)}</h2><ul>${c.list.map(x => `<li>${rich(x)}</li>`).join("")}</ul></div>`));
      // আগে নিজে ভাবা, তারপর ভালো প্রম্পটটা দেখা
      const think = !again && c.play?.type === "tap", ans = el(`<div class="ans"></div>`);
      if (think && c.before) sheet.append(el(`<div class="pair">${pair({ before: c.before })}</div>`));
      if (c.after) ans.append(el(`<div class="pair">${pair(think ? { ...c, before: "" } : c)}</div>`));
      (c.tail || []).forEach(p => ans.append(el(`<p>${rich(p)}</p>`)));
      if (!think && ans.childElementCount) sheet.append(ans);
      if (c.chacha) sheet.append(el(`<figure class="uncle">${ART.chacha}<p class="bubble ai">${rich(c.chacha)}</p></figure>`));
      if (c.play) {
        const hint = el(`<p class="fine hint">ওপরের কাজটা শেষ করলে পরের পাতা খুলবে</p>`);
        fwd.disabled = true;
        const box = PLAYS[c.play.type](c.play, () => { fwd.disabled = false; hint.remove(); if (think && ans.childElementCount) box.after(ans); });
        sheet.append(box);
        if (!again) nav.append(hint); else { fwd.disabled = false; }
      }
      if (at === l.cards.length) {
        const played = () => !fwd.dataset.wait || fwd.dataset.wait === "0";
        fwd.textContent = "এবার কুইজ দিই";
        fwd.onclick = () => { if (!played()) return; r.read = true; save(); go("quiz/" + l.id); };
        const keep = el(`<aside class="keep"><h2>মনে রাখুন</h2><p><mark>${rich(l.keep)}</mark></p></aside>`); sheet.append(keep);
        const w = el(`<p class="fine hint wait"></p>`);
        tick = () => {
          const left = need - r.ms; fwd.dataset.wait = left > 0 ? "1" : "0"; fwd.classList.toggle("locked", left > 0); fwd.setAttribute("aria-disabled", left > 0);
          if (left > 0) { w.textContent = `একটু তাড়াতাড়ি হয়ে গেছে। ${clock(left)} পরে কুইজ খুলবে, এই ফাঁকে আগের পাতাগুলো আরেকবার দেখে নিন।`; if (!w.isConnected) nav.append(w); }
          else w.remove();
        };
        tick();
      }
    }
    sheet.append(nav);
    show(sheet, bar(`পাঠ ${bn(n)}`, at / (l.cards.length + 1), `<span class="pg">${bn(at + 1)}/${bn(l.cards.length + 1)}</span>`));
  };
  paint();
}

/* ---------- প্রশ্নের নিচের দুই বাটন ---------- */
function sureButtons(onPick) {
  const box = el(`<div class="sure"><p>উত্তরটা নিয়ে কতটা নিশ্চিত?</p><button type="button" class="btn" disabled>নিশ্চিত</button><button type="button" class="btn ghost" disabled>আন্দাজ করছি</button></div>`);
  const [a, b] = box.querySelectorAll("button");
  a.onclick = () => onPick(true); b.onclick = () => onPick(false);
  return { box, ready: on => { a.disabled = b.disabled = !on; } };
}

/* ---------- পাঠের কুইজ: ভুল হলে প্রশ্নটা আবার আসে ---------- */
function quiz(l) {
  const qs = Q[l.id].practice, queue = qs.map((q, i) => ({ q, i, first: true })), total = qs.length;
  let first = 0, cleared = 0;
  const step = () => {
    if (!queue.length) return finish();
    const it = queue.shift(), sheet = el(`<article class="sheet"></article>`);
    if (!it.first) sheet.append(el(`<p class="ask1">এইটা আগে ভুল হয়েছিল। আরেকবার চেষ্টা করুন।</p>`));
    const s = sureButtons(sure => {
      const ok = QUIZ.isRight(it.q, view.get()); view.reveal(); s.box.remove();
      if (ok) { cleared++; if (it.first) first++; } else queue.push({ ...it, first: false });
      const head = ok ? (sure ? "ঠিক।" : "আন্দাজ ঠিক লেগেছে। কারণটাও পড়ে নিন।") : (sure ? "হলো না। নিশ্চিত ছিলেন, তবু ভুল। চাচারও এমন হয়।" : "হলো না। আন্দাজ বলে স্বীকার করেছেন, সেটাই ভালো।");
      const out = el(`<div class="verdict ${ok ? "ok" : "no"}" role="status"><h2>${head}</h2><p>${rich(it.q.why)}</p>${ok ? "" : `<p class="fine">প্রশ্নটা একটু পরে আবার আসবে।</p>`}</div>`);
      const nx = el(`<button type="button" class="btn">${queue.length ? "পরের প্রশ্ন" : "শেষ করি"}</button>`); nx.onclick = step;
      out.append(nx); sheet.append(out); nx.focus({ preventScroll: true }); out.scrollIntoView({ block: "nearest" });
    });
    const view = QUIZ.build(it.q, QUIZ.layout(it.q), s.ready);
    view.root.querySelector("legend").dataset.focus = "";
    sheet.append(view.root, s.box);
    show(sheet, bar(l.title, cleared / total, `<span class="pg">${bn(cleared)}/${bn(total)}</span>`));
  };
  const finish = () => {
    const r = rec(l.id);
    if (!r.total) { r.first = first; r.total = total; }
    delete r.at; save();
    const n = L.indexOf(l), nx = L[n + 1];
    const sheet = el(`<article class="sheet end"><h1 data-focus>পাঠ ${bn(n + 1)} শেষ</h1>
      <p class="lead">${bn(total)}টার মধ্যে ${bn(first)}টা প্রথমবারেই ঠিক।</p>
      <aside class="keep"><h2>সঙ্গে নিয়ে যান</h2><p><mark>${rich(l.keep)}</mark></p></aside>${nx ? `<p>${nx.level !== l.level ? `<b>ধাপ ${bn(l.level + 1)} শেষ।</b> এবার ধাপ ${bn(nx.level + 1)}: ${esc(V[nx.level].t)}। ` : ""}এরপর: ${esc(nx.hook)}।</p>` : ""}<nav class="nav"></nav><details><summary>এই পাঠের কথা কোথা থেকে</summary>${srcList(l.src)}</details></article>`);
    const m = el(`<button type="button" class="btn ghost">সব পাঠ দেখি</button>`), g = el(`<button type="button" class="btn">${nx ? "পরের পাঠ: " + esc(nx.title) : "ফাইনাল টেস্টে যাই"}</button>`);
    m.onclick = () => go(""); g.onclick = () => go(nx ? "lesson/" + nx.id : "review");
    sheet.querySelector(".nav").append(m, g);
    show(sheet, bar(l.title, 1));
  };
  step();
}

/* ---------- ফাইনালের আগে সব এক পাতায় ---------- */
function review() {
  const root = el(`<article class="sheet wide"><h1 data-focus>পুরো পড়া এক পাতায়</h1>
    <p>ফাইনালের আগে শেষবার পড়ে নিন। টেস্ট শুরু হলে এই পাতায় আর ফেরা যাবে না।</p>
    <div class="sum">${L.map((l, i) => `<section><h2>${bn(i + 1)}. ${esc(l.title)}</h2><p class="k"><mark>${rich(l.keep)}</mark></p><ul>${l.points.map(p => `<li>${rich(p)}</li>`).join("")}</ul></section>`).join("")}</div>
    <aside class="keep rules"><h2>টেস্টের নিয়ম</h2><ul>
      <li>${bn(L.length * C.questionsPerLesson)}টা প্রশ্ন, সময় ${bn(C.examMinutes)} মিনিট। সময় শেষ হলে নিজে থেকেই জমা হবে।</li>
      <li>একবার উত্তর দিলে আর বদলানো যায় না। না পারলে "পরে করব" চাপুন।</li>
      <li>কপি আর পেস্ট বন্ধ। অন্য অ্যাপ বা ট্যাবে গেলে কয়বার গেলেন, সেটা রেজাল্টে লেখা থাকবে।</li>
      <li>শেষে নিজের হাতে একটা প্রম্পট লিখবেন, সময় ${bn(C.promptMinutes)} মিনিট।</li></ul></aside><nav class="nav"></nav></article>`);
  const n = L.reduce((s, l) => s + (l.keep + l.points.join(" ")).split(/\s+/).length, 0);
  let left = S.results.length ? 0 : minRead(n), last = Date.now();
  const b = el(`<button type="button" class="btn big"></button>`);
  const paint = () => { b.disabled = left > 0; b.textContent = left > 0 ? `পড়ে নিন, ${clock(left)} পরে খুলবে` : `টেস্ট শুরু করি, ${bn(C.examMinutes)} মিনিট`; };
  every(1000, () => { const now = Date.now(); if (!document.hidden) left -= now - last; last = now; paint(); });
  b.onclick = () => {
    const qs = shuffle(L.flatMap(l => shuffle(Q[l.id].exam.map((_, i) => i)).slice(0, C.questionsPerLesson).map(i => ({ l: l.id, i, o: QUIZ.layout(Q[l.id].exam[i]) }))));
    S.exam = { qs, ans: {}, start: Date.now(), end: Date.now() + C.examMinutes * 60000, left: 0 }; save(); go("exam");
  };
  paint(); root.querySelector(".nav").append(b); show(root, bar("ফাইনালের আগে", .97));
}

/* ---------- ফাইনাল ---------- */
const testBar = t => el(`<header class="bar test"><span class="ttl">${t}</span><span class="time" role="timer"></span></header>`);
function exam() {
  const E = S.exam, get = x => Q[x.l].exam[x.i], todo = () => E.qs.map((_, i) => i).filter(i => !E.ans[i]);
  const head = testBar("ফাইনাল টেস্ট"), time = head.querySelector(".time");
  const finish = () => {
    const rows = E.qs.map((x, i) => ({ l: x.l, i: x.i, a: E.ans[i]?.a ?? null, ok: QUIZ.isRight(get(x), E.ans[i]?.a), sure: !!E.ans[i]?.sure }));
    S.write = { rows, task: Math.floor(Math.random() * PROMPT_TASKS.length), examMs: Math.min(Date.now(), E.end) - E.start, left: E.left, text: "", end: null };
    S.exam = null; save(); render();
  };
  const tick = () => { const ms = E.end - Date.now(); if (ms <= 0) { toast("সময় শেষ। যা দিয়েছেন, জমা হয়েছে।"); return finish(); } time.textContent = clock(ms); time.classList.toggle("low", ms < 120000); };
  if (E.end <= Date.now()) return finish();
  every(500, tick);
  let skip = []; // "পরে করব" দেওয়া প্রশ্ন সবার শেষে আসে
  const step = () => {
    const rest = todo(), sheet = el(`<article class="sheet"></article>`);
    if (!rest.length) {
      sheet.append(el(`<h1 data-focus>সব উত্তর দেওয়া শেষ</h1>`), el(`<p>জমা দিলে একটা প্রম্পট লেখার কাজ আসবে, তারপর রেজাল্ট।</p>`));
      const b = el(`<button type="button" class="btn big">জমা দিই</button>`); b.onclick = finish; sheet.append(b);
      show(sheet, head); return tick();
    }
    skip = skip.filter(i => rest.includes(i));
    const i = rest.find(x => !skip.includes(x)) ?? skip.shift(), q = get(E.qs[i]);
    sheet.append(el(`<div class="dots" role="img" aria-label="${bn(E.qs.length - rest.length)}টা হয়েছে, ${bn(rest.length)}টা বাকি">${E.qs.map((_, k) => `<i class="${E.ans[k] ? "did" : k === i ? "cur" : ""}"></i>`).join("")}</div>`));
    const s = sureButtons(sure => { E.ans[i] = { a: view.get(), sure }; save(); step(); });
    const view = QUIZ.build(q, E.qs[i].o, s.ready);
    view.root.querySelector("legend").dataset.focus = "";
    const later = el(`<button type="button" class="link">পরে করব</button>`); later.onclick = () => { skip.push(i); step(); };
    sheet.append(view.root, s.box); if (rest.length > 1) sheet.append(later);
    show(sheet, head); tick();
  };
  step();
}
document.addEventListener("visibilitychange", () => {
  const t = S.exam || S.write; if (!t) return;
  if (document.hidden) { t.left++; save(); } else toast(`পাতা ছেড়ে গিয়েছিলেন, মোট ${bn(t.left)} বার। এটা রেজাল্টে থাকবে।`);
});

/* ---------- নিজে প্রম্পট লেখা ---------- */
function write() {
  const W = S.write, T = PROMPT_TASKS[W.task], head = testBar("এবার নিজে লিখুন"), time = head.querySelector(".time");
  W.end ||= Date.now() + C.promptMinutes * 60000; save();
  const root = el(`<article class="sheet"><h1 data-focus>${esc(T.title)}</h1><p>${rich(T.q)}</p>
    <label class="area">আপনার প্রম্পট<textarea rows="9" maxlength="2500" spellcheck="false" placeholder="নিজের ভাষায় লিখুন। যে তথ্য লাগবে, নিজে ভেবে বসান।"></textarea></label>
    <p class="fine">নতুন সহকর্মী পরীক্ষাটা মনে আছে? সে এটা পড়ে কাজটা পারবে তো?</p><p class="err" role="alert"></p><button type="button" class="btn big">প্রম্পট জমা দিই</button></article>`);
  const ta = root.querySelector("textarea"); ta.value = W.text;
  ta.oninput = () => { W.text = ta.value; save(); };
  const finish = () => {
    const ok = W.rows.filter(r => r.ok).length;
    S.results.push({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), at: Date.now(), rows: W.rows, ok, total: W.rows.length, pct: Math.round(ok / W.rows.length * 100),
      examMs: W.examMs, left: W.left, task: W.task, text: W.text.trim(), checks: [], sent: C.submitUrl ? "wait" : "off" });
    S.write = null; save(); send(); go("result");
  };
  root.querySelector(".btn").onclick = () => {
    if (W.text.trim().split(/\s+/).length < 5) { root.querySelector(".err").textContent = "আরেকটু লিখুন। অন্তত একটা পুরো বাক্য দরকার।"; ta.focus(); return; }
    finish();
  };
  const tick = () => { const ms = W.end - Date.now(); if (ms <= 0) { toast("সময় শেষ। যতটুকু লিখেছেন, জমা হয়েছে।"); return finish(); } time.textContent = clock(ms); time.classList.toggle("low", ms < 60000); };
  if (W.end <= Date.now()) return finish();
  every(500, tick); show(root, head); tick();
}

/* ---------- রেজাল্ট পাঠানো ---------- */
const q4 = r => Q[r.l].exam[r.i];
const perLesson = R => L.map(l => { const x = R.rows.filter(r => r.l === l.id); return { l, ok: x.filter(r => r.ok).length, n: x.length }; }).filter(x => x.n); // পুরোনো রেজাল্টে নতুন পাঠ নেই
const overSure = R => R.rows.filter(r => r.sure && !r.ok).length;
function payload(R) {
  return {
    id: R.id, name: S.user.name, contact: S.user.contact, group: S.user.group, time: new Date(R.at).toLocaleString("bn-BD"), attempt: bn(S.results.indexOf(R) + 1),
    score: `${bn(R.ok)}/${bn(R.total)} (${bn(R.pct)}%)`, passed: R.pct >= C.passPercent, examTime: mins(R.examMs), left: bn(R.left), sureWrong: bn(overSure(R)),
    lessons: perLesson(R).map(x => ({ title: x.l.title, exam: `${bn(x.ok)}/${bn(x.n)}`, quiz: `${bn(rec(x.l.id).first ?? 0)}/${bn(rec(x.l.id).total ?? 0)}`, read: mins(rec(x.l.id).ms) })),
    wrong: R.rows.filter(r => !r.ok).map(r => ({ q: q4(r).q, note: r.a == null ? "উত্তর দেয়নি" : r.sure ? "নিশ্চিত ছিল, তবু ভুল" : "আন্দাজ ছিল" })),
    task: PROMPT_TASKS[R.task].q, prompt: R.text || "(কিছু লেখেনি)"
  };
}
const plain = R => { const p = payload(R); return `AI টেস্টের রেজাল্ট\nনাম: ${p.name}${p.group ? "\nব্যাচ: " + p.group : ""}\nনম্বর: ${p.score}, ${p.passed ? "পাশ" : "পাশ হয়নি"}\nসময় লেগেছে: ${p.examTime}\nপাতা ছেড়েছে: ${p.left} বার\nনিশ্চিত হয়ে ভুল: ${p.sureWrong}টা\n\nপ্রম্পট লেখার কাজ:\n${p.prompt}`; };
let sending = false;
async function send() {
  if (!C.submitUrl || sending) return;
  sending = true;
  for (const R of S.results.filter(r => r.sent === "wait" || r.sent === "fail")) {
    try {
      // text/plain না দিলে Google Apps Script ব্রাউজার থেকে নেয় না
      const res = await fetch(C.submitUrl, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(payload(R)) });
      const j = await res.json(); if (!j.ok) throw new Error(j.error);
      R.sent = "ok";
    } catch { R.sent = "fail"; }
    save();
  }
  sending = false;
  if (document.querySelector(".sent")) paintSent();
}
addEventListener("online", send);
function paintSent() {
  const box = document.querySelector(".sent"), R = S.results.at(-1); if (!box) return;
  const msg = { ok: "রেজাল্ট ইমেইলে চলে গেছে।", wait: "রেজাল্ট পাঠানো হচ্ছে...", fail: "রেজাল্ট পাঠানো যায়নি। ইন্টারনেট দেখে আবার চেষ্টা করুন, নয়তো WhatsApp-এ পাঠান।", off: "যিনি টেস্ট নিচ্ছেন, তাঁকে রেজাল্টটা পাঠিয়ে দিন।" }[R.sent];
  box.replaceChildren(el(`<p class="${R.sent}">${msg}</p>`));
  if (R.sent === "fail") { const b = el(`<button type="button" class="btn">আবার পাঠাই</button>`); b.onclick = () => { R.sent = "wait"; paintSent(); send(); }; box.append(b); }
  if (R.sent !== "wait") {
    box.append(el(`<a class="btn ${R.sent === "off" ? "" : "ghost"}" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(plain(R))}">WhatsApp-এ পাঠাই</a>`));
    const c = el(`<button type="button" class="btn ghost">রেজাল্ট কপি করি</button>`);
    c.onclick = () => navigator.clipboard.writeText(plain(R)).then(() => toast("রেজাল্ট কপি হয়েছে।"), () => toast("কপি হলো না। স্ক্রিনশট নিয়ে পাঠান।"));
    box.append(c);
  }
}

/* ---------- রেজাল্ট ---------- */
function result() {
  const R = S.results.at(-1), ok = R.pct >= C.passPercent, over = overSure(R), parts = perLesson(R), weak = parts.filter(x => x.ok < x.n).sort((a, b) => a.ok / a.n - b.ok / b.n);
  const T = PROMPT_TASKS[R.task], bad = R.rows.filter(r => !r.ok);
  const root = el(`<article class="sheet wide res">
    <h1 data-focus>${esc(S.user.name)}, ${ok ? "পাশ করেছেন" : "এবার পাশ হয়নি"}</h1>
    <p class="score"><b>${bn(R.ok)}</b> / ${bn(R.total)}</p>
    <p>${ok ? "" : `পাশ করতে ${bn(Math.ceil(R.total * C.passPercent / 100))}টা ঠিক লাগত। নিচের পাঠগুলো আরেকবার পড়ে আবার দিন। `}সময় লেগেছে ${mins(R.examMs)}।</p>
    <div class="sent" role="status"></div>
    <h2>কোন পাঠে কত</h2><ul class="marks">${parts.map(x => `<li><span>${esc(x.l.title)}</span><i aria-hidden="true">${Array.from({ length: x.n }, (_, k) => `<u class="${k < x.ok ? "y" : ""}"></u>`).join("")}</i><b>${bn(x.ok)}/${bn(x.n)}</b></li>`).join("")}</ul>
    <div class="again"></div>
    <figure class="uncle">${ART.chacha}<p class="bubble ai">${over ? `${bn(over)}টা উত্তরে আপনি নিশ্চিত ছিলেন, কিন্তু ভুল ছিল। ওই কয়বার আপনিও আমার মতো চাচা হইয়া গেছিলেন!` : "নিশ্চিত হয়ে একটাও ভুল করেন নাই। আমার চেয়ে ভালো!"}</p></figure>
    ${bad.length ? `<details><summary>ভুল হওয়া ${bn(bad.length)}টা প্রশ্ন দেখি</summary><ol class="bad">${bad.map(r => `<li><p><b>${rich(q4(r).q)}</b></p><p>ঠিক উত্তর: ${rich(QUIZ.answerText(q4(r)))}</p><p class="fine">${rich(q4(r).why)}</p></li>`).join("")}</ol></details>` : ""}
    <h2>আপনার লেখা প্রম্পট</h2><p class="fine">${rich(T.q)}</p><p class="bubble me prompt">${rich(R.text || "কিছু লেখা হয়নি")}</p>
    <h2>নিজে মিলিয়ে দেখুন</h2><p>যেগুলো আপনার লেখায় আছে, সেগুলোতে টিক দিন। এতে নম্বর নেই।</p><div class="checks"></div>
    <details><summary>একটা নমুনা প্রম্পট দেখি</summary><p class="bubble me prompt">${rich(T.model)}</p><p class="fine">আপনারটা অন্য রকম হলেও সমস্যা নেই। দরকারি তথ্যগুলো আছে কি না, সেটাই দেখার।</p></details>
    <nav class="nav"></nav></article>`);
  weak.slice(0, 3).forEach(x => { const b = el(`<button type="button" class="btn ghost">আবার পড়ি: ${esc(x.l.title)}</button>`); b.onclick = () => go("lesson/" + x.l.id); root.querySelector(".again").append(b); });
  (T.checks || PROMPT_CHECKS).forEach((t, i) => {
    const c = el(`<label><input type="checkbox"${R.checks.includes(i) ? " checked" : ""}><span>${rich(t)}</span></label>`);
    c.firstElementChild.onchange = e => { R.checks = e.target.checked ? [...R.checks, i] : R.checks.filter(k => k !== i); save(); };
    root.querySelector(".checks").append(c);
  });
  const m = el(`<button type="button" class="btn ghost">সব পাঠে ফিরি</button>`), g = el(`<button type="button" class="btn">আবার টেস্ট দিই</button>`);
  m.onclick = () => go(""); g.onclick = () => go("review"); root.querySelector(".nav").append(m, g);
  show(root); paintSent();
}

/* ---------- কপি-পেস্ট বন্ধ ---------- */
const inForm = t => t.closest?.(".join");
["copy", "cut", "paste", "drop", "dragstart", "contextmenu"].forEach(ev => document.addEventListener(ev, e => {
  if (inForm(e.target)) return;
  e.preventDefault();
  if (ev === "paste" || ev === "drop") toast("পেস্ট বন্ধ। নিজের হাতে লিখুন।"); else if (ev === "copy" || ev === "cut") toast("কপি বন্ধ। নিজের ভাষায় মনে রাখার চেষ্টা করুন।");
}));

render(); send();
})();
