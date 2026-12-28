(function () {
  "use strict";

  const list = document.getElementById("task-list");
  const search = document.getElementById("task-search");
  const statusNode = document.getElementById("backend-status");
  const modal = document.getElementById("task-modal");
  let tasks = [];

  function setConnection(connected) {
    statusNode.classList.toggle("offline", !connected);
    statusNode.querySelector("span:last-child").textContent = `Backend Status: ${connected ? "Connected" : "Offline"}`;
  }

  function summary() {
    const completed = tasks.filter((task) => task.status === "Completed").length;
    const total = tasks.length;
    const remaining = total - completed;
    const percent = total ? Math.round((completed / total) * 100) : 0;
    document.getElementById("total-count").textContent = total;
    document.getElementById("completed-count").textContent = completed;
    document.getElementById("remaining-count").textContent = remaining;
    document.getElementById("progress-value").textContent = `${percent}%`;
    document.getElementById("progress-label").textContent = `${completed} of ${total} tasks completed`;
    document.getElementById("progress-bar").style.width = `${percent}%`;
    document.querySelector(".progress-track").setAttribute("aria-valuenow", percent);
    document.getElementById("completed-caption").textContent = `${completed} completed`;
    document.getElementById("remaining-caption").textContent = `${remaining} remaining`;
  }

  function render() {
    const query = search.value.trim().toLowerCase();
    const visible = tasks.filter((task) => `${task.id} ${task.title} ${task.description} ${task.status}`.toLowerCase().includes(query));
    document.getElementById("task-count").textContent = visible.length;
    if (!visible.length) {
      list.innerHTML = '<div class="empty-state">No matching results found.</div>';
      return;
    }
    list.innerHTML = visible.map((task) => `
      <article class="task-card bento-card">
        <div class="task-number">0${TechBridge.escapeHtml(task.id)}</div>
        <div class="task-copy"><p class="eyebrow">TASK ${TechBridge.escapeHtml(task.id)} · DAY ${TechBridge.escapeHtml(task.day)}</p><h3>${TechBridge.escapeHtml(task.title)}</h3><p>${TechBridge.escapeHtml(task.description)}</p></div>
        <span class="status-badge status-${task.status.toLowerCase().replace(/\s+/g, "-")}">${TechBridge.escapeHtml(task.status)}</span>
        <div class="task-actions"><button class="text-button view-task" id="view-task-${TechBridge.escapeHtml(task.id)}" data-id="${TechBridge.escapeHtml(task.id)}">View Task <span>↗</span></button><button class="button button-small cycle-status" data-id="${TechBridge.escapeHtml(task.id)}">Update status</button></div>
      </article>`).join("");
  }

  function showError() {
    list.innerHTML = '<div class="error-state"><strong>Unable to load tasks. Please try again.</strong><button class="button button-small retry-tasks" type="button">Retry</button></div>';
    list.querySelector(".retry-tasks").addEventListener("click", loadTasks);
  }

  async function loadTasks() {
    list.innerHTML = '<div class="loading-state"><span class="spinner"></span>Loading tasks...</div>';
    try {
      tasks = await TechBridge.get("/tasks");
      setConnection(true);
      summary();
      render();
    } catch (error) {
      setConnection(false);
      showError();
    }
  }

  async function showTask(id, trigger) {
    try {
      const task = await TechBridge.get(`/tasks/${encodeURIComponent(id)}`);
      document.getElementById("task-modal-meta").textContent = `TASK ${task.id} · DAY ${task.day} · ${task.status.toUpperCase()}`;
      document.getElementById("task-modal-title").textContent = task.title;
      document.getElementById("task-modal-description").textContent = task.description;
      document.getElementById("task-modal-deliverables").innerHTML = `<h3>Deliverables</h3><ul>${(task.deliverables || []).map((item) => `<li>${TechBridge.escapeHtml(item)}</li>`).join("")}</ul>`;
      document.getElementById("task-modal-tip").textContent = `TIP  ${task.tip || "Keep moving forward, one milestone at a time."}`;
      document.getElementById("task-modal-error").hidden = true;
      TechBridge.openModal(modal, trigger);
    } catch (error) {
      document.getElementById("task-modal-title").textContent = "Task details unavailable";
      document.getElementById("task-modal-description").textContent = "";
      document.getElementById("task-modal-error").textContent = "Unable to load task details. Please try again.";
      document.getElementById("task-modal-error").hidden = false;
      TechBridge.openModal(modal, trigger);
    }
  }

  async function cycleStatus(id, button) {
    const task = tasks.find((item) => String(item.id) === String(id));
    const states = ["Not Started", "In Progress", "Completed"];
    const next = states[(states.indexOf(task.status) + 1) % states.length];
    button.disabled = true;
    try {
      const updated = await TechBridge.put(`/tasks/${encodeURIComponent(id)}`, { status: next });
      tasks = tasks.map((item) => String(item.id) === String(id) ? updated : item);
      summary();
      render();
    } catch (error) {
      button.textContent = "Update failed — retry";
      button.disabled = false;
    }
  }

  list.addEventListener("click", function (event) {
    const viewButton = event.target.closest(".view-task");
    const statusButton = event.target.closest(".cycle-status");
    if (viewButton) showTask(viewButton.dataset.id, viewButton);
    if (statusButton) cycleStatus(statusButton.dataset.id, statusButton);
  });
  search.addEventListener("input", render);
  modal.querySelector(".modal-close").addEventListener("click", () => TechBridge.closeModal(modal));
  modal.addEventListener("click", (event) => { if (event.target === modal) TechBridge.closeModal(modal); });
  loadTasks();
})();
