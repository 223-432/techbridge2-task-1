const express = require("express");
const fs = require("fs/promises");
const crypto = require("crypto");
const path = require("path");

const router = express.Router();
const TASKS_FILE = path.join(__dirname, "..", "data", "tasks.json");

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

let writeQueue = Promise.resolve();
const RENAME_ATTEMPTS = 3;

async function readTasks() {
    const raw = await fs.readFile(TASKS_FILE, "utf8");
    const tasks = JSON.parse(raw);
    if (!Array.isArray(tasks)) {
        throw new Error("tasks.json must contain a JSON array.");
    }
    return tasks;
}

function isReplaceLockError(error) {
    return error && (error.code === "EPERM" || error.code === "EBUSY");
}

function wait(milliseconds) {
    return new Promise((resolve) => setTimeout(resolve, milliseconds));
}

async function renameWithRetry(source, destination) {
    for (let attempt = 0; attempt < RENAME_ATTEMPTS; attempt += 1) {
        try {
            await fs.rename(source, destination);
            return;
        } catch (err) {
            if (!isReplaceLockError(err) || attempt === RENAME_ATTEMPTS - 1) {
                throw err;
            }
            await wait(25 * (attempt + 1));
        }
    }
}

async function writeTasks(tasks) {
    const payload = JSON.stringify(tasks, null, 2) + "\n";
    const validatedTasks = JSON.parse(payload);
    if (!Array.isArray(validatedTasks)) {
        throw new Error("Refusing to persist tasks.json without a JSON array.");
    }

    const previousPayload = await fs.readFile(TASKS_FILE, "utf8");
    const tempFile = `${TASKS_FILE}.${process.pid}.${Date.now()}.${crypto.randomBytes(8).toString("hex")}.tmp`;
    let writeError;

    try {
        await fs.writeFile(tempFile, payload, "utf8");
        try {
            await renameWithRetry(tempFile, TASKS_FILE);
            return;
        } catch (err) {
            if (!isReplaceLockError(err)) {
                throw err;
            }
        }

        try {
            await fs.unlink(TASKS_FILE);
        } catch (err) {
            if (err.code !== "ENOENT" && !isReplaceLockError(err)) {
                throw err;
            }
        }

        try {
            await renameWithRetry(tempFile, TASKS_FILE);
            return;
        } catch (err) {
            try {
                await fs.writeFile(TASKS_FILE, payload, "utf8");
                const persisted = await fs.readFile(TASKS_FILE, "utf8");
                if (persisted !== payload || !Array.isArray(JSON.parse(persisted))) {
                    throw new Error("Validated tasks.json fallback did not persist the expected payload.");
                }
            } catch (fallbackError) {
                try {
                    await fs.writeFile(TASKS_FILE, previousPayload, "utf8");
                } catch (restoreError) {
                    fallbackError.restoreError = restoreError;
                    console.error("[TechBridge Final API Error] Unable to restore tasks.json after failed write.", restoreError);
                }
                throw fallbackError;
            }
        }
    } catch (err) {
        writeError = err;
        throw err;
    } finally {
        try {
            await fs.unlink(tempFile);
        } catch (cleanupError) {
            if (cleanupError.code !== "ENOENT") {
                if (writeError) {
                    writeError.cleanupError = cleanupError;
                    console.error("[TechBridge Final API Error] Unable to remove temporary task data.", cleanupError);
                } else {
                    throw cleanupError;
                }
            }
        }
    }
}

function enqueueTaskWrite(update) {
    const operation = writeQueue.then(update);
    writeQueue = operation.then(
        () => undefined,
        () => undefined
    );
    return operation;
}

// GET /api/tasks — Retrieve all tasks (optional ?status= & ?search=)
router.get("/", async (req, res, next) => {
    try {
        let tasks = await readTasks();
        tasks.sort((a, b) => Number(a.id) - Number(b.id));

        const { status, search } = req.query;
        if (typeof status === "string" && status.trim() && status.trim() !== "All") {
            const normalized = normalizeStatus(status);
            if (!normalized) {
                return res.status(400).json({
                    error: "Invalid status filter. Allowed: All, Completed, In Progress, Not Started."
                });
            }
            tasks = tasks.filter((t) => t.status === normalized);
        }

        if (typeof search === "string" && search.trim()) {
            const q = search.trim().toLowerCase();
            tasks = tasks.filter((t) =>
                `${t.id} ${t.title} ${t.description} ${t.status}`.toLowerCase().includes(q)
            );
        }

        res.status(200).json(tasks);
    } catch (err) {
        next(err);
    }
});

// GET /api/tasks/:id — Retrieve single task by ID
router.get("/:id", async (req, res, next) => {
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

// PUT /api/tasks/:id — Update task status/fields and persist to tasks.json
router.put("/:id", async (req, res, next) => {
    try {
        const id = parseTaskId(req.params.id);
        if (!id) {
            return res.status(400).json({ error: "Invalid task ID. Must be a positive integer." });
        }

        const body = req.body;
        if (!body || typeof body !== "object" || Array.isArray(body)) {
            return res.status(400).json({ error: "Request body must be a JSON object." });
        }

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
            if (typeof body.title !== "string" || !body.title.trim()) {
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

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({ error: "Provide at least one field to update (e.g. status)." });
        }

        const updatedTask = await enqueueTaskWrite(async () => {
            const tasks = await readTasks();
            const index = tasks.findIndex((item) => Number(item.id) === id);
            if (index === -1) return null;

            const task = { ...tasks[index], ...updates };
            tasks[index] = task;
            await writeTasks(tasks);
            return task;
        });
        if (!updatedTask) {
            return res.status(404).json({ error: `Task with ID ${id} not found.` });
        }

        res.status(200).json(updatedTask);
    } catch (err) {
        next(err);
    }
});

module.exports = router;
