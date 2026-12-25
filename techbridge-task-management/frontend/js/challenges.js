const challengesData = [
    {
        id: "da-sales-pulse",
        title: "Monthly Sales & Revenue Audit",
        track: "Data Analytics",
        difficulty: "Beginner",
        estimatedTime: "2–3 hours",
        description: "Audit a raw retail sales export by removing duplicates, standardizing dates, and summarizing revenue by region.",
        expectedOutcome: "A clean spreadsheet workbook with a Pivot Table and KPI summary cards showing top products and monthly revenue trends.",
        objective: "Practice foundational spreadsheet hygiene and turn transactional rows into clear commercial takeaways.",
        deliverable: "Cleaned dataset tab, Pivot Table summary, and a 1-page executive chart sheet.",
        skills: ["Data cleaning", "Pivot Tables", "Basic charts", "Variance checks"],
        tools: ["Google Sheets", "Microsoft Excel"]
    },
    {
        id: "da-expense-tracker",
        title: "Departmental Expense Breakdown",
        track: "Data Analytics",
        difficulty: "Beginner",
        estimatedTime: "3 hours",
        description: "Categorize operating expenses, flag anomalies above budget thresholds, and visualize spend distribution.",
        expectedOutcome: "An interactive budget vs. actuals tracker highlighting cost drivers across departments.",
        objective: "Build confidence with conditional formulas and structured category rollups.",
        deliverable: "Formula-driven budget workbook plus a short findings memo.",
        skills: ["SUMIFS / XLOOKUP", "Conditional formatting", "Category aggregation"],
        tools: ["Excel", "Google Sheets"]
    },
    {
        id: "da-cohort-sql",
        title: "Customer Retention SQL Brief",
        track: "Data Analytics",
        difficulty: "Intermediate",
        estimatedTime: "4 hours",
        description: "Query orders and customer tables to measure repeat purchase rates, average order value, and dormant accounts.",
        expectedOutcome: "A documented set of SQL queries and a result table identifying high-value customer segments.",
        objective: "Translate business retention questions into multi-table joins and grouped aggregates.",
        deliverable: "Annotated `.sql` script and exported summary CSVs.",
        skills: ["INNER/LEFT JOIN", "GROUP BY", "COUNT / AVG / SUM", "Filtering"],
        tools: ["SQLite", "PostgreSQL", "DB Browser"]
    },
    {
        id: "da-churn-model",
        title: "Subscription Churn Diagnostic",
        track: "Data Analytics",
        difficulty: "Advanced",
        estimatedTime: "5–6 hours",
        description: "Combine billing logs, support ticket counts, and usage cohorts to pinpoint early churn signals.",
        expectedOutcome: "A multi-view analytical report ranking risk cohorts with concrete retention recommendations.",
        objective: "Synthesize cross-source metrics into an actionable decision brief for stakeholders.",
        deliverable: "Dashboard snapshot, SQL/sheet reconciliation notes, and prioritized action list.",
        skills: ["Cohort analysis", "Data blending", "KPI storytelling", "QA validation"],
        tools: ["SQL", "Sheets / Excel", "Looker Studio"]
    },
    {
        id: "wd-cohort-landing",
        title: "Cohort Landing Page & Waitlist",
        track: "Web Development",
        difficulty: "Beginner",
        estimatedTime: "2–3 hours",
        description: "Design and code a responsive single-page launch site with clear value propositions, FAQs, and CTA hierarchy.",
        expectedOutcome: "A fast, accessible landing page that holds layout integrity from 360px mobile to 1440px desktop.",
        objective: "Reinforce semantic HTML5 landmarks, typography scale, and spacing discipline.",
        deliverable: "Responsive HTML/CSS page deployed with clean contrast and keyboard focus states.",
        skills: ["Semantic HTML5", "CSS Grid & Flexbox", "Typography", "Accessibility"],
        tools: ["VS Code", "Browser DevTools"]
    },
    {
        id: "wd-accessible-form",
        title: "Multi-Step Application Form UI",
        track: "Web Development",
        difficulty: "Beginner",
        estimatedTime: "2–3 hours",
        description: "Build a track-selection and onboarding form with inline validation, error summaries, and clear progress cues.",
        expectedOutcome: "A polished form experience that prevents invalid submissions and guides users smoothly.",
        objective: "Handle user input states, labels, and live validation feedback with vanilla JavaScript.",
        deliverable: "Interactive form component with field-level validation messages.",
        skills: ["Form semantics", "DOM validation", "ARIA live regions", "State feedback"],
        tools: ["HTML5", "CSS3", "Vanilla JS"]
    },
    {
        id: "wd-resource-filter",
        title: "Filterable Learning Library",
        track: "Web Development",
        difficulty: "Intermediate",
        estimatedTime: "4 hours",
        description: "Create a searchable, tag-filtered directory of tutorials and templates backed by a structured JSON-like array.",
        expectedOutcome: "An instant client-side catalog with active filter pills, empty states, and URL-friendly structure.",
        objective: "Practice state-driven rendering and composable filter predicates without frameworks.",
        deliverable: "Working catalog page with filter controls and reset behavior.",
        skills: ["Array filtering", "Event delegation", "Component CSS", "UX states"],
        tools: ["Vanilla JavaScript", "CSS Custom Properties"]
    },
    {
        id: "wd-status-dashboard",
        title: "Intern Submission Status Board",
        track: "Web Development",
        difficulty: "Advanced",
        estimatedTime: "5–6 hours",
        description: "Build a client-side workspace where interns log deliverables, toggle review states, and persist progress locally.",
        expectedOutcome: "A resilient tracker synced to `localStorage` with summary metrics and drawer-based inspection.",
        objective: "Coordinate CRUD-style local state, schema validation, and responsive card/table views.",
        deliverable: "Interactive dashboard with exportable/resettable local state.",
        skills: ["localStorage", "State architecture", "Modal/drawer UX", "Defensive coding"],
        tools: ["HTML5", "CSS3", "JavaScript ES6+"]
    }
];

