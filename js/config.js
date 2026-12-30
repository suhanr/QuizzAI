/* এই ফাইলে আপনার সেটিং। বদলালে কমা আর উদ্ধৃতি চিহ্ন ঠিক রাখবেন। */
window.CONFIG = {
  // Google Apps Script-এর লিংক। বসালে প্রতিটা রেজাল্ট আপনার ইমেইলে যাবে।
  // কীভাবে লিংক পাবেন: README.md দেখুন। ফাঁকা থাকলে শুধু WhatsApp/কপি বাটন কাজ করবে।
  submitUrl: "https://script.google.com/macros/s/AKfycbwhUq-z-A7EsZsU1EnDlKQowAgbCMljGhSodSH8MfWEx_CBw-neH0D1ntEt7aivYSNnLw/exec",

  examMinutes: 35,        // ফাইনাল টেস্টের সময় (মিনিট)
  promptMinutes: 10,      // নিজে প্রম্পট লেখার সময় (মিনিট)
  questionsPerLesson: 2,  // ফাইনালে প্রতি পাঠ থেকে কয়টা প্রশ্ন (১৬ x ২ = ৩২)
  passPercent: 70,        // কত শতাংশ পেলে পাশ

  // পড়ার গতি, মিনিটে কত শব্দ। এর চেয়ে দ্রুত পড়ে কুইজে যাওয়া যাবে না।
  fastestReading: 280
};
