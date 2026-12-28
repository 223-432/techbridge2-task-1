(function () {
  "use strict";

  const localStaticServer = ["localhost", "127.0.0.1"].includes(window.location.hostname)
    && window.location.port !== ""
    && window.location.port !== "3000";
  const apiRoot = window.location.protocol === "file:" || localStaticServer
    ? "http://localhost:3000/api"
    : `${window.location.origin}/api`;

  async function request(path, options) {
    const response = await fetch(`${apiRoot}${path}`, {
      headers: { "Content-Type": "application/json" },
      ...options
    });
    const contentType = response.headers.get("content-type") || "";
    const body = contentType.includes("application/json") ? await response.json() : null;
    if (!response.ok) {
      throw new Error(body && body.error ? body.error : `Request failed (${response.status})`);
    }
    return body;
  }

  function escapeHtml(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, function (char) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char];
    });
  }

  function openModal(modal, trigger) {
    modal.hidden = false;
    modal.dataset.triggerId = trigger.id;
    modal.querySelector(".modal-close").focus();
    document.addEventListener("keydown", handleEscape);
  }

  function closeModal(modal) {
    if (modal.hidden) return;
    modal.hidden = true;
    document.removeEventListener("keydown", handleEscape);
    const trigger = document.getElementById(modal.dataset.triggerId);
    if (trigger) trigger.focus();
  }

  function handleEscape(event) {
    if (event.key === "Escape") {
      document.querySelectorAll(".modal-backdrop:not([hidden])").forEach(closeModal);
    }
  }

  function initTheme() {
    const saved = localStorage.getItem("techbridge-theme");
    if (saved === "light") document.documentElement.dataset.theme = "light";
    document.querySelectorAll(".theme-toggle").forEach(function (button) {
      button.addEventListener("click", function () {
        const light = document.documentElement.dataset.theme !== "light";
        document.documentElement.dataset.theme = light ? "light" : "dark";
        if (!light) delete document.documentElement.dataset.theme;
        localStorage.setItem("techbridge-theme", light ? "light" : "dark");
      });
    });
  }

  window.TechBridge = {
    get: (path) => request(path),
    put: (path, data) => request(path, { method: "PUT", body: JSON.stringify(data) }),
    escapeHtml,
    openModal,
    closeModal,
    initTheme
  };
  document.addEventListener("DOMContentLoaded", initTheme);
})();
