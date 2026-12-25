const express = require("express");
const fs = require("fs/promises");
const path = require("path");

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const TASKS_FILE = path.join(__dirname, "data", "tasks.json");

const STATUS_MAP = {
    completed: "Completed",
    "in progress": "In Progress",
    in_progress: "In Progress",
    inprogress: "In Progress",
    "not started": "Not Started",
    not_started: "Not Started",
    notstarted: "Not Started"
};

function normalizeStatus(value) {
    if (typeof value !== "string") return null;
    const key = value.trim().toLowerCase().replace(/\s+/g, " ");
    return STATUS_MAP[key] || null;
}

function parseTaskId(rawId) {
    if (!/^\d+$/.test(String(rawId))) return null;
    const id = Number(rawId);
    return Number.isSafeInteger(id) && id > 0 ? id : null;
}

// Parse JSON request bodies
app.use(express.json({ limit: "128kb" }));

// CORS headers for GET, PUT, OPTIONS
app.use((req, res, next) => {
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Methods", "GET, PUT, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");

    if (req.method === "OPTIONS") {
        return res.sendStatus(204);
    }
    next();
});

// Serialize writes so concurrent PUT requests never corrupt tasks.json
let writeQueue = Promise.resolve();

async function readTasks() {
    const raw = await fs.readFile(TASKS_FILE, "utf8");
    const tasks = JSON.parse(raw);
    if (!Array.isArray(tasks)) {
        throw new Error("tasks.json must contain a JSON array.");
    }
    return tasks;
}

function writeTasks(tasks) {
    const payload = JSON.stringify(tasks, null, 2) + "\n";
    writeQueue = writeQueue.then(async () => {
        const tempFile = `${TASKS_FILE}.tmp`;
        await fs.writeFile(tempFile, payload, "utf8");
        await fs.rename(tempFile, TASKS_FILE);
    });
    return writeQueue;
}

// GET /api/tasks — Retrieve all internship tasks
app.get("/api/tasks", async (req, res, next) => {
    try {
        const tasks = await readTasks();
        tasks.sort((a, b) => Number(a.id) - Number(b.id));
        res.status(200).json(tasks);
    } catch (err) {
        next(err);
    }
});

// GET /api/tasks/:id — Retrieve a single task by ID
app.get("/api/tasks/:id", async (req, res, next) => {
    try {
        const id = parseTaskId(req.params.id);
        if (!id) {
            return res.status(400).json({ error: "Invalid task ID. Must be a positive integer." });
        }

        const tasks = await readTasks();
        const task = tasks.find((item) => Number(item.id) === id);
        if (!task) {
            return res.status(404).json({ error: `Task with ID ${id} not found.` });
        }

        res.status(200).json(task);
    } catch (err) {
        next(err);
    }
});

// PUT /api/tasks/:id — Update task status (and optional text fields) and persist to tasks.json
app.put("/api/tasks/:id", async (req, res, next) => {
    try {
        const id = parseTaskId(req.params.id);
        if (!id) {
            return res.status(400).json({ error: "Invalid task ID. Must be a positive integer." });
        }

        const body = req.body;
        if (!body || typeof body !== "object" || Array.isArray(body)) {
            return res.status(400).json({ error: "Request body must be a JSON object." });
        }

        const tasks = await readTasks();
        const index = tasks.findIndex((item) => Number(item.id) === id);
        if (index === -1) {
            return res.status(404).json({ error: `Task with ID ${id} not found.` });
        }

        const current = tasks[index];
        const updates = {};

        if (body.status !== undefined) {
            const normalized = normalizeStatus(body.status);
            if (!normalized) {
                return res.status(400).json({
                    error: "Invalid status. Allowed values: Completed, In Progress, Not Started."
                });
            }
            updates.status = normalized;
        }

        if (body.title !== undefined) {
            if (typeof body.title !== "string" || body.title.trim().length === 0) {
                return res.status(400).json({ error: "Title must be a non-empty string." });
            }
            updates.title = body.title.trim();
        }

        if (body.description !== undefined) {
            if (typeof body.description !== "string") {
                return res.status(400).json({ error: "Description must be a string." });
            }
            updates.description = body.description.trim();
        }

        if (body.day !== undefined) {
            const day = Number(body.day);
            if (!Number.isInteger(day) || day < 1 || day > 365) {
                return res.status(400).json({ error: "Day must be a whole number between 1 and 365." });
            }
            updates.day = day;
        }

        if (body.deliverables !== undefined) {
            if (!Array.isArray(body.deliverables)) {
                return res.status(400).json({ error: "Deliverables must be an array of strings." });
            }
            updates.deliverables = body.deliverables.map((d) => String(d).trim()).filter(Boolean);
        }

        if (body.tip !== undefined) {
            if (typeof body.tip !== "string") {
                return res.status(400).json({ error: "Tip must be a string." });
            }
            updates.tip = body.tip.trim();
        }

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({ error: "Provide at least one field to update (e.g. status)." });
        }

        const updatedTask = { ...current, ...updates };
        tasks[index] = updatedTask;
        await writeTasks(tasks);

        res.status(200).json(updatedTask);
    } catch (err) {
        next(err);
    }
});

// Unknown API route handler
app.use("/api", (req, res) => {
    res.status(404).json({ error: `Endpoint not found: ${req.method} ${req.originalUrl}` });
});

// Malformed JSON and unexpected error handler
app.use((err, req, res, next) => {
    if (err && err.type === "entity.parse.failed") {
        return res.status(400).json({ error: "Invalid JSON in request body." });
    }
    console.error("[TechBridge API Error]", err);
    res.status(500).json({ error: "Internal server error." });
});

if (require.main === module) {
    app.listen(PORT, () => {
        console.log(`TechBridge Task Management API running at http://localhost:${PORT}`);
    });
}

module.exports = app;
