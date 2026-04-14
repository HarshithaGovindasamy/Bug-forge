# 🐛 BugForge — Agile Bug Tracking System

> **SDG 16 — Peace, Justice and Strong Institutions**  
> A mini web-based bug tracker built with Agile methodology for the OOSE Assignment 2.

---

## 🚀 Live Demo

Open `index.html` directly in any browser — no server, no installation needed.

---

## 📋 Features

| Feature | Description |
|---|---|
| 🔐 Role-Based Login | Admin, Developer, Tester roles |
| 📊 Dashboard | Live stats — Total, Open, In Progress, Resolved |
| 🐛 Bug Management | Create, Edit, Delete bugs with full details |
| 📋 Sprint Board | Kanban board with 5 Agile columns |
| 💬 Comments | Add comments to any bug |
| 🔍 Search & Filter | Filter by status, priority, severity |
| 💾 Persistent Storage | Data saved via localStorage |

---

## 🗂️ Project Structure

```
bug-tracker/
├── index.html        # Main HTML — all views (Login, Dashboard, Bugs, Kanban, SDG)
├── css/
│   └── style.css     # All styles — dark theme, responsive, animations
├── js/
│   └── app.js        # All logic — CRUD, routing, Kanban, comments, auth
└── README.md
```

---

## 🔄 Agile Workflow (Sprint Board)

```
Backlog → Todo → In Progress → Testing → Done
```

Bugs can be moved forward or backward using the ◀ ▶ buttons on each Kanban card.

---

## 👤 Roles & Permissions

| Role | Permissions |
|---|---|
| 👑 Admin | Full access — Create, Edit, Delete, Move bugs |
| 💻 Developer | Edit bugs, Move bugs on Kanban, Comment |
| 🔍 Tester | Create bugs, Comment on bugs |

---

## 🌍 SDG 16 Alignment

| SDG Target | How BugForge Aligns |
|---|---|
| 16.6 — Accountable Institutions | Role-based access attributes all actions to named users |
| 16.7 — Inclusive Decision-Making | All roles participate equally in the sprint board |
| 16.10 — Access to Information | Full comment history and audit trail for all bugs |

---

## 🛠️ Tech Stack

- **HTML5** — Semantic structure
- **CSS3** — Custom properties, Flexbox, Grid, Animations
- **Vanilla JavaScript (ES6+)** — No frameworks
- **localStorage** — Client-side persistence

---

## 📦 How to Run

```bash
# Clone the repo
git clone https://github.com/yourusername/bug-tracker.git

# Open in browser
cd bug-tracker
open index.html   # macOS
# OR just double-click index.html in Windows/Linux
```

---

## 📄 Assignment Info

- **Subject:** Object Oriented Software Engineering (OOSE)
- **Assignment:** 2 — Practical Project
- **Student:** Harshitha G | 814723104052
- **College:** SRM TRP Engineering College, Tiruchirappalli
- **SDG:** 16 — Peace, Justice and Strong Institutions

---

## 📸 Screenshots

| Screen | Description |
|---|---|
| Login | Role selection with Admin/Developer/Tester cards |
| Dashboard | Live stats cards + recent bugs + priority chart |
| All Bugs | Searchable, filterable table with CRUD actions |
| Sprint Board | 5-column Kanban with move controls |
| Bug Detail | Full info, status changer, comments thread |
