const API_BASE_URL = "http://localhost:3000/api";
const LOAD_ERROR_MESSAGE = "Unable to load tasks. Please check your connection or try again.";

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
        summary: "Backend development handles business logic, file/database persistence, and APIs—connecting to the frontend over HTTP/JSON so UI state stays persistent.",
        usecase: "This dashboard uses Node.js and Express.js with GET and PUT endpoints backed by data/tasks.json.",
        highlights: ["Node.js / Express.js", "REST / JSON", "GET & PUT", "CORS Enabled"]
    }
};

const state = {
    tasks: [],
    statusFilter: "All",
    activeTech: "nextjs",
    modalTaskId: null,
    lastFocusedBtn: null,
    isLoading: false,
    apiConnected: false,
    errorMessage: "",
    updatingIds: new Set()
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

const backendStatusBadge = document.getElementById("backend-status-badge");
const backendStatusText = document.getElementById("backend-status-text");
const refreshApiBtn = document.getElementById("refresh-api-btn");
const apiFeedbackEl = document.getElementById("api-feedback");
const apiFeedbackText = document.getElementById("api-feedback-text");
const apiRetryBtn = document.getElementById("api-retry-btn");

const techTabsEl = document.getElementById("tech-tabs");
const techTitleEl = document.getElementById("tech-title");
const techSummaryEl = document.getElementById("tech-summary");
const techUsecaseEl = document.getElementById("tech-usecase");
const techHighlightsEl = document.getElementById("tech-highlights");

const modalEl = document.getElementById("task-modal");
const modalCloseBtn = document.getElementById("task-modal-close");
const modalDoneBtn = document.getElementById("task-modal-done-btn");
const modalToggleBtn = document.getElementById("task-modal-toggle-btn");

function escapeHtml(value) {
    return String(value ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

function getStatusBadgeClass(status) {
    if (status === "Completed") return "status-done";
    if (status === "In Progress") return "status-active";
    return "status-soon";
}

function setBackendStatus(mode) {
    backendStatusBadge.classList.remove("is-loading", "is-connected", "is-offline");

    if (mode === "connected") {
        state.apiConnected = true;
        backendStatusBadge.classList.add("is-connected");
        backendStatusText.textContent = "Backend Status: Connected";
    } else if (mode === "offline") {
        state.apiConnected = false;
        backendStatusBadge.classList.add("is-offline");
        backendStatusText.textContent = "Backend Status: Offline";
    } else {
        backendStatusBadge.classList.add("is-loading");
        backendStatusText.textContent = "Backend Status: Checking...";
    }
}

function showFeedback(message, { isError = false, showRetry = false } = {}) {
    if (!message) {
        apiFeedbackEl.hidden = true;
        apiFeedbackText.textContent = "";
        apiRetryBtn.hidden = true;
        return;
    }

    apiFeedbackEl.hidden = false;
    apiFeedbackEl.classList.toggle("is-error", isError);
    apiFeedbackText.textContent = message;
    apiRetryBtn.hidden = !showRetry;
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
    statusLabelEl.textContent = total > 0 && completed === total ? "Completed" : "In Progress";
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

    if (state.isLoading) {
        gridEl.innerHTML = `<div class="api-state-card">Loading tasks...</div>`;
        return;
    }

    if (state.errorMessage && state.tasks.length === 0) {
        gridEl.innerHTML = `
            <div class="api-state-card is-error">
                <p>${escapeHtml(state.errorMessage)}</p>
                <button type="button" class="btn btn-cyan btn-sm inline-retry-btn">Retry</button>
            </div>
        `;
        return;
    }

    const filtered = state.statusFilter === "All"
        ? state.tasks
        : state.tasks.filter((t) => t.status === state.statusFilter);

    if (filtered.length === 0) {
        gridEl.innerHTML = `<div class="empty-state"><h3>No ${escapeHtml(state.statusFilter.toLowerCase())} tasks</h3><p>Switch back to <strong>All</strong> to view every milestone.</p></div>`;
        return;
    }

    gridEl.innerHTML = filtered
        .map((task) => {
            const id = Number(task.id);
            const isCompleted = task.status === "Completed";
            const badgeClass = getStatusBadgeClass(task.status);
            const borderClass = task.status === "In Progress" ? "card-active-border" : "";
            const toggleLabel = isCompleted ? "Reopen Task" : "Mark as Completed";
            const isBusy = state.updatingIds.has(id);

            return `
                <article class="bento-card dash-task-card ${borderClass}">
                    <div>
                        <div class="task-card-header">
                            <div class="task-badges">
                                <span class="day-pill">Task ${escapeHtml(id)} &bull; Day ${escapeHtml(task.day)}</span>
                                <span class="task-status ${badgeClass}">${escapeHtml(task.status)}</span>
                            </div>
                        </div>
                        <h3>${escapeHtml(task.title)}</h3>
                        <p>${escapeHtml(task.description)}</p>
                    </div>
                    <div class="dash-card-actions">
                        <button type="button" class="btn btn-ghost btn-sm view-task-btn" data-task="${id}">View Task</button>
                        <button
                            type="button"
                            class="btn ${isCompleted ? "btn-ghost" : "btn-cyan"} btn-sm toggle-task-btn"
                            data-task="${id}"
                            ${isBusy ? "disabled" : ""}
                        >
                            ${isBusy ? "Saving..." : toggleLabel}
                        </button>
                    </div>
                </article>
            `;
        })
        .join("");
}

async function loadTasks() {
    state.isLoading = true;
    state.errorMessage = "";
    refreshApiBtn.disabled = true;
    setBackendStatus("loading");
    showFeedback("");
    renderTasks();

    try {
        const response = await fetch(`${API_BASE_URL}/tasks`);
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }
        const data = await response.json();
        if (!Array.isArray(data)) {
            throw new Error("Unexpected API payload");
        }

        state.tasks = data;
        state.errorMessage = "";
        setBackendStatus("connected");
    } catch {
        state.tasks = [];
        state.errorMessage = LOAD_ERROR_MESSAGE;
        setBackendStatus("offline");
        showFeedback(LOAD_ERROR_MESSAGE, { isError: true, showRetry: true });
    } finally {
        state.isLoading = false;
        refreshApiBtn.disabled = false;
        renderTasks();
    }
}

async function updateTaskStatus(taskId, nextStatus) {
    if (state.updatingIds.has(taskId)) return;

    state.updatingIds.add(taskId);
    renderTasks();
    if (!modalEl.hidden && state.modalTaskId === taskId) {
        modalToggleBtn.disabled = true;
        modalToggleBtn.textContent = "Saving...";
    }

    try {
        const response = await fetch(`${API_BASE_URL}/tasks/${taskId}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ status: nextStatus })
        });

        const payload = await response.json().catch(() => ({}));
        if (!response.ok) {
            throw new Error(payload.error || `Request failed (${response.status})`);
        }

        const index = state.tasks.findIndex((t) => Number(t.id) === taskId);
        if (index !== -1) {
            state.tasks[index] = payload;
        }

        setBackendStatus("connected");
        showFeedback("");

        if (!modalEl.hidden && state.modalTaskId === taskId) {
            syncModalTask(payload);
        }
    } catch {
        setBackendStatus("offline");
        showFeedback(LOAD_ERROR_MESSAGE, { isError: true, showRetry: true });
        if (!modalEl.hidden && state.modalTaskId === taskId) {
            const current = state.tasks.find((t) => Number(t.id) === taskId);
            if (current) syncModalTask(current);
        }
    } finally {
        state.updatingIds.delete(taskId);
        modalToggleBtn.disabled = false;
        renderTasks();
    }
}

function syncModalTask(task) {
    const id = Number(task.id);
    document.getElementById("task-modal-day").textContent = `Task ${id} • Day ${task.day}`;
    const statusBadge = document.getElementById("task-modal-status");
    statusBadge.textContent = task.status;
    statusBadge.className = `task-status ${getStatusBadgeClass(task.status)}`;

    document.getElementById("task-modal-title").textContent = task.title;
    document.getElementById("task-modal-desc").textContent = task.description;
    document.getElementById("task-modal-deliverables").innerHTML = (task.deliverables || [])
        .map((d) => `<li>${escapeHtml(d)}</li>`)
        .join("");
    document.getElementById("task-modal-tip").textContent = task.tip || "";

    modalToggleBtn.textContent = task.status === "Completed" ? "Reopen Task" : "Mark as Completed";
    modalToggleBtn.disabled = state.updatingIds.has(id);
}

async function openTaskModal(taskId, triggerEl) {
    state.modalTaskId = taskId;
    state.lastFocusedBtn = triggerEl || null;

    document.getElementById("task-modal-day").textContent = `Task ${taskId}`;
    const statusBadge = document.getElementById("task-modal-status");
    statusBadge.textContent = "Loading...";
    statusBadge.className = "task-status status-soon";
    document.getElementById("task-modal-title").textContent = "Loading task details...";
    document.getElementById("task-modal-desc").textContent = "";
    document.getElementById("task-modal-deliverables").innerHTML = "";
    document.getElementById("task-modal-tip").textContent = "";
    modalToggleBtn.disabled = true;

    modalEl.hidden = false;
    document.body.classList.add("modal-open");
    modalCloseBtn.focus();

    try {
        const response = await fetch(`${API_BASE_URL}/tasks/${taskId}`);
        const payload = await response.json().catch(() => ({}));
        if (!response.ok) {
            throw new Error(payload.error || `HTTP ${response.status}`);
        }

        const index = state.tasks.findIndex((t) => Number(t.id) === taskId);
        if (index !== -1) state.tasks[index] = payload;

        setBackendStatus("connected");
        syncModalTask(payload);
    } catch {
        setBackendStatus("offline");
        document.getElementById("task-modal-title").textContent = "Unable to load task";
        document.getElementById("task-modal-desc").textContent = LOAD_ERROR_MESSAGE;
        statusBadge.textContent = "Offline";
        showFeedback(LOAD_ERROR_MESSAGE, { isError: true, showRetry: true });
    }
}

function closeTaskModal() {
    if (modalEl.hidden) return;
    modalEl.hidden = true;
    document.body.classList.remove("modal-open");
    state.modalTaskId = null;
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
    techHighlightsEl.innerHTML = info.highlights.map((h) => `<li>${escapeHtml(h)}</li>`).join("");
}

// Event Listeners
refreshApiBtn.addEventListener("click", loadTasks);
apiRetryBtn.addEventListener("click", loadTasks);

statusFiltersEl.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-status]");
    if (!btn) return;
    state.statusFilter = btn.dataset.status;
    renderTasks();
});

gridEl.addEventListener("click", (e) => {
    if (e.target.closest(".inline-retry-btn")) {
        loadTasks();
        return;
    }

    const viewBtn = e.target.closest(".view-task-btn");
    if (viewBtn) {
        openTaskModal(Number(viewBtn.dataset.task), viewBtn);
        return;
    }

    const toggleBtn = e.target.closest(".toggle-task-btn");
    if (toggleBtn) {
        const id = Number(toggleBtn.dataset.task);
        const task = state.tasks.find((t) => Number(t.id) === id);
        if (task) {
            updateTaskStatus(id, task.status === "Completed" ? "In Progress" : "Completed");
        }
    }
});

techTabsEl.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-tech]");
    if (!btn) return;
    renderTechExplorer(btn.dataset.tech);
});

modalToggleBtn.addEventListener("click", () => {
    if (state.modalTaskId === null) return;
    const task = state.tasks.find((t) => Number(t.id) === state.modalTaskId);
    if (task) {
        updateTaskStatus(Number(task.id), task.status === "Completed" ? "In Progress" : "Completed");
    }
});

modalCloseBtn.addEventListener("click", closeTaskModal);
modalDoneBtn.addEventListener("click", closeTaskModal);
modalEl.addEventListener("click", (e) => {
    if (e.target === modalEl) closeTaskModal();
});
document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !modalEl.hidden) closeTaskModal();
});

renderTechExplorer(state.activeTech);
loadTasks();
