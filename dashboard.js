const STORAGE_KEY = "techbridge_task6_statuses_v1";

const DEFAULT_TASKS = [
    {
        number: 1,
        day: 1,
        title: "Build the TechBridge Homepage",
        description: "Responsive landing page with dark bento UI, header navigation, and program highlights.",
        status: "Completed",
        deliverables: ["Semantic HTML5 homepage", "Shared styles.css design tokens", "GitHub Pages deployment"],
        tip: "Verify mobile menu toggle and primary CTA links."
    },
    {
        number: 2,
        day: 4,
        title: "Build the TechBridge Programs Experience",
        description: "Dedicated programs overview presenting Data Analytics and Web Development tracks.",
        status: "Completed",
        deliverables: ["programs.html track breakdown", "Consistent header/footer links", "Mobile-friendly cards"],
        tip: "Confirm anchor links from index.html land cleanly."
    },
    {
        number: 3,
        day: 8,
        title: "Build the Internship Tasks Experience",
        description: "Static roadmap timeline outlining all 8 milestones and difficulty scaling.",
        status: "Completed",
        deliverables: ["tasks.html timeline layout", "Progression strip", "Responsive spacing"],
        tip: "Check contrast on day pills and status badges."
    },
    {
        number: 4,
        day: 11,
        title: "Build an Interactive Internship Roadmap",
        description: "Vanilla JS two-track switcher for Data Analytics and Web Development without reloads.",
        status: "Completed",
        deliverables: ["tasks.js track datasets", "Active track indicator", "Zero-refresh switching"],
        tip: "Confirm both tracks render all 8 items in order."
    },
    {
        number: 5,
        day: 15,
        title: "Build the TechBridge Challenge Hub",
        description: "Filterable challenge catalog with track/difficulty controls and detail modal.",
        status: "Completed",
        deliverables: ["challenges.html & challenges.js", "Combined filters + reset", "Accessible detail modal"],
        tip: "Test Escape key and focus return on modal close."
    },
    {
        number: 6,
        day: 19,
        title: "Build the TechBridge Intern Dashboard",
        description: "Interactive intern workspace with live progress bar, filters, task modal, and tech explorer.",
        status: "In Progress",
        deliverables: ["dashboard.html & dashboard.js", "localStorage progress sync", "Technology Explorer"],
        tip: "Toggle task statuses and confirm ratio + bar update together."
    },
    {
        number: 7,
        day: 22,
        title: "Build the Task Submission System",
        description: "Submission workflow for repository links, live URLs, screenshots, and developer notes.",
        status: "Not Started",
        deliverables: ["Submission form UI", "Pre-submit checklist", "History log"],
        tip: "Validate URL formats before enabling submit."
    },
    {
        number: 8,
        day: 26,
        title: "Build the Complete TechBridge Internship Platform",
        description: "Final integration, QA pass, navigation polish, and production release.",
        status: "Not Started",
        deliverables: ["Cross-page UX audit", "Clean repository state", "Final submission pack"],
        tip: "Run a fresh incognito check across mobile and desktop."
    }
];

const TECH_DATA = {
    nextjs: {
        title: "Next.js",
        summary: "Next.js is a React framework used to build full-featured web applications with server-side rendering, routing, API routes, and performance optimizations.",
        usecase: "Commonly used for marketing sites, SaaS apps, dashboards, and SEO-critical storefronts.",
        highlights: ["App Router", "SSR / SSG", "Image Optimization", "API Routes"]
    },
    vue: {
        title: "Vue.js",
        summary: "Vue.js is a progressive JavaScript framework known for gentle onboarding, reactive state, and clean single-file components.",
        usecase: "Developers use Vue for interactive widgets, internal tools, and fast-moving product interfaces.",
        highlights: ["Reactive State", "Single-File Components", "Composition API", "Lightweight"]
    },
    angular: {
        title: "Angular",
        summary: "Angular is a complete TypeScript-based front-end platform providing built-in routing, dependency injection, forms, and testing conventions.",
        usecase: "Commonly used in large enterprise organizations with strict architecture and multi-team codebases.",
        highlights: ["TypeScript-First", "Dependency Injection", "Strict Tooling", "Enterprise Scale"]
    },
    backend: {
        title: "Backend Development",
        summary: "Backend development handles authentication, business logic, database queries, and APIs—connecting to the frontend over HTTP/JSON so UI state stays secure and persistent.",
        usecase: "Popular options include Node.js, Express.js, Django, Flask, Laravel, and .NET.",
        highlights: ["Node.js / Express.js", "Django / Flask", "Laravel", ".NET"]
    }
};

