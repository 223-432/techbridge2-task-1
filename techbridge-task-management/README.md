# TechBridge Task Management API (Task 7)

Full-stack upgrade of the **TechBridge Web Development Internship** project connecting a **Node.js + Express** REST API (`backend/`) to the existing **Task 6 Intern Dashboard** (`frontend/`) with persistent JSON storage.

## Project Structure

```text
techbridge-task-management/
├── .gitignore
├── README.md
├── backend/
│   ├── data/
│   │   └── tasks.json
│   ├── package.json
│   └── server.js
└── frontend/
    ├── css/
    │   └── style.css
    ├── js/
    │   ├── challenges.js
    │   └── dashboard.js
    ├── images/
    │   └── logo.png
    ├── challenges.html
    ├── dashboard.html
    ├── index.html
    ├── programs.html
    └── tasks.html
```

*(Note: `frontend/js/tasks.js` is also kept in place as a single copy so `frontend/tasks.html` continues to render the interactive two-track roadmap without broken script links.)*

## API Endpoints

Base URL: `http://localhost:3000/api`

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/tasks` | Returns all 8 internship tasks from `backend/data/tasks.json`. |
| `GET` | `/api/tasks/:id` | Returns a single task by numeric ID (`400` if invalid, `404` if not found). |
| `PUT` | `/api/tasks/:id` | Updates a task (normalizes `status` to `Completed`, `In Progress`, or `Not Started`), persists to `tasks.json`, and returns the updated task. |

## Running Locally

### 1. Start the Backend API
```powershell
cd techbridge-task-management/backend
npm install
npm start
```
The API runs at `http://localhost:3000`.

### 2. Serve the Frontend
Serve `techbridge-task-management/frontend/` with VS Code Live Server (or any static server) and open `dashboard.html`.

CORS headers permit `GET`, `PUT`, and `OPTIONS`, and `dashboard.js` connects directly to `http://localhost:3000/api`.
