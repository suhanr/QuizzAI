/* দুইটা রেখায় আঁকা ছবি আর সবখানে লাগে এমন কয়েকটা ফাংশন।
   ছবি মাত্র দুইটা: রিকশা দেখায় কতদূর এলেন, চাচা বলেন ভুলটা কোথায় হয়। শুধু সাজানোর ছবি রাখা হয়নি। */
window.ART = {
  rickshaw: `<svg viewBox="0 0 160 100" aria-hidden="true" class="rickshaw" fill="none" stroke="#14203A" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round">
    <path d="M14 50C9 24 30 7 62 9l6 9C54 23 48 34 50 50Z" fill="#FFD95A"/><path d="M26 49C23 30 36 14 58 10"/>
    <path d="M11 50h55l5 15H16Z" fill="#0D6ADC"/>
    <path d="M71 65l24 9 24-29H88l7 29M82 41h13M130 76l-13-42-11-3"/>
    <circle cx="42" cy="76" r="20" fill="#fff"/><circle cx="130" cy="76" r="20" fill="#fff"/>
    <path d="M42 56v40M22 76h40M28 62l28 28M56 62L28 90M130 56v40M110 76h40M116 62l28 28M144 62l-28 28" stroke-width="1.3"/>
  </svg>`,
  chacha: `<svg viewBox="0 0 84 92" aria-hidden="true" class="chacha" stroke="#14203A" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
    <path d="M6 90c1-18 15-25 36-25s35 7 36 25Z" fill="#0D6ADC"/>
    <path d="M26 62h32l5 9c-11 8-31 8-42 0Z" fill="#FFD95A"/>
    <path d="M20 33c0 20 8 33 22 33s22-13 22-33S56 8 42 8 20 13 20 33Z" fill="#E9B891"/>
    <path d="M19 36C12 14 26 4 42 4s30 10 23 32c-2-9-6-15-12-17-8 4-20 4-24 0-5 3-8 8-10 17Z" fill="#fff"/>
    <circle cx="33" cy="37" r="7.500" fill="#fff"/><circle cx="51" cy="37" r="7.500" fill="#fff"/><path d="M40.500 36q1.500-1.500 3 0" fill="none"/>
    <circle cx="34" cy="38" r="1.500" fill="#14203A"/><circle cx="50" cy="38" r="1.500" fill="#14203A"/>
    <path d="M42 48c-6-2-15 0-17 6 7 3 13 1 17-3 4 4 10 6 17 3-2-6-11-8-17-6Z" fill="#fff"/>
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