const state = {
    track: "all",
    difficulty: "all",
    activeChallengeId: null,
    lastFocusedTrigger: null
};

const gridEl = document.getElementById("challenges-grid");
const emptyStateEl = document.getElementById("empty-state");
const resultsCountEl = document.getElementById("results-count");
const trackFiltersEl = document.getElementById("track-filters");
const difficultyFiltersEl = document.getElementById("difficulty-filters");
const resetBtn = document.getElementById("reset-filters-btn");
const emptyResetBtn = document.getElementById("empty-reset-btn");

const modalEl = document.getElementById("challenge-modal");
const modalCloseBtn = document.getElementById("modal-close-btn");
const modalDoneBtn = document.getElementById("modal-done-btn");

function getDifficultyBadgeClass(difficulty) {
    if (difficulty === "Beginner") return "diff-beginner";
    if (difficulty === "Intermediate") return "diff-intermediate";
    return "diff-int-adv";
}

function getFilteredChallenges() {
    return challengesData.filter((item) => {
        const trackMatches = state.track === "all" || item.track === state.track;
        const difficultyMatches = state.difficulty === "all" || item.difficulty === state.difficulty;
        return trackMatches && difficultyMatches;
    });
}

function syncPressedButtons(container, attrName, activeValue) {
    const buttons = container.querySelectorAll("button");
    buttons.forEach((btn) => {
        const isMatch = btn.dataset[attrName] === activeValue;
        btn.classList.toggle("active", isMatch);
        btn.setAttribute("aria-pressed", String(isMatch));
    });
}

