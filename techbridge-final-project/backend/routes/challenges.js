const express = require("express");
const fs = require("fs/promises");
const path = require("path");

const router = express.Router();
const CHALLENGES_FILE = path.join(__dirname, "..", "data", "challenges.json");

async function readChallenges() {
    const raw = await fs.readFile(CHALLENGES_FILE, "utf8");
    const challenges = JSON.parse(raw);
    if (!Array.isArray(challenges)) {
        throw new Error("challenges.json must contain a JSON array.");
    }
    return challenges;
}

// GET /api/challenges — Retrieve all challenges (optional ?track=, ?difficulty=, ?search=)
router.get("/", async (req, res, next) => {
    try {
        let challenges = await readChallenges();
        const { track, difficulty, search } = req.query;

        if (typeof track === "string" && track.trim() && track.trim().toLowerCase() !== "all") {
            const tLower = track.trim().toLowerCase();
            challenges = challenges.filter((c) => String(c.track).toLowerCase() === tLower);
        }

        if (typeof difficulty === "string" && difficulty.trim() && difficulty.trim().toLowerCase() !== "all") {
            const dLower = difficulty.trim().toLowerCase();
            challenges = challenges.filter((c) => String(c.difficulty).toLowerCase() === dLower);
        }

        if (typeof search === "string" && search.trim()) {
            const q = search.trim().toLowerCase();
            challenges = challenges.filter((c) =>
                `${c.title} ${c.description} ${c.track} ${c.difficulty}`.toLowerCase().includes(q)
            );
        }

        res.status(200).json(challenges);
    } catch (err) {
        next(err);
    }
});

// GET /api/challenges/:id — Retrieve single challenge by ID
router.get("/:id", async (req, res, next) => {
    try {
        const id = String(req.params.id || "").trim();
        if (!id || !/^[a-z0-9-]+$/i.test(id)) {
            return res.status(400).json({ error: "Invalid challenge ID format." });
        }

        const challenges = await readChallenges();
        const challenge = challenges.find((item) => item.id === id);
        if (!challenge) {
            return res.status(404).json({ error: `Challenge '${id}' not found.` });
        }

        res.status(200).json(challenge);
    } catch (err) {
        next(err);
    }
});

module.exports = router;
