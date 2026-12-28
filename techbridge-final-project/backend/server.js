const express = require("express");
const path = require("path");
const tasksRouter = require("./routes/tasks");
const challengesRouter = require("./routes/challenges");

const app = express();
const PORT = Number(process.env.PORT) || 3000;

// JSON parsing
app.use(express.json({ limit: "128kb" }));

// CORS headers (supports frontend served separately on Live Server / static host)
app.use((req, res, next) => {
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Methods", "GET, PUT, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");
    if (req.method === "OPTIONS") {
        return res.sendStatus(204);
    }
    next();
});

// Modular API Routes
app.get("/api/health", (req, res) => {
    res.status(200).json({ status: "ok", service: "TechBridge Intern Management Platform API" });
});
app.use("/api/tasks", tasksRouter);
app.use("/api/challenges", challengesRouter);

app.use("/images", express.static(path.join(__dirname, "..", "..", "images")));
app.use(express.static(path.join(__dirname, "..", "frontend")));

app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "..", "frontend", "index.html"));
});

// Unknown API endpoint handler
app.use("/api", (req, res) => {
    res.status(404).json({ error: `Endpoint not found: ${req.method} ${req.originalUrl}` });
});

// Malformed JSON and unexpected error handler
app.use((err, req, res, next) => {
    if (err && err.type === "entity.parse.failed") {
        return res.status(400).json({ error: "Invalid JSON in request body." });
    }
    console.error("[TechBridge Final API Error]", err);
    res.status(500).json({ error: "Internal server error." });
});

if (require.main === module) {
    app.listen(PORT, () => {
        console.log(`TechBridge Final Project API running at http://localhost:${PORT}`);
        console.log(`  Tasks:      http://localhost:${PORT}/api/tasks`);
        console.log(`  Challenges: http://localhost:${PORT}/api/challenges`);
    });
}

module.exports = app;
