# 📚 StudyFlow – Your Personal Study Space

A study task manager that helps students plan daily academic tasks, track deadlines and see their progress.
Built with **HTML, CSS, JavaScript, Chart.js and Local Storage** (no backend needed).

## Features
- Sidebar navigation: Dashboard, My Tasks, My Subjects, Calendar, Progress, Settings
- Overview cards: total, pending, completed and high-priority pending tasks
- Progress bar with motivational message
- Quick Add Task: title, subject, due date, priority, description
- Today's Tasks with checkboxes (completed tasks move to the Completed list)
- My Subjects: total and completed tasks per subject, add your own subjects
- Upcoming Deadlines (next 7 days) with overdue warnings
- Search and filter by subject, priority and status
- Charts (Chart.js): completed vs pending, subject-wise tasks, weekly progress
- Study streak counter
- Dark / light mode
- Data saved in the browser with Local Storage

## Tech stack
| Technology | Usage |
|---|---|
| HTML5 | Page structure |
| CSS3 | Layout, theming, responsive design |
| JavaScript (ES6) | App logic |
| Chart.js | Charts |
| Local Storage | Saving tasks in the browser |
| GitHub / GitHub Pages | Hosting |

## Project structure
```
studyflow/
├── index.html
├── css/style.css
├── js/
│   ├── utils.js     helpers + statistics (streak, weekly data, counts)
│   ├── storage.js   Local Storage load/save + sample data
│   ├── ui.js        HTML for each page + Chart.js charts
│   └── app.js       state, navigation and events
├── assets/screenshots/
└── README.md
```

## Run locally
1. Open the folder in VS Code (or any editor).
2. Install the **Live Server** extension, right-click `index.html`, choose **Open with Live Server**.
   (You can also just double-click `index.html`.)
3. Internet is needed once for the Chart.js CDN link.

## Deploy (GitHub Pages)
Repo → Settings → Pages → Branch: `main` / root → Save.

## Screenshots
Add screenshots of the Dashboard and Progress pages to `assets/screenshots/` and link them here.

## Future improvements
- AI study planner (LLM generates a daily schedule from subjects, priorities and deadlines)
- Backend with FastAPI + database and user login
- Reminders and notifications