function renderChallenges() {
    const filtered = getFilteredChallenges();
    syncPressedButtons(trackFiltersEl, "track", state.track);
    syncPressedButtons(difficultyFiltersEl, "difficulty", state.difficulty);

    resultsCountEl.textContent = `Showing ${filtered.length} of ${challengesData.length} challenges`;

    if (filtered.length === 0) {
        gridEl.innerHTML = "";
        emptyStateEl.hidden = false;
        return;
    }

    emptyStateEl.hidden = true;
    gridEl.innerHTML = filtered
        .map((challenge) => {
            const trackAccent = challenge.track === "Data Analytics" ? "card-cyan" : "card-indigo";
            const badgeClass = getDifficultyBadgeClass(challenge.difficulty);

            return `
                <article class="bento-card challenge-card ${trackAccent}">
                    <div>
                        <div class="task-card-header">
                            <div class="task-badges">
                                <span class="day-pill">${challenge.track}</span>
                                <span class="diff-badge ${badgeClass}">${challenge.difficulty}</span>
                            </div>
                            <span class="meta-chip">${challenge.estimatedTime}</span>
                        </div>
                        <h3>${challenge.title}</h3>
                        <p>${challenge.description}</p>
                        <div class="outcome-box">
                            <span class="outcome-label">Expected Outcome</span>
                            <p>${challenge.expectedOutcome}</p>
                        </div>
                    </div>
                    <div class="card-actions">
                        <button
                            type="button"
                            class="btn btn-cyan challenge-open-btn"
                            data-challenge-id="${challenge.id}"
                        >
                            View Challenge
                        </button>
                    </div>
                </article>
            `;
        })
        .join("");
}

function renderChips(listEl, items) {
    listEl.innerHTML = items.map((item) => `<li>${item}</li>`).join("");
}

function openChallengeModal(challengeId, triggerEl) {
    const challenge = challengesData.find((c) => c.id === challengeId);
    if (!challenge) return;

    state.activeChallengeId = challengeId;
    state.lastFocusedTrigger = triggerEl || null;

    document.getElementById("modal-track").textContent = challenge.track;
    const diffEl = document.getElementById("modal-difficulty");
    diffEl.textContent = challenge.difficulty;
    diffEl.className = `diff-badge ${getDifficultyBadgeClass(challenge.difficulty)}`;

    document.getElementById("modal-time").textContent = challenge.estimatedTime;
    document.getElementById("modal-title").textContent = challenge.title;
    document.getElementById("modal-description").textContent = challenge.description;
    document.getElementById("modal-objective").textContent = challenge.objective;
    document.getElementById("modal-deliverable").textContent = challenge.deliverable;
    document.getElementById("modal-outcome").textContent = challenge.expectedOutcome;

    renderChips(document.getElementById("modal-skills"), challenge.skills);
    renderChips(document.getElementById("modal-tools"), challenge.tools);

    modalEl.hidden = false;
    document.body.classList.add("modal-open");
    modalCloseBtn.focus();
}

function closeChallengeModal() {
    if (modalEl.hidden) return;
    modalEl.hidden = true;
    document.body.classList.remove("modal-open");
    state.activeChallengeId = null;

    if (state.lastFocusedTrigger && typeof state.lastFocusedTrigger.focus === "function") {
        state.lastFocusedTrigger.focus();
    }
    state.lastFocusedTrigger = null;
}

function resetFilters() {
    state.track = "all";
    state.difficulty = "all";
    renderChallenges();
}

trackFiltersEl.addEventListener("click", (event) => {
    const btn = event.target.closest("button[data-track]");
    if (!btn) return;
    state.track = btn.dataset.track;
    renderChallenges();
});

difficultyFiltersEl.addEventListener("click", (event) => {
    const btn = event.target.closest("button[data-difficulty]");
    if (!btn) return;
    state.difficulty = btn.dataset.difficulty;
    renderChallenges();
});

gridEl.addEventListener("click", (event) => {
    const btn = event.target.closest(".challenge-open-btn");
    if (!btn) return;
    openChallengeModal(btn.dataset.challengeId, btn);
});

resetBtn.addEventListener("click", resetFilters);
emptyResetBtn.addEventListener("click", resetFilters);

modalCloseBtn.addEventListener("click", closeChallengeModal);
modalDoneBtn.addEventListener("click", closeChallengeModal);

modalEl.addEventListener("click", (event) => {
    if (event.target === modalEl) {
        closeChallengeModal();
    }
});

document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !modalEl.hidden) {
        closeChallengeModal();
    }
});

renderChallenges();