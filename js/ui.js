/* UI layer: builds HTML for each page and draws Chart.js charts. */
const UI = {
  charts: [],

  /* ---------- Reusable pieces ---------- */
  taskRow(t, showDelete) {
    const e = Utils.esc;
    return '<li class="row' + (t.completed ? " done" : "") + '">' +
      '<input type="checkbox" data-toggle="' + t.id + '"' + (t.completed ? " checked" : "") + ' aria-label="Mark complete">' +
      '<div class="info"><div class="t">' + e(t.title) + '</div>' +
      '<div class="meta"><span>' + e(t.subject) + '</span><span class="pill ' + t.priority + '">' + t.priority + '</span>' + UI.dueLabel(t) + UI.remindLabel(t) + '</div>' +
      (t.desc ? '<div class="desc">' + e(t.desc) + '</div>' : "") + '</div>' +
      (showDelete ? '<button class="x" data-del="' + t.id + '" aria-label="Delete task">✕</button>' : "") + '</li>';
  },

  dueLabel(t) {
    if (!t.due) return "";
    const d = Utils.diff(t.due);
    if (!t.completed && d < 0) return '<span class="warn">⚠ Overdue by ' + (-d) + (d === -1 ? " day" : " days") + '</span>';
    if (d === 0) return "<span>Due today</span>";
    return "<span>Due " + t.due + "</span>";
  },

  remindLabel(t) {
    if (t.completed || !t.remindAt) return "";
    return '<span class="remind">⏰ ' + Utils.fmtDateTime(t.remindAt) + "</span>";
  },

  list(tasks, showDelete, emptyMsg) {
    return tasks.length
      ? "<ul>" + tasks.map(t => UI.taskRow(t, showDelete)).join("") + "</ul>"
      : '<div class="empty">' + emptyMsg + "</div>";
  },

  emptyMsg(S, fallback) {
    return S.tasks.length ? fallback : "No tasks yet. Add your first task!";
  },

  stat(n, label, desc, color) {
    return '<div class="card stat"><div class="n"' + (color ? ' style="color:' + color + '"' : "") + ">" + n +
      '</div><div class="l">' + label + '</div><div class="d">' + desc + "</div></div>";
  },

  progressBox(c) {
    return '<div class="card" style="margin-bottom:16px"><h2>Progress</h2>' +
      (c.total
        ? "<div><b>" + c.done + " of " + c.total + " tasks completed (" + c.pct + '%)</b></div><div class="bar" style="height:12px"><div style="width:' + c.pct + '%"></div></div>' +
        '<div class="sub" style="margin-top:8px">' + Stats.motivation(c.pct) + "</div>"
        : '<div class="empty">No tasks yet. Add your first task!</div>') + "</div>";
  },

  /* Banner at the top of the dashboard: overdue and due-today counts */
  banner(S) {
    const a = Stats.attention(S.tasks);
    if (!a.overdue && !a.dueToday) return "";
    return '<div class="banner' + (a.overdue ? " alert" : "") + '">' +
      (a.overdue ? '<span class="warn">⚠ ' + a.overdue + " overdue</span>" : "") +
      (a.dueToday ? "<span>📌 " + a.dueToday + " due today</span>" : "") +
      '<span class="sub">See Today’s Tasks and Upcoming Deadlines below.</span></div>';
  },

  /* Popup shown when a reminder time arrives (bottom-right corner) */
  toast(t) {
    let box = document.getElementById("toasts");
    if (!box) {
      box = document.createElement("div");
      box.id = "toasts";
      box.className = "toasts";
      document.body.appendChild(box);
    }
    const el = document.createElement("div");
    el.className = "toast";
    el.innerHTML = '<div class="tt-body"><b>⏰ ' + Utils.esc(t.title) + '</b><span class="sub">' +
      Utils.esc(t.subject) + " · Reminder</span></div>" +
      '<button class="close" aria-label="Dismiss">✕</button>';
    el.querySelector(".close").onclick = () => el.remove();
    box.appendChild(el);
    setTimeout(() => el.remove(), 30000);
  },

  addForm(S) {
    return '<form class="f" id="addf"><input class="full" name="title" placeholder="Task title" required>' +
      '<select name="subject">' + S.subjects.map(s => "<option>" + Utils.esc(s) + "</option>").join("") + '<option value="__other">Other…</option></select>' +
      '<input type="date" name="due" value="' + Utils.today() + '">' +
      '<select name="priority"><option>High</option><option selected>Medium</option><option>Low</option></select>' +
      '<input class="full" name="otherSubject" id="otherBox" placeholder="Type new subject name" hidden>' +
      '<textarea class="full" name="desc" placeholder="Description (optional)"></textarea>' +
      '<button class="b p full" type="submit">Add Task</button></form>';
  },

  /* ---------- Pages ---------- */
  dashboard(S) {
    const c = Stats.counts(S.tasks);
    const today = S.tasks.filter(t => t.due === Utils.today());
    const upcoming = S.tasks.filter(t => !t.completed && t.due && Utils.diff(t.due) <= 7).sort((a, b) => (a.due < b.due ? -1 : 1));
    return UI.banner(S) + '<div class="cards">' +
      UI.stat(c.total, "Total Tasks", "All study tasks") +
      UI.stat(c.pend, "Pending", "Tasks to complete") +
      UI.stat(c.done, "Completed", "Finished tasks") +
      UI.stat(Stats.highPending(S.tasks), "High Priority", "Urgent pending tasks", "var(--high)") +
      "</div>" + UI.progressBox(c) +
      '<div class="grid2"><div class="col"><div class="card"><h2>Quick Add Task</h2>' + UI.addForm(S) + "</div></div>" +
      '<div class="col"><div class="card"><h2>Today’s Tasks</h2>' +
      UI.list(today.filter(t => !t.completed), false, UI.emptyMsg(S, "Nothing pending today ✅")) +
      '<h2 style="margin-top:14px">Completed</h2>' +
      UI.list(today.filter(t => t.completed), false, "No tasks completed yet today") + "</div>" +
      '<div class="card"><h2>Upcoming Deadlines</h2><div class="sub" style="margin:-6px 0 10px">Your next 7 days’ tasks</div>' +
      UI.list(upcoming, false, "No deadlines in the next 7 days 🎉") + "</div></div></div>";
  },

  filtered(S, F) {
    return S.tasks.filter(t =>
      (F.s === "all" || t.subject === F.s) &&
      (F.p === "all" || t.priority === F.p) &&
      (F.st === "all" || (F.st === "done") === t.completed) &&
      t.title.toLowerCase().includes(F.q.toLowerCase()));
  },

  taskList(S, F) {
    return UI.list(UI.filtered(S, F), true, UI.emptyMsg(S, "No tasks match your filters."));
  },

  tasksPage(S, F) {
    const o = (v, label, cur) => '<option value="' + v + '"' + (cur === v ? " selected" : "") + ">" + label + "</option>";
    return '<div class="card"><div class="filters">' +
      '<input id="q" placeholder="Search tasks…" value="' + Utils.esc(F.q) + '">' +
      '<select id="fs">' + o("all", "All subjects", F.s) + S.subjects.map(s => o(Utils.esc(s), Utils.esc(s), F.s)).join("") + "</select>" +
      '<select id="fp">' + o("all", "All priorities", F.p) + o("High", "High", F.p) + o("Medium", "Medium", F.p) + o("Low", "Low", F.p) + "</select>" +
      '<select id="fst">' + o("all", "All status", F.st) + o("pending", "Pending", F.st) + o("done", "Completed", F.st) + "</select></div>" +
      '<div id="tlist">' + UI.taskList(S, F) + "</div></div>";
  },

  subjectsPage(S) {
    return '<div class="card" style="margin-bottom:16px"><form class="tg" id="subf" style="margin:0">' +
      '<input name="name" placeholder="Add a subject name" required><button class="b p" type="submit">Add</button></form></div>' +
      '<div class="subs">' + Stats.bySubject(S.tasks, S.subjects).map(x =>
        '<div class="card"><h2>' + Utils.esc(x.subject) + '</h2><div class="sub">Total tasks: <b>' + x.total + "</b> · Completed: <b>" + x.done + "</b></div>" +
        '<div class="bar"><div style="width:' + x.pct + '%"></div></div><div class="sub" style="margin-top:4px">' + x.pct + "%</div></div>").join("") + "</div>";
  },

  calendarPage(S) {
    const now = new Date(), y = now.getFullYear(), m = now.getMonth();
    const first = (new Date(y, m, 1).getDay() + 6) % 7, len = new Date(y, m + 1, 0).getDate();
    let h = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map(d => '<div class="h">' + d + "</div>").join("") + '<div class="gap"></div>'.repeat(first);
    for (let d = 1; d <= len; d++) {
      const key = Utils.iso(new Date(y, m, d));
      const c = S.tasks.filter(t => t.due === key && !t.completed).length;
      h += '<div class="' + (key === Utils.today() ? "now" : "") + '">' + d + (c ? "<em>" + c + " due</em>" : "") + "</div>";
    }
    return '<div class="card"><h2>' + now.toLocaleString("en", { month: "long", year: "numeric" }) + '</h2><div class="cal">' + h + "</div></div>";
  },

  progressPage(S) {
    return '<div class="grid2"><div class="card"><h2>Completed vs Pending</h2><div class="cbox"><canvas id="donut"></canvas></div></div>' +
      '<div class="card"><h2>Study Streak</h2><div style="font-size:2rem;font-weight:700">🔥 ' + Stats.streak(S.tasks) + ' days</div>' +
      '<div class="sub">Complete at least one task daily to keep it going.</div></div></div>' +
      '<div class="grid2"><div class="card"><h2>Subject-wise Tasks</h2><div class="cbox"><canvas id="subjects"></canvas></div></div>' +
      '<div class="card"><h2>Weekly Progress</h2><div class="cbox"><canvas id="weekly"></canvas></div></div></div>';
  },

  /* Notification permission row for Settings */
  notifRow() {
    let ctrl;
    if (!("Notification" in window)) ctrl = '<span class="sub">Not supported in this browser</span>';
    else if (Notification.permission === "granted") ctrl = '<span class="sub">✅ Enabled</span>';
    else if (Notification.permission === "denied") ctrl = '<span class="sub">Blocked. Allow it in browser site settings.</span>';
    else ctrl = '<button class="b" id="nt">Enable</button>';
    return '<div class="tg"><span>Reminder notifications</span>' + ctrl + "</div>";
  },

  settingsPage(dark) {
    return '<div class="card"><h2>Settings</h2>' +
      '<div class="tg"><span>Dark mode</span><button class="b" id="tt">' + (dark ? "Switch to Light" : "Switch to Dark") + "</button></div>" +
      UI.notifRow() +
      '<div class="tg"><span>Load sample data (for demo)</span><button class="b" id="ls">Load</button></div>' +
      '<div class="tg"><span>Clear all data</span><button class="b danger" id="rs">Clear</button></div></div>';
  },

  /* ---------- Charts (Chart.js) ---------- */
  drawCharts(S) {
    UI.charts.forEach(c => c.destroy());
    UI.charts = [];
    if (typeof Chart === "undefined" || !document.getElementById("donut")) return;

    const css = getComputedStyle(document.documentElement);
    const v = name => css.getPropertyValue(name).trim();
    Chart.defaults.color = v("--muted");
    Chart.defaults.borderColor = v("--line");
    const base = { responsive: true, maintainAspectRatio: false };

    const c = Stats.counts(S.tasks);
    UI.charts.push(new Chart(document.getElementById("donut"), {
      type: "doughnut",
      data: { labels: ["Completed", "Pending"], datasets: [{ data: [c.done, c.pend], backgroundColor: [v("--ok"), v("--accent")], borderWidth: 0 }] },
      options: { ...base, cutout: "68%", plugins: { legend: { position: "bottom" } } }
    }));

    const subj = Stats.bySubject(S.tasks, S.subjects);
    UI.charts.push(new Chart(document.getElementById("subjects"), {
      type: "bar",
      data: {
        labels: subj.map(x => x.subject),
        datasets: [
          { label: "Completed", data: subj.map(x => x.done), backgroundColor: v("--ok") },
          { label: "Pending", data: subj.map(x => x.pend), backgroundColor: v("--accent") }
        ]
      },
      options: { ...base, indexAxis: "y", scales: { x: { stacked: true, ticks: { precision: 0 } }, y: { stacked: true } }, plugins: { legend: { position: "bottom" } } }
    }));

    const wk = Stats.weekly(S.tasks);
    UI.charts.push(new Chart(document.getElementById("weekly"), {
      type: "bar",
      data: { labels: wk.map(x => x.label), datasets: [{ label: "Tasks completed", data: wk.map(x => x.count), backgroundColor: v("--accent"), borderRadius: 6 }] },
      options: { ...base, scales: { y: { beginAtZero: true, ticks: { precision: 0 } } }, plugins: { legend: { display: false } } }
    }));
  }
};