/* Small helpers + statistics. No DOM code here. */
const Utils = {
  iso(d) {
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  },
  off(n) {                      // date string n days from today
    const d = new Date();
    d.setDate(d.getDate() + n);
    return Utils.iso(d);
  },
  today() { return Utils.off(0); },
  diff(date) {                  // days between a date and today
    return Math.round((new Date(date) - new Date(Utils.today())) / 864e5);
  },
  esc(s) {                      // prevent HTML injection
    return String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  },
  fmtDateTime(s) {              // "2026-11-12T18:30" -> "12 Nov, 6:30 pm"
    return new Date(s).toLocaleString("en", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
  }
};

const Stats = {
  counts(tasks) {
    const total = tasks.length;
    const done = tasks.filter(t => t.completed).length;
    return { total, done, pend: total - done, pct: total ? Math.round(done / total * 100) : 0 };
  },
  highPending(tasks) {
    return tasks.filter(t => !t.completed && t.priority === "High").length;
  },
  attention(tasks) {            // pending tasks that are overdue or due today
    const pending = tasks.filter(t => !t.completed && t.due);
    return {
      overdue: pending.filter(t => Utils.diff(t.due) < 0).length,
      dueToday: pending.filter(t => Utils.diff(t.due) === 0).length
    };
  },
  dueReminders(tasks) {         // reminders whose time has come and are not shown yet
    const now = new Date();
    return tasks.filter(t => !t.completed && t.remindAt && !t.notified && new Date(t.remindAt) <= now);
  },
  streak(tasks) {               // consecutive days with at least one completed task
    let i = tasks.some(t => t.completedAt === Utils.off(0)) ? 0 : 1, n = 0;
    while (tasks.some(t => t.completedAt === Utils.off(-i))) { n++; i++; }
    return n;
  },
  weekly(tasks) {               // Monday to Sunday of the current week
    const names = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
    const day = (new Date().getDay() + 6) % 7;
    return names.map((label, i) => {
      const date = Utils.off(-day + i);
      return { label, date, count: tasks.filter(t => t.completedAt === date).length };
    });
  },
  bySubject(tasks, subjects) {
    return subjects.map(s => {
      const a = tasks.filter(t => t.subject === s);
      const done = a.filter(t => t.completed).length;
      return { subject: s, total: a.length, done, pend: a.length - done, pct: a.length ? Math.round(done / a.length * 100) : 0 };
    });
  },
  motivation(p) {
    if (!p) return "Let’s get started! 💪";
    if (p < 30) return "Good start, keep going!";
    if (p < 60) return "You’re making progress! 🚀";
    if (p < 100) return "Almost there! 🔥";
    return "All done, great job! 🎉";
  }
};