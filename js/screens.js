/*
  Claude আর ChatGPT-র স্ক্রিন, হাতে চাপ দিয়ে শেখার জন্য আঁকা।
  বোতামের নাম আর জায়গা অফিশিয়াল হেল্প পাতার ছবি আর লেখা দেখে বসানো (ডিসেম্বর ২০২৬)।
  কোম্পানি মেনু বদলালে এখানেই বদলাবেন।

  SCREENS[view](st): স্ক্রিনের HTML। data-hit="..." মানে এখানে চাপ দেওয়া যায়।
  পাঠের steps: { ask, hit, say, set }। ঠিক জায়গায় চাপ পড়লে set-এর মানগুলো st-তে বসে, স্ক্রিন নতুন করে আঁকা হয়।
*/
(() => {
const svg = d => `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const I = {
  plus: svg(`<path d="M12 5v14M5 12h14"/>`), up: svg(`<path d="M12 19V5M6 11l6-6 6 6"/>`), down: svg(`<path d="m6 9 6 6 6-6"/>`), right: svg(`<path d="m9 6 6 6-6 6"/>`), x: svg(`<path d="M6 6l12 12M18 6 6 18"/>`),
  pen: svg(`<path d="M12 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-6M10 14l1-4 8-8 3 3-8 8z"/>`),
  box: svg(`<path d="M4 10h16l-1.5 9a1 1 0 0 1-1 1h-11a1 1 0 0 1-1-1zM6 7h12M8 4h8"/>`), folder: svg(`<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>`),
  grid: svg(`<circle cx="7" cy="7" r="3"/><circle cx="17" cy="7" r="3"/><circle cx="7" cy="17" r="3"/><circle cx="17" cy="17" r="3"/>`), at: svg(`<circle cx="12" cy="12" r="3.5"/><path d="M15.5 12v1.5a2.5 2.5 0 0 0 5 0V12a8.5 8.5 0 1 0-4 7.2"/>`),
  img: svg(`<rect x="4" y="4" width="16" height="16" rx="3"/><path d="m5 17 5-5 4 4 2-2 4 4"/>`), lib: svg(`<path d="M5 4v16M10 4v16M15 5l4 14"/>`), clock: svg(`<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 9h16M9 14l2 2 4-4"/>`),
  plug: svg(`<path d="M9 3v5M15 3v5M6 8h12v3a6 6 0 0 1-12 0zM12 17v4"/>`), clip: svg(`<path d="m20 11-8 8a5 5 0 0 1-7-7l8-8a3.3 3.3 0 0 1 5 5l-8 8a1.6 1.6 0 0 1-2.5-2.5L15 7"/>`), scroll: svg(`<path d="M7 4h11v13a3 3 0 0 1-3 3H6a2 2 0 0 1-2-2v-1h9v1M10 8h5M10 12h5"/>`),
  conn: svg(`<rect x="4" y="12" width="8" height="8" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><path d="M4 12V8a2 2 0 0 1 2-2h3M12 20h3a2 2 0 0 0 2-2v-3"/>`), globe: svg(`<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c5 5 5 12 0 17M12 3.5c-5 5-5 12 0 17"/>`),
  tele: svg(`<path d="m4 14 12-7 3 5-12 6zM10 16l-3 5M12 15l3 6"/>`), book: svg(`<path d="M12 6c-2-2-5-2-8-1.5V18c3-.5 6-.5 8 1.5 2-2 5-2 8-1.5V4.5C17 4 14 4 12 6zM12 6v13"/>`), brain: svg(`<path d="M12 5a3 3 0 0 0-5.5 1.5A3.5 3.5 0 0 0 5 13a3.5 3.5 0 0 0 4 5.5 3 3 0 0 0 3-1.5zM12 5a3 3 0 0 1 5.5 1.5A3.5 3.5 0 0 1 19 13a3.5 3.5 0 0 1-4 5.5 3 3 0 0 1-3-1.5"/>`),
  ghost: svg(`<path d="M5 20v-9a7 7 0 0 1 14 0v9l-3-2-2 2-2-2-2 2-2-2zM9.5 11v1M14.5 11v1"/>`), temp: svg(`<path d="M4.5 15A8 8 0 1 1 8 19l-4 1zM8.5 9.5h7M8 13h3M13 13h3" stroke-dasharray="3 2.2"/>`),
  gear: svg(`<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.600 5.600l2.2 2.2M16.200 16.200l2.2 2.2M18.400 5.600l-2.2 2.2M7.800 16.200l-2.2 2.2"/>`), dots: svg(`<path d="M6 12h.01M12 12h.01M18 12h.01" stroke-width="3"/>`), mic: svg(`<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 18v3"/>`), think: svg(`<circle cx="12" cy="12" r="8.5"/><path d="M12 7v10M8.5 9.5v5M15.5 9.5v5"/>`), check: svg(`<path d="m5 12 5 5 9-10"/>`), cal: svg(`<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M8 3v4M16 3v4"/>`)
};
// চাপা যায় এমন জিনিস
const hit = (id, html, cls = "") => `<button type="button" data-hit="${id}" class="${cls}">${html}</button>`;
const item = (id, icon, text, more = "", cls = "") => hit(id, `${I[icon] || ""}<span>${text}</span>${more}`, "mi " + cls);
const tog = (id, on, title, text, tag = "") => `<div class="set"><div><b>${title}</b>${tag ? `<em>${tag}</em>` : ""}<p>${text}</p></div>${hit(id, `<i></i><span class="sr">${title}</span>`, "tog" + (on ? " on" : ""))}</div>`;
const row = (title, text, btn) => `<div class="set"><div><b>${title}</b>${text ? `<p>${text}</p>` : ""}</div>${btn}</div>`;
const field = (id, val, ph, cls = "") => hit(id, val ? `<span class="typed">${val}</span>` : `<span class="ph">${ph}</span>`, "fld " + cls);
const win = (app, side, main, cls = "") => `<div class="mock ${app} ${cls}" lang="en"><div class="side">${side}</div><div class="main">${main}</div></div>`;

/* ---------- Claude ---------- */
const cSide = (st, on) => `<b class="brand serif">Claude</b>${item("c-new", "plus", "New chat")}${item("c-projects", "box", "Projects", "", on === "projects" ? "on" : "")}${item("c-artifacts", "grid", "Artifacts")}${item("c-plugins", "plug", "Plugins", "", on === "plugins" ? "on" : "")}
  <small>Recents</small><span class="rec">Eid sale post</span><span class="rec">Rent letter</span>
  ${st.user ? `<div class="pop user">${item("c-settings", "gear", "Settings")}${item("c-lang", "globe", "Language", I.right)}${item("c-logout", "right", "Log out")}</div>` : ""}
  ${hit("c-user", `<i class="ava">SA</i><span>Salma<small>Free plan</small></span>`, "me")}`;
const cBox = st => `
  ${st.plus ? `<div class="pop">${item("c-files", "clip", "Add files or photos")}${item("c-skills", "scroll", "Skills", I.right)}${item("c-conn", "conn", "Connectors", I.right)}${item("c-research", "tele", "Research")}${item("c-web", "globe", "Web search", I.check)}${item("c-mem", "brain", "Memory", I.check)}</div>` : ""}
  ${st.conn ? `<div class="pop conn"><b class="h">Connectors</b>${[["gmail", "Gmail"], ["cal", "Google Calendar"], ["drive", "Google Drive"]].map(([k, t]) => row(t, "", st.linked === k ? `<span class="okk">${I.check} Connected</span>` : hit("c-connect-" + k, "Connect", "b"))).join("")}</div>` : ""}
  <div class="cbox"><span class="ph">${st.incog ? "Incognito chat" : "Type / for commands"}</span><div class="tools">${hit("c-plus", I.plus + `<span class="sr">Add</span>`, "ic")}${hit("c-model", `${st.model || "Sonnet"} <small>${st.effort || "High"}</small>${I.down}`, "model")}${hit("c-send", I.up + `<span class="sr">Send</span>`, "send")}</div></div>
  ${st.menu ? `<div class="pop model-m">${["Opus", "Sonnet", "Haiku"].map(m => hit("c-m-" + m, `<span>${m}<small>${{ Opus: "For the hardest work", Sonnet: "For everyday tasks", Haiku: "For quick answers" }[m]}</small></span>${(st.model || "Sonnet") === m ? I.check : ""}`, "mi")).join("")}<hr>${hit("c-effort", `<span>Effort</span><small>${st.effort || "High"}</small>${I.right}`, "mi")}</div>` : ""}
  ${st.eff ? `<div class="pop model-m">${["Low", "Medium", "High", "Max"].map(m => hit("c-e-" + m, `<span>${m}${m === "High" ? " <small>Default</small>" : ""}</span>${(st.effort || "High") === m ? I.check : ""}`, "mi")).join("")}</div>` : ""}`;
const cSet = (st, tab, body) => `<div class="mock claude" lang="en"><div class="side"><b class="h">Settings</b>${["Account", "Usage", "Your Claude", "Capabilities", "Privacy"].map(t => hit("c-t-" + t.replace(" ", ""), `<span>${t}</span>`, "mi" + (t === tab ? " on" : ""))).join("")}</div><div class="main"><b class="h">${tab}</b>${body}</div></div>`;

/* ---------- ChatGPT ---------- */
const gSide = (st, on) => `<b class="brand">ChatGPT</b>${item("g-new", "pen", "New chat")}${item("g-sched", "clock", "Scheduled", "", on === "sched" ? "on" : "")}${item("g-lib", "lib", "Library")}${item("g-plugins", "at", "Plugins", "", on === "plugins" ? "on" : "")}
  <div class="ph2"><small>Projects</small>${hit("g-projplus", I.plus + `<span class="sr">New project</span>`, "ic")}</div>${(st.gproj ? [st.gproj] : []).concat("Weekend trips").map(p => `<span class="rec">${I.folder}${p}</span>`).join("")}
  ${st.user ? `<div class="pop user">${item("g-settings", "gear", "Settings")}${item("g-help", "globe", "Help")}${item("g-logout", "right", "Log out")}</div>` : ""}
  ${hit("g-user", `<i class="ava">SA</i><span>Salma<small>Free</small></span>`, "me")}`;
const gBox = (st, ph) => `
  <div class="gbox">${hit("g-plus", I.plus + `<span class="sr">Add</span>`, "ic")}${st.tool ? `<span class="tool">${I[st.tool === "Study" ? "book" : "tele"]}${st.tool}</span>` : `<span class="ph">${ph}</span>`}${hit("g-send", I.up + `<span class="sr">Send</span>`, "send")}</div>
  ${st.plus ? `<div class="pop">${item("g-files", "clip", "Add photos & files")}${item("g-deep", "tele", "Deep research")}${item("g-study", "book", "Study")}${item("g-web", "globe", "Web search")}</div>` : ""}`;
const gSet = (st, tab, body) => `<div class="mock gpt" lang="en"><div class="side"><b class="h">Settings</b>${["General", "Notifications", "Personalization", "Plugins", "Data controls", "Security and login"].map(t => hit("g-t-" + t.split(" ")[0], `<span>${t}</span>`, "mi" + (t === tab ? " on" : ""))).join("")}</div><div class="main"><b class="h">${tab}</b>${body}</div></div>`;
const drop = (id, v) => hit(id, `${v}${I.down}`, "b");

window.SCREENS = {
  "c.home": st => win("claude", cSide(st), `<div class="topr">${hit("c-ghost", I.ghost + `<span class="sr">Use incognito</span>`, "ic")}</div><p class="hello serif">${st.incog ? "Incognito chat" : "Good morning, Salma"}</p>${st.incog ? `<p class="mid">This chat won't be saved to history or memory.</p>` : ""}${cBox(st)}`, st.incog ? "incog" : ""),
  "c.settings": st => cSet(st, st.tab || "Account", {
    "Your Claude": `<b class="f">Instructions</b><p>Claude will keep these in mind across all your chats.</p>${field("c-instr", st.instr, "e.g. keep explanations brief", "area")}${hit("c-save", "Save", "b dark")}
      ${tog("c-gen", !st.paused, "Generate memory from chats", "Allow Claude to remember relevant context from your chats.")}
      ${st.ask ? `<div class="pop">${hit("c-pause", `<span>Pause memory<small>Keep what's saved, stop using it</small></span>`, "mi")}${hit("c-reset", `<span class="red">Reset memory<small>Permanently delete all memories</small></span>`, "mi")}</div>` : ""}
      ${tog("c-search", false, "Search and reference chats", "Allow Claude to search for relevant details in past chats.", "Paid")}`,
    "Capabilities": tog("c-code", !!st.code, "Create and edit files", "Claude can run code and make documents, spreadsheets and more. Skills need this."),
    "Privacy": tog("c-train", !st.notrain, "Help improve our AI models", "Allow your chats to be used to train and improve models."),
    "Account": row("Full name", "Salma Akter", "") + row("Email", "salma@example.com", ""), "Usage": row("Current session", "Resets in 3 hr", "")
  }[st.tab || "Account"]),
  "c.projects": st => win("claude", cSide(st, "projects"), `<div class="hd"><b class="h serif">Projects</b>${hit("c-newproj", "+ New project", "b dark")}</div>
    ${st.form ? `<div class="card"><b class="f">What are you working on?</b>${field("c-pname", st.pname, "Name your project")}${hit("c-pmake", "Create project", "b dark")}</div>` : `<div class="card"><b>Class 8 Math</b><p>Updated 2 days ago</p></div>`}`),
  "c.project": st => win("claude", cSide(st, "projects"), `<b class="h serif">${st.pname}</b>${cBox({})}<div class="card">${st.pinstr ? `<b class="f">Instructions</b><p class="typed">${st.pinstr}</p>` : hit("c-pinstr", "Set project instructions", "mi")}</div><div class="card"><div class="hd"><b class="f">Files</b>${hit("c-pfile", I.plus + `<span class="sr">Add content</span>`, "ic")}</div>${st.pfile ? `<p class="typed">${st.pfile}</p>` : `<p>Add documents, text or code to use in all chats.</p>`}</div>`),
  "c.plugins": st => win("claude", cSide(st, "plugins"), `<div class="hd"><b class="h serif">Plugins</b>${hit("c-add", "Add" + I.down, "b dark")}</div>${st.add ? `<div class="pop">${hit("c-browse", "<span>Browse plugins</span>", "mi")}${hit("c-upload", "<span>Upload plugin</span>", "mi")}</div>` : ""}
    <b class="f">Your plugins</b>${st.up ? `<div class="card"><b>weekly-sales-report</b><p class="typed">সাপ্তাহিক বিক্রির শিট দিলে রিপোর্ট বানায়</p></div>` : ""}<div class="card"><b>Excel, Word, PowerPoint, PDF</b><p>By Anthropic</p></div>`),

  "g.home": st => win("gpt", gSide(st), `<div class="topr">${hit("g-temp", I.temp + `<span class="sr">Temporary chat</span>`, "ic")}</div><p class="hello">${st.temp ? "Temporary chat" : "What's on the agenda today?"}</p>${st.temp ? `<p class="mid">This chat won't appear in history.</p>${hit("g-pick", `${st.unp ? "Unpersonalized" : "Personalized"}${I.down}`, "b mid")}${st.pick ? `<div class="pop">${hit("g-pers", `<span>Personalized<small>Can use memory, plugins and custom instructions</small></span>`, "mi")}${hit("g-unp", `<span>Unpersonalized<small>Ignores memory, plugins and custom instructions</small></span>`, "mi")}</div>` : ""}` : ""}${gBox(st, "Ask anything")}`),
  "g.settings": st => gSet(st, st.tab || "General", {
    "Personalization": st.ci ? `${hit("g-back", "‹ Custom instructions", "mi")}<b class="f">ChatGPT instructions</b>${field("g-ci", st.instr, "Anything ChatGPT should consider in its responses", "area")}${hit("g-save", "Save", "b dark")}` : `
      ${row("Base style and tone", "", drop("g-tone", st.tone || "Default"))}
      ${st.tones ? `<div class="pop">${["Default", "Professional", "Friendly", "Candid", "Quirky", "Efficient", "Cynical"].map(t => hit("g-tn-" + t, `<span>${t}</span>`, "mi")).join("")}</div>` : ""}
      <b class="f">Custom instructions</b>${hit("g-ciopen", `<span>ChatGPT<small>${st.instr ? "On" : "Give ChatGPT extra instructions and context for all chats"}</small></span>${I.right}`, "mi line")}
      <b class="f">ChatGPT memory</b>${tog("g-mem", true, "Enable memory", "Let ChatGPT personalize your experience based on your chats.")}${row("Memory summary", "An overview of what ChatGPT has learned about you.", hit("g-manage", "Manage", "b"))}`,
    "Data controls": row("Shared links", "Review links you've created", hit("g-links", "Manage", "b")) + tog("g-improve", !st.notrain, "Improve the model for everyone", "Control whether your chats are used for model training"),
    "General": row("Appearance", "", drop("g-app", "System")) + row("Language", "", drop("g-lang", "Auto-detect"))
  }[st.tab || "General"] || ""),
  "g.memory": st => `<div class="mock gpt one" lang="en"><div class="main"><div class="hd"><b class="h">Memory summary</b>${I.dots}</div><b class="f">Work</b>${hit("g-work", `<span class="typed">অনলাইনে শাড়ি বিক্রি করেন। বেশির ভাগ ক্রেতা ঢাকার বাইরের।</span>`, "mi line")}<b class="f">Family</b>${st.fixed ? `<p class="typed">মেয়ে ক্লাস নাইনে পড়ে।</p>` : hit("g-fix", `<span class="typed">মেয়ে ক্লাস এইটে পড়ে।</span>`, "mi line")}${st.fix && !st.fixed ? `<div class="pop">${hit("g-correct", "<span>Make a correction</span>", "mi")}${hit("g-dont", "<span>Don't mention this again</span>", "mi")}</div>` : ""}</div></div>`,
  "g.newproj": st => win("gpt", gSide(st), `<div class="card"><b class="h">Create project</b>${field("g-pname", st.pname, "Project name")}${hit("g-pmake", "Create project", "b dark")}</div>`),
  "g.project": st => win("gpt", gSide(st), `<div class="hd"><b class="h">${st.gproj}</b>${hit("g-pdots", I.dots + `<span class="sr">More options</span>`, "ic")}</div>${st.pm ? `<div class="pop">${item("g-pset", "gear", "Project settings")}${hit("g-pin", "<span>Pin project</span>", "mi")}</div>` : ""}
    ${st.pset ? `<div class="card"><b class="f">Instructions</b>${field("g-pinstr", st.pinstr, "How should ChatGPT help with this project?", "area")}</div>` : `${gBox({}, "New chat in " + st.gproj)}<div class="tabs"><b>Chats</b><span>Sources</span></div><p class="mid">No chats yet</p>`}`),
  "g.sched": st => win("gpt", gSide(st, "sched"), st.task ? `<b class="h">New task</b><small>PROMPT</small>${field("g-tprompt", st.tp, "What should ChatGPT do?", "area")}<small>FREQUENCY</small>${row("Repeat", "", drop("g-repeat", st.rep || "Never"))}${st.reps ? `<div class="pop">${["Never", "Daily", "Weekly"].map(t => hit("g-r-" + t, `<span>${t}</span>`, "mi")).join("")}</div>` : ""}` : `<b class="h">Scheduled</b>${item("g-newtask", "plus", "New task")}<p class="mid">No scheduled tasks</p>`)
};
})();
