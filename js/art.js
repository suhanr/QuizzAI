/* ছোট ছোট আঁকা ছবি আর সবখানে লাগে এমন কয়েকটা ফাংশন */
window.ART = {
  rickshaw: `<svg viewBox="0 0 150 96" aria-hidden="true" class="rickshaw">
    <g fill="none" stroke="#1B2440" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">
      <path d="M62 70 L98 70 L120 40 M98 70 L88 44 L118 44 M124 70 L117 34 L128 30"/>
      <path d="M81 42 h13" stroke-width="6"/>
    </g>
    <path d="M14 52 C10 22 28 6 52 8 L58 14 C48 22 46 36 48 52 Z" fill="#00705F"/>
    <path d="M14 52 C10 22 28 6 52 8" fill="none" stroke="#FFC02E" stroke-width="4"/>
    <path d="M26 50 C22 30 34 14 54 11 M38 51 C35 34 42 20 56 13" fill="none" stroke="#FFC02E" stroke-width="2.5"/>
    <path d="M12 52 h50 l6 18 h-50 z" fill="#C8175C"/>
    <path d="M17 58 q4 7 8 0 q4 7 8 0 q4 7 8 0 q4 7 8 0 q4 7 8 0" fill="none" stroke="#FFC02E" stroke-width="2.5"/>
    <g class="wheel" fill="#fff" stroke="#1B2440" stroke-width="4"><circle cx="38" cy="74" r="17"/><path d="M38 57v34M21 74h34M26 62l24 24M50 62L26 86" stroke-width="1.6"/></g>
    <g class="wheel" fill="#fff" stroke="#1B2440" stroke-width="4"><circle cx="124" cy="74" r="17"/><path d="M124 57v34M107 74h34M112 62l24 24M136 62l-24 24" stroke-width="1.6"/></g>
  </svg>`,
  chacha: `<svg viewBox="0 0 80 84" aria-hidden="true" class="chacha">
    <path d="M8 84 C10 66 24 62 40 62 C56 62 70 66 72 84 Z" fill="#00705F"/>
    <path d="M27 61 h26 l3 9 c-9 6 -23 6 -32 0 z" fill="#FFC02E"/>
    <ellipse cx="40" cy="36" rx="22" ry="26" fill="#B97A4E"/>
    <path d="M17 34 C14 10 28 4 41 5 C56 5 66 13 63 34 C60 24 56 19 49 17 C38 21 24 19 17 34 Z" fill="#E9EDF0"/>
    <g fill="#fff" fill-opacity=".85" stroke="#1B2440" stroke-width="2.6"><circle cx="31" cy="36" r="7.5"/><circle cx="50" cy="36" r="7.5"/><path d="M38.500 35 q2 -2 4 0" fill="none"/></g>
    <circle cx="32" cy="37" r="2.400" fill="#1B2440"/><circle cx="49" cy="37" r="2.400" fill="#1B2440"/>
    <path d="M40 46 C34 44 25 47 23 53 C31 55 37 53 40 50 C43 53 50 55 58 53 C56 47 47 44 41 46 Z" fill="#E9EDF0"/>
  </svg>`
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
