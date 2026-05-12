# 🎓 Student Registration App

A student registration system with a **real SQLite database** backend.

---

## 📁 File Structure

```
student-registration-app/
├── server.js          ← Node.js + Express backend (API + SQLite)
├── package.json       ← Dependencies
├── students.db        ← SQLite database (auto-created on first run)
└── public/
    ├── form.html      ← Registration form (open this in browser)
    ├── summary.html   ← Summary page (opens automatically)
    ├── script.js      ← Form page logic
    ├── summary.js     ← Summary page logic
    └── style.css      ← Shared styles
```

---

## 🚀 How to Run

### Step 1 — Install Node.js
Download from https://nodejs.org (choose LTS version)

### Step 2 — Install dependencies
Open a terminal in this project folder and run:
```bash
npm install
```

### Step 3 — Start the server
```bash
node server.js
```

You should see:
```
✅ SQLite database ready → students.db
🎓 Student Registration Server running!
👉  Open this in your browser: http://localhost:3000
```

### Step 4 — Open the app
Go to: **http://localhost:3000**

---

## ✅ How It Works

1. Fill in student details in the form and click **Submit**
2. The data is sent to the server via a `POST` request
3. The server saves it to `students.db` (SQLite file on your disk)
4. The **Summary tab** opens automatically and shows all saved students
5. Go back to the form tab, fill in the next student, and repeat
6. The summary updates live every time you submit

---

## 🔌 API Endpoints

| Method | URL | Description |
|--------|-----|-------------|
| GET | `/api/students` | Get all students |
| POST | `/api/students` | Save a new student |
| DELETE | `/api/students` | Delete all students |
| DELETE | `/api/students/:id` | Delete one student |

---

## 💾 Database

The SQLite database file `students.db` is created automatically in the project root.
Data persists permanently — even after closing the browser or restarting the server.
