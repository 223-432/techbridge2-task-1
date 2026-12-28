(function () {
  "use strict";

  const list = document.getElementById("challenge-list");
  const search = document.getElementById("challenge-search");
  const trackFilter = document.getElementById("track-filter");
  const difficultyFilter = document.getElementById("difficulty-filter");
  const modal = document.getElementById("challenge-modal");
  let challenges = [];

  function render() {
    const query = search.value.trim().toLowerCase();
    const track = trackFilter.value;
    const difficulty = difficultyFilter.value;
    const visible = challenges.filter((challenge) => {
      const matchesQuery = `${challenge.title} ${challenge.description} ${challenge.track} ${challenge.difficulty}`.toLowerCase().includes(query);
      return matchesQuery && (track === "All" || challenge.track === track) && (difficulty === "All" || challenge.difficulty === difficulty);
    });
    document.getElementById("challenge-count").textContent = visible.length;
    if (!visible.length) {
      list.innerHTML = '<div class="empty-state">No matching results found.</div>';
      return;
    }
    list.innerHTML = visible.map((challenge) => `
      <article class="challenge-card bento-card">
        <div class="challenge-card-top"><span class="track-chip">${TechBridge.escapeHtml(challenge.track === "Data Analytics" ? "DATA ANALYTICS" : "WEB DEVELOPMENT")}</span><span class="difficulty difficulty-${challenge.difficulty.toLowerCase()}">${TechBridge.escapeHtml(challenge.difficulty)}</span></div>
        <h3>${TechBridge.escapeHtml(challenge.title)}</h3><p>${TechBridge.escapeHtml(challenge.description)}</p>
        <div class="challenge-card-bottom"><span>◷ &nbsp;${TechBridge.escapeHtml(challenge.estimatedTime || "Self-paced")}</span><button class="text-button view-challenge" id="view-challenge-${TechBridge.escapeHtml(challenge.id)}" data-id="${TechBridge.escapeHtml(challenge.id)}">View Challenge <span>↗</span></button></div>
      </article>`).join("");
  }

  async function loadChallenges() {
    try {
      challenges = await TechBridge.get("/challenges");
      render();
    } catch (error) {
      list.innerHTML = '<div class="error-state"><strong>Unable to load challenges. Please try again.</strong><button class="button button-small retry-challenges" type="button">Retry</button></div>';
      list.querySelector(".retry-challenges").addEventListener("click", loadChallenges);
    }
  }

  async function showChallenge(id, trigger) {
    try {
      const challenge = await TechBridge.get(`/challenges/${encodeURIComponent(id)}`);
      document.getElementById("challenge-modal-meta").textContent = `${challenge.track.toUpperCase()} · ${challenge.difficulty.toUpperCase()} · ${challenge.estimatedTime || "SELF-PACED"}`;
      document.getElementById("challenge-modal-title").textContent = challenge.title;
      document.getElementById("challenge-modal-description").textContent = challenge.description;
      document.getElementById("challenge-modal-objective").textContent = challenge.objective || "Apply your skills to a practical brief.";
      document.getElementById("challenge-modal-outcome").textContent = challenge.expectedOutcome || "A finished project that demonstrates your learning.";
      document.getElementById("challenge-modal-deliverable").textContent = challenge.deliverable || "A completed project brief.";
      const tags = [...(challenge.skills || []), ...(challenge.tools || [])];
      document.getElementById("challenge-modal-tags").innerHTML = tags.map((tag) => `<span class="tag">${TechBridge.escapeHtml(tag)}</span>`).join("");
      document.getElementById("challenge-modal-error").hidden = true;
      TechBridge.openModal(modal, trigger);
    } catch (error) {
      document.getElementById("challenge-modal-title").textContent = "Challenge details unavailable";
      document.getElementById("challenge-modal-description").textContent = "";
      document.getElementById("challenge-modal-error").textContent = "Unable to load challenge details. Please try again.";
      document.getElementById("challenge-modal-error").hidden = false;
      TechBridge.openModal(modal, trigger);
    }
  }

  list.addEventListener("click", function (event) {
    const button = event.target.closest(".view-challenge");
    if (button) showChallenge(button.dataset.id, button);
  });
  [search, trackFilter, difficultyFilter].forEach((control) => control.addEventListener(control === search ? "input" : "change", render));
  modal.querySelector(".modal-close").addEventListener("click", () => TechBridge.closeModal(modal));
  modal.addEventListener("click", (event) => { if (event.target === modal) TechBridge.closeModal(modal); });
  loadChallenges();
})();