function loadTasks() {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (!saved) return DEFAULT_TASKS.map((t) => ({ ...t }));
        const parsed = JSON.parse(saved);
        return DEFAULT_TASKS.map((base) => {
            const match = Array.isArray(parsed) ? parsed.find((item) => item.number === base.number) : null;
            const validStatuses = ["Completed", "In Progress", "Not Started"];
            const status = match && validStatuses.includes(match.status) ? match.status : base.status;
            return { ...base, status };
        });
    } catch {
        return DEFAULT_TASKS.map((t) => ({ ...t }));
    }
}

function saveTasks(tasks) {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks.map((t) => ({ number: t.number, status: t.status }))));
    } catch {
        // Ignore storage quota/privacy mode errors
    }
}

const state = {
    tasks: loadTasks(),
    statusFilter: "All",
    activeTech: "nextjs",
    modalTaskNumber: null,
    lastFocusedBtn: null
};

const gridEl = document.getElementById("dashboard-tasks-grid");
const statusFiltersEl = document.getElementById("status-filters");
const progressRatioEl = document.getElementById("progress-ratio");
const progressPercentEl = document.getElementById("progress-percent");
const progressFillEl = document.getElementById("progress-bar-fill");
const progressWrapEl = document.getElementById("progress-bar-wrap");
const completedTextEl = document.getElementById("completed-count-text");
const remainingTextEl = document.getElementById("remaining-count-text");
const statusLabelEl = document.getElementById("internship-status-label");
const resetBtn = document.getElementById("reset-progress-btn");

const techTabsEl = document.getElementById("tech-tabs");
const techTitleEl = document.getElementById("tech-title");
const techSummaryEl = document.getElementById("tech-summary");
const techUsecaseEl = document.getElementById("tech-usecase");
const techHighlightsEl = document.getElementById("tech-highlights");

const modalEl = document.getElementById("task-modal");
const modalCloseBtn = document.getElementById("task-modal-close");
const modalDoneBtn = document.getElementById("task-modal-done-btn");
const modalToggleBtn = document.getElementById("task-modal-toggle-btn");

function getStatusBadgeClass(status) {
    if (status === "Completed") return "status-done";
    if (status === "In Progress") return "status-active";
    return "status-soon";
}

function updateProgressUI() {
    const total = state.tasks.length;
    const completed = state.tasks.filter((t) => t.status === "Completed").length;
    const remaining = total - completed;
    const pct = total === 0 ? 0 : (completed / total) * 100;
    const formattedPct = Number.isInteger(pct) ? `${pct}%` : `${pct.toFixed(1)}%`;

    progressRatioEl.textContent = `${completed} / ${total} Tasks Completed`;
    progressPercentEl.textContent = formattedPct;
    progressFillEl.style.width = `${pct}%`;
    progressWrapEl.setAttribute("aria-valuenow", String(pct));

    completedTextEl.textContent = `${completed} Completed`;
    remainingTextEl.textContent = `${remaining} Remaining`;
    statusLabelEl.textContent = completed === total ? "Completed" : "In Progress";
}

function syncFilterButtons() {
    statusFiltersEl.querySelectorAll("button").forEach((btn) => {
        const active = btn.dataset.status === state.statusFilter;
        btn.classList.toggle("active", active);
        btn.setAttribute("aria-pressed", String(active));
    });
}

function renderTasks() {
    syncFilterButtons();
    updateProgressUI();

    const filtered = state.statusFilter === "All"
        ? state.tasks
        : state.tasks.filter((t) => t.status === state.statusFilter);

    if (filtered.length === 0) {
        gridEl.innerHTML = `<div class="empty-state"><h3>No ${state.statusFilter.toLowerCase()} tasks</h3><p>Switch back to <strong>All</strong> to view every milestone.</p></div>`;
        return;
    }

    gridEl.innerHTML = filtered
        .map((task) => {
            const isCompleted = task.status === "Completed";
            const badgeClass = getStatusBadgeClass(task.status);
            const borderClass = task.status === "In Progress" ? "card-active-border" : "";
            const toggleLabel = isCompleted ? "Reopen Task" : "Mark as Completed";

            return `
                <article class="bento-card dash-task-card ${borderClass}">
                    <div>
                        <div class="task-card-header">
                            <div class="task-badges">
                                <span class="day-pill">Task ${task.number} &bull; Day ${task.day}</span>
                                <span class="task-status ${badgeClass}">${task.status}</span>
                            </div>
                        </div>
                        <h3>${task.title}</h3>
                        <p>${task.description}</p>
                    </div>
                    <div class="dash-card-actions">
                        <button type="button" class="btn btn-ghost btn-sm view-task-btn" data-task="${task.number}">View Task</button>
                        <button
                            type="button"
                            class="btn ${isCompleted ? "btn-ghost" : "btn-cyan"} btn-sm toggle-task-btn"
                            data-task="${task.number}"
                        >
                            ${toggleLabel}
                        </button>
                    </div>
                </article>
            `;
        })
        .join("");
}

