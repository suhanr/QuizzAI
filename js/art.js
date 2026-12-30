/* 3D ছবি আর সবখানে লাগে এমন কয়েকটা ফাংশন। ছবিগুলো art/render.js দিয়ে বানানো। */
window.ART = {
  // ছবিগুলো শুধু সাজানোর জন্য, তাই alt খালি
  obj: (name, cls = "") => `<img class="obj ${cls}" src="img/${name}.webp" width="480" height="480" alt="" draggable="false">`,
  hero: `<img class="obj" src="img/hero.webp" width="1280" height="1000" alt="" draggable="false" fetchpriority="high">`,
  rickshaw: `<img class="rickshaw" src="img/rickshaw.webp" width="560" height="440" alt="" draggable="false">`,
  chacha: `<img class="chacha" src="img/chacha.webp" width="560" height="600" alt="" draggable="false">`
};

window.UI = (() => {
  const esc = s => String(s).replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";");
  // লেখা নিরাপদ করে, শুধু **মোটা** অংশটা রাখে
  const rich = s => esc(s).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
  const bn = n => String(n).replace(/\d/g, d => "০১২৩৪৫৬৭৮৯"[d]);
  const clock = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return bn(Math.floor(s / 60)) + ":" + bn(String(s % 60).padStart(2, "0")); };
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  // "AI-এর" যেন হাইফেনে ভেঙে দুই লাইনে না যায়, তাই অদৃশ্য জোড়া চিহ্ন বসে
  const el = (html) => { const t = document.createElement("template"); t.innerHTML = html.trim().replace(/-(?=[\u0980-\u09FF])/g, "-\u2060"); return t.content.firstElementChild; };
  let tt;
  const toast = msg => { const t = document.getElementById("toast"); t.textContent = msg; t.classList.add("on"); clearTimeout(tt); tt = setTimeout(() => t.classList.remove("on"), 3200); };
  return { esc, rich, bn, clock, shuffle, el, toast };
})();
