/*
  টেস্টের রেজাল্ট আপনার ইমেইলে পাঠায়।
  যে Google অ্যাকাউন্ট দিয়ে এটা চালু করবেন, রেজাল্ট সেই অ্যাকাউন্টের ইমেইলেই যাবে।
  তাই কোডের কোথাও ইমেইল লিখতে হয় না।
*/
function doPost(e) {
  try {
    var d = JSON.parse(e.postData.contents);
    if (!d.name || !d.score) return reply({ ok: false, error: "missing" });

    // একই রেজাল্ট ভুলে দুইবার এলে দ্বিতীয়বার ইমেইল যাবে না
    var cache = CacheService.getScriptCache(), key = "r-" + cut(d.id, 40);
    if (cache.get(key)) return reply({ ok: true });

    MailApp.sendEmail({
      to: Session.getEffectiveUser().getEmail(),
      subject: "AI টেস্ট: " + cut(d.name, 60).replace(/\s+/g, " ") + ", " + cut(d.score, 30),
      body: makeBody(d)
    });
    cache.put(key, "1", 21600);
    return reply({ ok: true });
  } catch (err) {
    return reply({ ok: false, error: String(err) });
  }
}

function makeBody(d) {
  var out = [
    "নাম: " + cut(d.name, 60),
    "মোবাইল/ইমেইল: " + (cut(d.contact, 80) || "দেয়নি"),
    "ব্যাচ: " + (cut(d.group, 80) || "দেয়নি"),
    "কবে: " + cut(d.time, 60) + " (" + cut(d.attempt, 5) + " নম্বর বার)",
    "",
    "ফাইনাল: " + cut(d.score, 30) + ", " + (d.passed ? "পাশ" : "পাশ হয়নি"),
    "সময় লেগেছে: " + cut(d.examTime, 30),
    "টেস্টের মাঝে পাতা ছেড়েছে: " + cut(d.left, 6) + " বার",
    "নিশ্চিত হয়ে ভুল করেছে: " + cut(d.sureWrong, 6) + "টা",
    "",
    "পাঠ ধরে নম্বর"
  ];
  list(d.lessons).forEach(function (l) {
    out.push("- " + cut(l.title, 80) + ": ফাইনালে " + cut(l.exam, 10) + ", কুইজে প্রথমবার ঠিক " + cut(l.quiz, 10) + ", পড়েছে " + cut(l.read, 30));
  });
  out.push("", "যেগুলো ভুল হয়েছে");
  var wrong = list(d.wrong);
  if (!wrong.length) out.push("একটাও না");
  wrong.forEach(function (w) { out.push("- " + cut(w.q, 300) + " (" + cut(w.note, 40) + ")"); });
  out.push("", "প্রম্পট লেখার কাজ", cut(d.task, 500), "", "সে যা লিখেছে:", cut(d.prompt, 3000));
  return out.join("\n");
}

function list(a) { return Array.isArray(a) ? a.slice(0, 40) : []; }
function cut(v, n) { return String(v == null ? "" : v).slice(0, n); }
function reply(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

/* প্রথমে এটা একবার চালান (Run)। অনুমতি চাইবে, দিলে একটা নমুনা ইমেইল আসবে। */
function testEmail() {
  var r = doPost({ postData: { contents: JSON.stringify({ id: "test-" + Date.now(), name: "নমুনা নাম", score: "২০/২৪ (৮৩%)", passed: true, prompt: "এটা একটা নমুনা।" }) } });
  Logger.log(r.getContent());
}
