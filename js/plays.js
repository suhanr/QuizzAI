/*
  পাঠের খেলা আর প্রশ্নের ঘর।
  PLAYS[type](data, done): একটা element ফেরত দেয়, খেলা শেষ হলে done() ডাকে।
  QUIZ.build(q, saved): প্রশ্নের element, উত্তর পড়া আর ঠিক-ভুল দেখানো।
*/
(() => {
const { rich, bn, shuffle, el } = window.UI;
const say = t => el(`<p class="say" role="status">${rich(t)}</p>`);

/* প্রতিটা কথা ঘরে রাখা। live হলে সঙ্গে সঙ্গে ঠিক-ভুল জানায় */
function sorter(cats, items, { live, onChange, order }) {
  const root = el(`<ul class="sorter"></ul>`);
  const picks = {};
  (order || shuffle(items.map((_, i) => i))).forEach(i => {
    const [text, cat, why] = items[i];
    const li = el(`<li><p>${rich(text)}</p><div class="cats" role="group" aria-label="${text.replace(/"/g, "&quot;")}"></div></li>`);
    cats.forEach((c, ci) => {
      const b = el(`<button type="button" class="chip" aria-pressed="false">${rich(c)}</button>`);
      b.onclick = () => {
        if (live && li.classList.contains("right")) return;
        li.querySelectorAll(".chip").forEach(x => x.setAttribute("aria-pressed", x === b));
        picks[i] = ci;
        if (live) {
          const ok = ci === cat;
          li.classList.toggle("right", ok); li.classList.toggle("wrong", !ok);
          li.querySelector(".say")?.remove();
          li.append(say(ok ? why : "এই ঘরে না। আরেকবার ভাবুন।"));
        }
        onChange(picks);
      };
      li.querySelector(".cats").append(b);
    });
    li.dataset.i = i;
    root.append(li);
  });
  return { root, picks };
}

/* যেটা আগে হবে, সেটাতে আগে চাপ। আবার চাপ দিলে উঠে যায় */
function orderer(items, { order, onChange }) {
  const root = el(`<ol class="orderer"></ol>`);
  const seq = [];
  const btns = {};
  const paint = () => Object.entries(btns).forEach(([i, b]) => {
    const p = seq.indexOf(+i);
    b.querySelector("span").textContent = p < 0 ? "" : bn(p + 1);
    b.setAttribute("aria-pressed", p >= 0);
  });
  (order || shuffle(items.map((_, i) => i))).forEach(i => {
    const b = el(`<button type="button" class="row"><span class="num" aria-hidden="true"></span><b>${rich(items[i])}</b></button>`);
    b.onclick = () => { const p = seq.indexOf(i); p < 0 ? seq.push(i) : seq.splice(p, 1); paint(); onChange(seq); };
    btns[i] = b;
    const li = el(`<li></li>`); li.append(b); root.append(li);
  });
  return { root, seq, paint, btns };
}

const PLAYS = window.PLAYS = {
  nextword(d, done) {
    const root = el(`<div class="play"></div>`);
    let r = 0;
    const show = () => {
      const { text, opts, say: s } = d.rounds[r];
      const [a, b] = text.split("___");
      const box = el(`<div class="round"><p class="blank">${rich(a)}<span class="gap"></span>${rich(b)}</p><div class="bars"></div></div>`);
      shuffle(opts).forEach(([w, p]) => {
        const btn = el(`<button type="button" class="gbar"><i style="--p:${p}%"></i><b>${rich(w)}</b><em>${bn(p)}%</em></button>`);
        btn.onclick = () => {
          if (box.classList.contains("open")) return;
          box.classList.add("open"); btn.classList.add("mine");
          box.querySelector(".gap").textContent = w;
          box.querySelectorAll("button").forEach(x => x.disabled = true);
          box.append(say(s));
          if (++r < d.rounds.length) {
            const n = el(`<button type="button" class="btn ghost">আরেকটা খেলি (${bn(r + 1)}/${bn(d.rounds.length)})</button>`);
            n.onclick = () => { n.remove(); box.replaceWith(show()); };
            box.append(n);
          } else { box.append(el(`<p class="fine">সংখ্যাগুলো বোঝানোর জন্য বানানো, আসল মডেলের মাপ না।</p>`)); done(); }
        };
        box.querySelector(".bars").append(btn);
      });
      return box;
    };
    root.append(show());
    return root;
  },

  salt(d, done) {
    const target = 34 + Math.floor(Math.random() * 40);
    let tries = 0, over = false;
    const root = el(`<div class="play salt">
      <label for="salt">লবণ কতটুকু?</label>
      <div class="ends"><span>কম</span><input id="salt" type="range" min="0" max="100" value="8"><span>বেশি</span></div>
      <button type="button" class="btn">চেখে দেখি</button><div class="log" role="status"></div></div>`);
    const input = root.querySelector("input"), log = root.querySelector(".log"), btn = root.querySelector(".btn");
    btn.onclick = () => {
      if (over) return;
      tries++;
      const diff = input.value - target, far = Math.abs(diff);
      if (far <= 5) {
        over = true; btn.disabled = input.disabled = true;
        log.replaceChildren(el(`<p class="taste ok">একদম ঠিক! ${bn(tries)} বার চেখে পেলেন।</p>`), say(d.say));
        done();
      } else log.replaceChildren(el(`<p class="taste">${bn(tries)} নম্বর বার: ${diff > 0 ? (far > 25 ? "মুখে দেওয়া যায় না, খুব নোনতা!" : "একটু বেশি হয়ে গেছে।") : (far > 25 ? "একদম পানসে।" : "আর একটু লাগবে।")}</p>`));
    };
    return root;
  },

  sort(d, done) {
    const root = el(`<div class="play"></div>`);
    const s = sorter(d.cats, d.items, { live: true, onChange: p => { if (d.items.every((it, i) => p[i] === it[1])) done(); } });
    root.append(s.root);
    return root;
  },

  ask(d, done) {
    const root = el(`<div class="play ask"></div>`);
    let seen = 0;
    d.asks.forEach(([q, a]) => {
      const box = el(`<div><button type="button" class="bubble me">${rich(q)}</button></div>`);
      box.firstElementChild.onclick = e => {
        e.currentTarget.disabled = true;
        box.append(el(`<p class="bubble ai" role="status">${rich(a)}</p>`));
        if (++seen === d.asks.length) { root.append(say(d.say), el(`<p class="fine">উত্তর দুটো বোঝানোর জন্য লেখা নমুনা।</p>`)); done(); }
      };
      root.append(box);
    });
    return root;
  },

  desk(d, done) {
    const room = 4; // টেবিলে কয়টা কাগজ ধরে
    let i = 0;
    const root = el(`<div class="play desk"><div class="wood" aria-live="polite"></div><div class="floor"></div><div class="ctl"></div></div>`);
    const wood = root.querySelector(".wood"), floor = root.querySelector(".floor"), ctl = root.querySelector(".ctl");
    const paper = (t, rule) => el(`<p class="paper${rule ? " rule" : ""}">${rich(t)}</p>`);
    wood.append(paper(d.rule, true));
    const send = el(`<button type="button" class="btn">আরেকটা মেসেজ পাঠাই</button>`);
    send.onclick = () => {
      wood.append(paper(d.msgs[i++]));
      if (wood.children.length > room) {
        const old = wood.firstElementChild, wasRule = old.classList.contains("rule");
        floor.append(old);
        if (wasRule) root.insertBefore(el(`<p class="say bad" role="status">নিয়মের কাগজটা পড়ে গেল। চাচা এখন লিখছেন: "মেসার্স করিম ট্রেডার্সের বিক্রি বেড়েছে..."</p>`), ctl);
      }
      if (i === d.msgs.length) {
        const again = el(`<button type="button" class="btn">নিয়মটা আবার বলে দিই</button>`);
        again.onclick = () => {
          floor.append(wood.firstElementChild); wood.append(paper(d.rule, true)); again.remove();
          root.querySelector(".say.bad")?.remove();
          ctl.append(el(`<p class="say good" role="status">নিয়ম আবার টেবিলে। চাচা নামটা কেটে দিলেন।</p>`), say(d.say)); done();
        };
        send.replaceWith(again); again.focus();
      }
    };
    ctl.append(send);
    return root;
  },

  spot(d, done) {
    const root = el(`<div class="play"><p class="spot"></p><div role="status"></div></div>`);
    const out = root.lastElementChild, need = d.parts.filter(p => p[1]).length;
    let got = 0;
    const count = el(`<p class="fine">পেয়েছেন ${bn(0)}/${bn(need)}</p>`);
    d.parts.forEach(([t, hot, why]) => {
      const b = el(`<button type="button">${rich(t)}</button>`);
      b.onclick = () => {
        if (!b.className) { b.className = hot ? "hot" : "cold"; if (hot) got++; }
        count.textContent = `পেয়েছেন ${bn(got)}/${bn(need)}`;
        out.replaceChildren(say(why));
        if (got === need) { out.append(say(d.say)); done(); }
      };
      root.firstElementChild.append(b, " ");
    });
    root.append(count);
    return root;
  },

  brief(d, done) {
    const root = el(`<div class="play brief"><div class="chips"></div><p class="lab">আপনার প্রম্পট</p><p class="bubble me prompt"></p><p class="lab">AI যা লিখল</p><p class="bubble ai" aria-live="polite"></p></div>`);
    const on = new Set(), [me, ai] = [root.querySelector(".me"), root.querySelector(".ai")];
    const paint = () => {
      me.innerHTML = rich(d.ask) + d.lines.map((l, i) => on.has(i) ? ` <mark>${rich(l.add)}</mark>` : "").join("");
      ai.innerHTML = d.lines.map((l, i) => on.has(i) ? `<mark>${rich(l.on)}</mark>` : rich(l.off)).join(" ");
    };
    d.lines.forEach((l, i) => {
      const b = el(`<button type="button" class="chip" aria-pressed="false">${rich(l.chip)}</button>`);
      b.onclick = () => {
        on.has(i) ? on.delete(i) : on.add(i);
        b.setAttribute("aria-pressed", on.has(i)); paint();
        if (on.size === d.lines.length && !root.querySelector(".say")) { root.append(say(d.say)); done(); }
      };
      root.querySelector(".chips").append(b);
    });
    paint();
    return root;
  },

  // এক চাপের প্রশ্ন। ভুল বাছলে কারণ দেখায়, ঠিকটা না পাওয়া পর্যন্ত খোলা থাকে। opts = [লেখা, ঠিক কি না, কেন]
  tap(d, done) {
    const root = el(`<div class="play tap"><p class="tq">${rich(d.q)}</p></div>`), out = el(`<div role="status"></div>`);
    shuffle(d.opts).forEach(([t, ok, why]) => {
      const b = el(`<button type="button" class="row"><b>${rich(t)}</b></button>`);
      b.onclick = () => {
        b.classList.add(ok ? "right" : "wrong"); b.disabled = true; out.replaceChildren(say(why));
        if (ok) { root.querySelectorAll(".row").forEach(x => x.disabled = true); done(); }
      };
      root.append(b);
    });
    root.append(out);
    return root;
  },

  // Claude আর ChatGPT-র আঁকা স্ক্রিনে সত্যিকারের পথ ধরে চাপা (screens.js)
  screen(d, done) {
    let st = { ...d.start }, i = 0, miss = 0;
    const app = () => st.view[0] === "c" ? "Claude" : "ChatGPT";
    const root = el(`<div class="play shot"><div class="do" tabindex="-1"></div><div class="stage"></div><div role="status"></div>
      <button type="button" class="link">কোথায় চাপব, দেখিয়ে দিন</button>
      <p class="fine">আসল অ্যাপের মতো করে আঁকা, স্ক্রিনশট না। ${rich(d.date || "ডিসেম্বর ২০২৬")}-এর <a href="${d.link}" target="_blank" rel="noopener">অফিশিয়াল হেল্প পাতা</a> দেখে বানানো। আপনার ফোনে বা প্ল্যানে মেনু একটু আলাদা হতে পারে।</p></div>`);
    const [ask, stage, out, help] = root.children;
    const point = () => { const b = stage.querySelector(`[data-hit="${d.steps[i].hit}"]`); b.classList.add("here"); b.scrollIntoView({ block: "nearest" }); };
    const paint = () => {
      stage.innerHTML = window.SCREENS[st.view](st);
      const s = d.steps[i];
      ask.innerHTML = s ? `<b>${app()}, ${bn(i + 1)}/${bn(d.steps.length)}</b><p>${rich(s.ask)}</p>` : `<b>${app()}</b><p>পুরো পথটা হয়ে গেছে।</p>`;
      if (!s || s.btn) stage.querySelectorAll("button").forEach(b => b.disabled = true);
      if (s?.btn) { const b = el(`<button type="button" class="btn">${rich(s.btn)}</button>`); b.onclick = next; ask.append(b); }
      help.hidden = !!s?.btn;
    };
    const next = () => {
      const s = d.steps[i];
      st = { ...st, ...s.set }; i++; miss = 0; paint(); out.replaceChildren(...(s.say ? [say(s.say)] : []));
      if (i === d.steps.length) { help.remove(); out.append(say(d.say)); done(); }
      ask.focus({ preventScroll: true });
    };
    stage.onclick = e => {
      const b = e.target.closest("[data-hit]"), s = d.steps[i]; if (!b || !s || s.btn) return;
      if (b.dataset.hit === s.hit) return next();
      out.replaceChildren(say("এটা না। " + (s.hint || "আরেকবার দেখুন।"))); if (++miss > 1) point(); else out.scrollIntoView({ block: "nearest" });
    };
    help.onclick = point;
    paint();
    return root;
  },

  // একটা একটা অংশ বেছে নিজের জন্য কাজের একটা লেখা বানানো। opts = [বোতাম, লেখা, আপত্তি থাকলে কেন]
  build(d, done) {
    const root = el(`<div class="play build"></div>`), out = el(`<div role="status"></div>`), text = el(`<p class="bubble me prompt" aria-live="polite"></p>`), picks = [];
    const paint = () => { text.textContent = picks.some(Boolean) ? (d.head || "") + picks.filter(Boolean).join("\n") : "ওপর থেকে বাছুন, লেখাটা এখানে তৈরি হবে।"; };
    d.slots.forEach(({ name, opts }, n) => {
      const g = el(`<div class="slot"><p class="lab">${rich(name)}</p><div class="chips"></div></div>`);
      opts.forEach(([chip, t, no]) => {
        const b = el(`<button type="button" class="chip" aria-pressed="false">${rich(chip)}</button>`);
        b.onclick = () => {
          if (no) { out.replaceChildren(say(no)); return; }
          out.replaceChildren(); picks[n] = t;
          g.querySelectorAll(".chip").forEach(x => x.setAttribute("aria-pressed", x === b)); paint();
          if (picks.filter(Boolean).length === d.slots.length && !root.querySelector(".copy")) {
            const c = el(`<button type="button" class="btn ghost copy">লেখাটা কপি করি</button>`);
            c.onclick = () => navigator.clipboard.writeText(text.textContent).then(() => window.UI.toast("কপি হয়েছে। এবার নিজের অ্যাপে বসান।"), () => window.UI.toast("কপি হলো না। দেখে দেখে লিখে নিন।"));
            root.append(say(d.say), c); done();
          }
        };
        g.lastElementChild.append(b);
      });
      root.append(g);
    });
    root.append(out, el(`<p class="lab">${rich(d.label)}</p>`), text); paint();
    return root;
  },

  order(d, done) {
    const root = el(`<div class="play"></div>`), out = el(`<div role="status"></div>`);
    const o = orderer(d.items, { onChange: seq => {
      out.replaceChildren();
      if (seq.length < d.items.length) return;
      if (seq.every((v, i) => v === i)) { Object.values(o.btns).forEach(b => b.disabled = true); out.append(say(d.say)); done(); }
      else { out.append(say("ক্রমটা ঠিক হয়নি। আবার চাপ দিয়ে সাজান।")); seq.length = 0; o.paint(); }
    } });
    root.append(o.root, out);
    return root;
  }
};

/* ---------- প্রশ্ন ---------- */
window.QUIZ = {
  // কোন ক্রমে দেখাবে, সেটা একবার ঠিক করে রাখা, যাতে রিফ্রেশে না বদলায়
  layout(q) {
    const n = q.type === "multi" ? q.yes.length + q.no.length : (q.opts || q.items).length;
    let o = shuffle([...Array(n).keys()]);
    if (q.type === "order") while (o.every((v, i) => v === i)) o = shuffle(o);
    return o;
  },
  isRight(q, a) {
    if (a == null) return false;
    if (q.type === "mcq") return a === 0;
    if (q.type === "multi") return a.length === q.yes.length && a.every(i => i < q.yes.length);
    if (q.type === "sort") return q.items.every((it, i) => a[i] === it[1]);
    return a.length === q.items.length && a.every((v, i) => v === i);
  },
  build(q, order, onReady) {
    let get, reveal;
    const root = el(`<fieldset class="q"><legend tabindex="-1">${rich(q.q)}</legend></fieldset>`);
    if (q.type === "mcq" || q.type === "multi") {
      const many = q.type === "multi", texts = many ? [...q.yes, ...q.no] : q.opts, picked = new Set(), rows = {};
      if (many) root.append(el(`<p class="fine">একের বেশি উত্তর হতে পারে</p>`));
      order.forEach(i => {
        const b = el(`<button type="button" class="row${many ? " many" : ""}" aria-pressed="false"><span class="num" aria-hidden="true"></span><b>${rich(texts[i])}</b></button>`);
        b.onclick = () => {
          if (many) picked.has(i) ? picked.delete(i) : picked.add(i); else { picked.clear(); picked.add(i); }
          Object.entries(rows).forEach(([k, r]) => r.setAttribute("aria-pressed", picked.has(+k)));
          onReady(picked.size > 0);
        };
        rows[i] = b; root.append(b);
      });
      const ok = i => many ? i < q.yes.length : i === 0;
      get = () => many ? [...picked].sort((a, b) => a - b) : [...picked][0];
      reveal = () => Object.entries(rows).forEach(([k, r]) => { r.disabled = true; if (ok(+k)) r.classList.add("right"); else if (picked.has(+k)) r.classList.add("wrong"); });
    } else if (q.type === "sort") {
      const s = sorter(q.cats, q.items, { order, onChange: p => onReady(Object.keys(p).length === q.items.length) });
      root.append(s.root);
      get = () => q.items.map((_, i) => s.picks[i]);
      reveal = () => s.root.querySelectorAll("li").forEach(li => {
        const i = li.dataset.i, good = q.items[i][1], ok = s.picks[i] === good;
        li.classList.add(ok ? "right" : "wrong");
        li.querySelectorAll(".chip").forEach((c, ci) => { c.disabled = true; if (ci === good) c.classList.add("good"); });
      });
    } else {
      root.append(el(`<p class="fine">ভুল হলে আবার চাপ দিন, নম্বর উঠে যাবে</p>`));
      const o = orderer(q.items, { order, onChange: s => onReady(s.length === q.items.length) });
      root.append(o.root);
      get = () => o.seq.slice();
      reveal = () => Object.entries(o.btns).forEach(([i, b]) => {
        const ok = o.seq[i] === +i;
        b.disabled = true; b.classList.add(ok ? "right" : "wrong");
        if (!ok) b.append(el(`<em>হবে ${bn(+i + 1)}</em>`));
      });
    }
    return { root, get, reveal };
  },
  answerText(q) {
    if (q.type === "mcq") return q.opts[0];
    if (q.type === "multi") return q.yes.map(t => `"${t}"`).join(" আর ");
    if (q.type === "sort") return q.items.map(([t, c]) => `${t}: ${q.cats[c]}`).join("; ");
    return q.items.map((t, i) => `${bn(i + 1)}. ${t}`).join(" ");
  }
};
})();
