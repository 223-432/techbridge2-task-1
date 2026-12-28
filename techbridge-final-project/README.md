# TechBridge Intern Management Platform

## Description

A responsive full-stack workspace for TechBridge interns to track eight learning milestones, update task status, and explore practical challenges across Data Analytics and Web Development.

## Stack

- Frontend: semantic HTML, CSS, and vanilla JavaScript
- Backend: Node.js and Express
- Data: JSON files persisted by the API

## Features

- Landing page with platform overview and navigation
- Eze's live task dashboard with progress metrics, search, task details, and status updates
- Challenge hub with track/difficulty filters, live search, and challenge details
- Offline/retry feedback, responsive dark-bento layout, and optional saved light/dark theme

## Run locally

```powershell
cd techbridge-final-project\backend
npm install
npm start
```

Open [http://localhost:3000](http://localhost:3000). The Express server serves the frontend and API together.

## API

- `GET /api/tasks`
- `GET /api/tasks/:id`
- `PUT /api/tasks/:id` with a JSON body such as `{"status":"In Progress"}`
- `GET /api/challenges`
- `GET /api/challenges/:id`

## Structure

```text
techbridge-final-project/
├── frontend/
│   ├── index.html
│   ├── dashboard.html
│   ├── challenges.html
│   ├── styles/style.css
│   └── scripts/{api.js,dashboard.js,challenges.js}
├── backend/
│   ├── package.json
│   ├── server.js
│   ├── data/{tasks.json,challenges.json}
│   └── routes/{tasks.js,challenges.js}
└── README.md
```

The shared TechBridge logo is referenced in place from `../../images/logo.png`; it is not copied into this project.
