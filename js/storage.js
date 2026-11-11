/* Local Storage layer: load, save, empty state and sample data. */
const Store = {
  KEY: "studyflow-v1",

  /* Demo data (loaded only from Settings > Load sample data) */
  sample() {
    const subjects = ["NLP", "HRPM", "Blockchain", "Smart Grid", "Embedded Systems"];
    const pending = [
      ["Read Unit 1", "NLP", "High", 0],
      ["Revise Unit 2 notes", "HRPM", "Low", 0],
      ["Solve Solidity exercises", "Blockchain", "Medium", 0],
      ["Submit NLP assignment", "NLP", "High", -1],
      ["Smart Grid case study", "Smart Grid", "Medium", 2],
      ["Embedded lab record", "Embedded Systems", "High", 3],
      ["Blockchain quiz prep", "Blockchain", "Medium", 5],
      ["HRPM case presentation", "HRPM", "High", 6],
      ["Smart Grid Unit 3 revision", "Smart Grid", "Low", 9],
      ["Interrupts practice", "Embedded Systems", "Low", 12]
    ];
    const tasks = pending.map((p, i) => ({
      id: i + 1, title: p[0], subject: p[1], priority: p[2], due: Utils.off(p[3]), desc: "", completed: false, completedAt: null
    }));
    const priorities = ["High", "Medium", "Low"];
    [0, 0, 0, -1, -1, -2, -2, -3, -4, -5, -6, -7, -8, -10].forEach((d, i) => tasks.push({
      id: 100 + i, title: subjects[i % 5] + " – Unit " + (Math.floor(i / 5) + 1) + " revision", subject: subjects[i % 5],
      priority: priorities[i % 3], due: Utils.off(d), desc: "", completed: true, completedAt: Utils.off(d)
    }));
    return { tasks, subjects, theme: null };
  },

  /* Default state for a new user: no tasks, a few starter subjects */
  empty() {
    return { tasks: [], subjects: ["Maths", "Science", "English"], theme: null };
  },

  load() {
    try {
      const raw = localStorage.getItem(Store.KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) { /* ignore and start empty */ }
    return Store.empty();
  },

  save(state) {
    try { localStorage.setItem(Store.KEY, JSON.stringify(state)); } catch (e) { /* storage unavailable */ }
  }
};