function setTaskCompleted(taskNumber, completed) {
    const task = state.tasks.find((t) => t.number === taskNumber);
    if (!task) return;
    task.status = completed ? "Completed" : "In Progress";
    saveTasks(state.tasks);
    renderTasks();
    if (!modalEl.hidden && state.modalTaskNumber === taskNumber) {
        syncModalTask(task);
    }
}

function syncModalTask(task) {
    document.getElementById("task-modal-day").textContent = `Task ${task.number} • Day ${task.day}`;
    const statusBadge = document.getElementById("task-modal-status");
    statusBadge.textContent = task.status;
    statusBadge.className = `task-status ${getStatusBadgeClass(task.status)}`;

    document.getElementById("task-modal-title").textContent = task.title;
    document.getElementById("task-modal-desc").textContent = task.description;
    document.getElementById("task-modal-deliverables").innerHTML = task.deliverables.map((d) => `<li>${d}</li>`).join("");
    document.getElementById("task-modal-tip").textContent = task.tip;

    const isCompleted = task.status === "Completed";
    modalToggleBtn.textContent = isCompleted ? "Mark as In Progress" : "Mark as Completed";
}

function openTaskModal(taskNumber, triggerEl) {
    const task = state.tasks.find((t) => t.number === taskNumber);
    if (!task) return;
    state.modalTaskNumber = taskNumber;
    state.lastFocusedBtn = triggerEl || null;
    syncModalTask(task);
    modalEl.hidden = false;
    document.body.classList.add("modal-open");
    modalCloseBtn.focus();
}

function closeTaskModal() {
    if (modalEl.hidden) return;
    modalEl.hidden = true;
    document.body.classList.remove("modal-open");
    state.modalTaskNumber = null;
    if (state.lastFocusedBtn && typeof state.lastFocusedBtn.focus === "function") {
        state.lastFocusedBtn.focus();
    }
    state.lastFocusedBtn = null;
}

function renderTechExplorer(key) {
    const info = TECH_DATA[key] || TECH_DATA.nextjs;
    state.activeTech = key;

    techTabsEl.querySelectorAll("button").forEach((btn) => {
        const active = btn.dataset.tech === key;
        btn.classList.toggle("active", active);
        btn.setAttribute("aria-pressed", String(active));
    });

    techTitleEl.textContent = info.title;
    techSummaryEl.textContent = info.summary;
    techUsecaseEl.textContent = info.usecase;
    techHighlightsEl.innerHTML = info.highlights.map((h) => `<li>${h}</li>`).join("");
}

statusFiltersEl.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-status]");
    if (!btn) return;
    state.statusFilter = btn.dataset.status;
    renderTasks();
});

gridEl.addEventListener("click", (e) => {
    const viewBtn = e.target.closest(".view-task-btn");
    if (viewBtn) {
        openTaskModal(Number(viewBtn.dataset.task), viewBtn);
        return;
    }
    const toggleBtn = e.target.closest(".toggle-task-btn");
    if (toggleBtn) {
        const num = Number(toggleBtn.dataset.task);
        const task = state.tasks.find((t) => t.number === num);
        if (task) setTaskCompleted(num, task.status !== "Completed");
    }
});

resetBtn.addEventListener("click", () => {
    localStorage.removeItem(STORAGE_KEY);
    state.tasks = DEFAULT_TASKS.map((t) => ({ ...t }));
    renderTasks();
});

techTabsEl.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-tech]");
    if (!btn) return;
    renderTechExplorer(btn.dataset.tech);
});

modalToggleBtn.addEventListener("click", () => {
    if (state.modalTaskNumber === null) return;
    const task = state.tasks.find((t) => t.number === state.modalTaskNumber);
    if (task) setTaskCompleted(task.number, task.status !== "Completed");
});

modalCloseBtn.addEventListener("click", closeTaskModal);
modalDoneBtn.addEventListener("click", closeTaskModal);
modalEl.addEventListener("click", (e) => {
    if (e.target === modalEl) closeTaskModal();
});
document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !modalEl.hidden) closeTaskModal();
});

renderTasks();
renderTechExplorer(state.activeTech);