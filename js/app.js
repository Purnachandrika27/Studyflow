/* App controller: state, navigation, events and reminders. */
const NAV = [
  ["dashboard", "🏠 Dashboard"], ["tasks", "✅ My Tasks"], ["subjects", "📘 My Subjects"],
  ["calendar", "🗓️ Calendar"], ["progress", "📈 Progress"], ["settings", "⚙️ Settings"]
];
const TITLES = { dashboard: "Dashboard", tasks: "My Tasks", subjects: "My Subjects", calendar: "Calendar", progress: "Progress", settings: "Settings" };

let S = Store.load();                              // app state: { tasks, subjects, theme }
let view = "dashboard";
const F = { q: "", s: "all", p: "all", st: "all" }; // task filters

function applyTheme() {
  if (S.theme) document.documentElement.setAttribute("data-theme", S.theme);
  else document.documentElement.removeAttribute("data-theme");
}
function isDark() {
  return S.theme ? S.theme === "dark" : !matchMedia("(prefers-color-scheme: light)").matches;
}
function commit() { Store.save(S); render(); }

function pageHtml() {
  switch (view) {
    case "tasks": return UI.tasksPage(S, F);
    case "subjects": return UI.subjectsPage(S);
    case "calendar": return UI.calendarPage(S);
    case "progress": return UI.progressPage(S);
    case "settings": return UI.settingsPage(isDark());
    default: return UI.dashboard(S);
  }
}

function render() {
  document.getElementById("nav").innerHTML = NAV.map(n =>
    '<button data-v="' + n[0] + '" class="' + (n[0] === view ? "on" : "") + '">' + n[1] + "</button>").join("");
  const date = new Date().toLocaleDateString("en", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  document.getElementById("main").innerHTML =
    '<div class="top"><div><h1>' + TITLES[view] + '</h1><div class="sub">' + date + "</div></div>" +
    '<div class="streak">🔥 ' + Stats.streak(S.tasks) + "-day streak</div></div>" + pageHtml();
  if (view === "progress") UI.drawCharts(S);
}

/* ---------- Reminders ---------- */
function checkReminders() {
  const due = Stats.dueReminders(S.tasks);
  if (!due.length) return;
  due.forEach(t => {
    t.notified = true;                              // show each reminder only once
    UI.toast(t);                                    // in-app popup
    if ("Notification" in window && Notification.permission === "granted") {
      try { new Notification("⏰ " + t.title, { body: t.subject + " · Reminder" }); } catch (e) { /* not allowed here */ }
    }
  });
  Store.save(S);                                    // no re-render, so a form being typed in is not reset
}

/* ---------- Events ---------- */
document.addEventListener("click", e => {
  const t = e.target, d = t.dataset;
  if (d.v) { view = d.v; render(); }
  else if (d.toggle) {
    const task = S.tasks.find(x => x.id == d.toggle);
    if (task) { task.completed = !task.completed; task.completedAt = task.completed ? Utils.today() : null; commit(); }
  }
  else if (d.del) { S.tasks = S.tasks.filter(x => x.id != d.del); commit(); }
  else if (t.id === "tt") { S.theme = isDark() ? "light" : "dark"; applyTheme(); commit(); }
  else if (t.id === "nt") { Notification.requestPermission().then(render); }
  else if (t.id === "rs") { const theme = S.theme; S = Store.empty(); S.theme = theme; commit(); }
  else if (t.id === "ls") { const theme = S.theme; S = Store.sample(); S.theme = theme; commit(); }
});

document.addEventListener("submit", e => {
  e.preventDefault();
  const f = new FormData(e.target);
  if (e.target.id === "addf") {
    let subject = f.get("subject");
    if (subject === "__other") {
      subject = (f.get("otherSubject") || "").trim() || "General";
      if (!S.subjects.includes(subject)) S.subjects.push(subject);
    }
    S.tasks.unshift({
      id: Date.now(), title: f.get("title").trim(), subject, priority: f.get("priority"),
      due: f.get("due"), desc: f.get("desc").trim(), completed: false, completedAt: null,
      remindAt: f.get("remindAt") || null, notified: false
    });
  } else if (e.target.id === "subf") {
    const name = f.get("name").trim();
    if (name && !S.subjects.includes(name)) S.subjects.push(name);
  }
  commit();
  checkReminders();                                 // a reminder set in the past fires right away
});

document.addEventListener("input", e => {
  if (e.target.name === "subject") {
    document.getElementById("otherBox").hidden = e.target.value !== "__other";
    return;
  }
  const id = e.target.id;
  if (id === "q") F.q = e.target.value;
  else if (id === "fs") F.s = e.target.value;
  else if (id === "fp") F.p = e.target.value;
  else if (id === "fst") F.st = e.target.value;
  else return;
  document.getElementById("tlist").innerHTML = UI.taskList(S, F);   // only refresh the list so the search box keeps focus
});

applyTheme();
render();
checkReminders();                                   // reminders that came due while the app was closed
setInterval(checkReminders, 30000);                 // then check every 30 seconds
document.addEventListener("visibilitychange", () => { if (!document.hidden) checkReminders(); });