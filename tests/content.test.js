// চালান: node --test tests/content.test.js
// প্রশ্ন বা পাঠ বদলানোর পর ভুল ধরার জন্য।
const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");
const root = path.join(__dirname, "..");
global.window = {};
for (const f of ["config", "lessons", "questions", "screens"]) require(path.join(root, "js", f + ".js"));
const { CONFIG, LEVELS, LESSONS, SOURCES, SCREENS, QUESTIONS, PROMPT_TASKS } = window;
const all = LESSONS.flatMap(l => ["practice", "exam"].flatMap(k => QUESTIONS[l.id][k].map(q => ({ ...q, at: `${l.id}/${k}: ${q.q}` }))));

test("প্রতিটা পাঠে কুইজ আর যথেষ্ট ফাইনাল প্রশ্ন আছে", () => {
  assert.deepEqual(Object.keys(QUESTIONS), LESSONS.map(l => l.id));
  for (const l of LESSONS) {
    assert.ok(QUESTIONS[l.id].practice.length >= 3, l.id);
    assert.ok(QUESTIONS[l.id].exam.length >= CONFIG.questionsPerLesson, l.id);
    assert.ok(l.keep && l.points.length && l.guess.opts[l.guess.a], l.id);
  }
  assert.ok(PROMPT_TASKS.length);
});

test("প্রশ্নের গঠন ঠিক আছে", () => {
  for (const q of all) {
    assert.ok(q.q && q.why, q.at);
    if (q.type === "mcq") { assert.ok(q.opts.length >= 3, q.at); assert.equal(new Set(q.opts).size, q.opts.length, q.at); }
    else if (q.type === "multi") assert.ok(q.yes.length && q.no.length, q.at);
    else if (q.type === "sort") for (const [t, c] of q.items) assert.ok(t && q.cats[c], q.at);
    else if (q.type === "order") assert.ok(q.items.length >= 3, q.at);
    else assert.fail("অচেনা type: " + q.at);
  }
});

test("সবচেয়ে লম্বা অপশনটাই ঠিক উত্তর, এমন যেন ধরা না যায়", () => {
  const mcq = all.filter(q => q.type === "mcq");
  const longest = mcq.filter(q => q.opts.slice(1).every(o => o.length < q.opts[0].length));
  assert.ok(longest.length / mcq.length <= 0.45, `${longest.length}/${mcq.length}\n` + longest.map(q => q.at).join("\n"));
  for (const q of longest) {
    const next = Math.max(...q.opts.slice(1).map(o => o.length));
    assert.ok(q.opts[0].length <= Math.max(next * 1.35, 15), "ঠিক উত্তর বেশি লম্বা: " + q.at);
  }
});

test("লেখায় em dash বা en dash নেই", () => {
  for (const f of ["index.html", "README.md", "js/lessons.js", "js/questions.js", "js/plays.js", "js/screens.js", "js/app.js", "email/Code.gs"]) {
    assert.ok(!/[—–]/.test(fs.readFileSync(path.join(root, f), "utf8")), f);
  }
});

test("প্রতিটা পাতায় কিছু করার আছে, ধাপ আর উৎস ঠিক আছে", () => {
  assert.deepEqual(LESSONS.map(l => l.level), LESSONS.map(l => l.level).sort());
  for (const l of LESSONS) {
    assert.ok(LEVELS[l.level] && l.src.length, l.id);
    for (const k of l.src) assert.ok(SOURCES[k]?.[1].startsWith("https://"), l.id + ": " + k);
    for (const c of l.cards) {
      assert.ok(c.play, l.id + ": " + c.h);
      if (c.play.type === "tap") assert.equal(c.play.opts.filter(o => o[1]).length, 1, c.h);
      if (c.play.type === "build") for (const s of c.play.slots) assert.ok(s.opts.some(o => !o[2]), c.h);
    }
  }
});

test("আঁকা স্ক্রিনে প্রতিটা ধাপের বোতাম সত্যিই আছে", () => {
  for (const l of LESSONS) for (const { h, play } of l.cards) {
    if (play.type !== "screen") continue;
    let st = { ...play.start };
    play.steps.forEach((s, i) => {
      if (s.btn) { st = { ...st, ...s.set }; return; }
      const n = SCREENS[st.view](st).split(`data-hit="${s.hit}"`).length - 1;
      assert.equal(n, 1, `${l.id}, ${h}, ধাপ ${i + 1}: ${s.hit}`);
      st = { ...st, ...s.set };
    });
    assert.ok(SCREENS[st.view](st));
  }
});
