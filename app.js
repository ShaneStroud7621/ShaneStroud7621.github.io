"use strict";

const STORAGE_KEY = "weekend-hiking-plans-v1";

const trails = [
    { id: "creekside-loop", name: "Creekside Loop", distanceMiles: 2.1, difficulty: "Easy", highlight: "Shaded water views" },
    { id: "meadow-mile", name: "Meadow Mile", distanceMiles: 3.2, difficulty: "Easy", highlight: "Open wildflower meadows" },
    { id: "ridge-view-path", name: "Ridge View Path", distanceMiles: 4.5, difficulty: "Moderate", highlight: "Wide valley overlook" },
    { id: "cedar-falls", name: "Cedar Falls", distanceMiles: 5.7, difficulty: "Moderate", highlight: "A forest waterfall" },
    { id: "pine-summit-route", name: "Pine Summit Route", distanceMiles: 6.8, difficulty: "Challenging", highlight: "High-elevation forest" }
];

const hikeForm = document.querySelector("#hike-form");
const formFeedback = document.querySelector("#form-feedback");
const hikeFields = {
    trailId: hikeForm.elements.trailId,
    name: hikeForm.elements.name,
    email: hikeForm.elements.email,
    date: hikeForm.elements.date,
    distance: hikeForm.elements.distance,
    difficulty: hikeForm.elements.difficulty,
    notes: hikeForm.elements.notes
};

let plans = loadPlans();
let hasSubmitted = false;
let pendingDelete = null;

function todayValue() {
    const today = new Date();
    return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
}

function createId() {
    if (window.crypto && typeof window.crypto.randomUUID === "function") {
        return window.crypto.randomUUID();
    }
    return `plan-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function isValidStoredPlan(plan) {
    return plan && typeof plan.id === "string"
        && typeof plan.name === "string"
        && typeof plan.email === "string"
        && typeof plan.date === "string"
        && Number.isFinite(plan.distanceMiles)
        && ["Easy", "Moderate", "Challenging"].includes(plan.difficulty)
        && typeof plan.notes === "string"
        && typeof plan.createdAt === "string";
}

function loadPlans() {
    try {
        const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
        return Array.isArray(parsed) ? parsed.filter(isValidStoredPlan) : [];
    } catch (error) {
        return [];
    }
}

function savePlans(nextPlans) {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(nextPlans));
        return true;
    } catch (error) {
        return false;
    }
}

function getFieldErrors() {
    const errors = {};
    const name = hikeFields.name.value.trim();
    const email = hikeFields.email.value.trim();
    const date = hikeFields.date.value;
    const distance = Number(hikeFields.distance.value);
    const difficulty = hikeFields.difficulty.value;
    const notes = hikeFields.notes.value;

    if (name.length < 2) errors.name = "Name must contain at least two characters.";
    if (!email) {
        errors.email = "Enter your email address.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        errors.email = "Enter a valid email address.";
    }
    if (!date) {
        errors.date = "Choose a hike date.";
    } else if (date < todayValue()) {
        errors.date = "Choose today or a future date.";
    }
    if (!hikeFields.distance.value) {
        errors.distance = "Enter an expected distance.";
    } else if (!Number.isFinite(distance) || distance < 0.1 || distance > 20) {
        errors.distance = "Distance must be between 0.1 and 20 miles.";
    } else if (difficulty === "Challenging" && distance < 4.5) {
        errors.distance = "A challenging hike must be at least 4.5 miles.";
    }
    if (!["Easy", "Moderate", "Challenging"].includes(difficulty)) {
        errors.difficulty = "Choose a trail difficulty.";
    }
    if (notes.length > 300) errors.notes = "Notes cannot exceed 300 characters.";
    return errors;
}

function showFieldErrors(errors) {
    for (const [name, field] of Object.entries(hikeFields)) {
        const errorElement = document.querySelector(`#${name}-error`);
        if (!errorElement) continue;
        errorElement.textContent = errors[name] || "";
        field.setAttribute("aria-invalid", String(Boolean(errors[name])));
    }
}

function formatDate(dateString) {
    const date = new Date(`${dateString}T00:00:00`);
    return Number.isNaN(date.getTime()) ? dateString : new Intl.DateTimeFormat(undefined, {
        year: "numeric", month: "short", day: "numeric"
    }).format(date);
}

function escapeHtml(value) {
    const element = document.createElement("span");
    element.textContent = value;
    return element.innerHTML;
}

function renderTrails(filteredTrails = trails) {
    const trailList = document.querySelector("#trail-list");
    if (!filteredTrails.length) {
        trailList.innerHTML = '<p class="empty-state">No matching trails</p>';
        return;
    }
    trailList.innerHTML = filteredTrails.map(trail => `
        <article class="trail-card">
            <div>
                <span class="difficulty difficulty-${trail.difficulty.toLowerCase()}">${escapeHtml(trail.difficulty)}</span>
                <h3>${escapeHtml(trail.name)}</h3>
            </div>
            <p class="trail-distance">${trail.distanceMiles.toFixed(1)} miles</p>
            <p>${escapeHtml(trail.highlight)}</p>
            <button type="button" class="secondary-button choose-trail" data-trail-id="${trail.id}">Plan this trail</button>
        </article>
    `).join("");
}

function renderPlans() {
    const plansList = document.querySelector("#plans-list");
    const savedCount = document.querySelector("#saved-count");
    const clearAllButton = document.querySelector("#clear-all-plans");
    savedCount.textContent = plans.length;
    savedCount.setAttribute("aria-label", `${plans.length} saved ${plans.length === 1 ? "plan" : "plans"}`);
    clearAllButton.hidden = plans.length === 0;

    if (!plans.length) {
        plansList.innerHTML = '<div class="empty-state"><strong>No saved hikes yet.</strong><p>Use the hike form to save your first plan.</p></div>';
        return;
    }

    plansList.innerHTML = `<div class="plan-grid">${plans.map(plan => {
        const trail = trails.find(item => item.id === plan.trailId);
        const notesSummary = plan.notes ? (plan.notes.length > 80 ? `${plan.notes.slice(0, 80)}...` : plan.notes) : "No notes";
        return `
            <article class="plan-card">
                <div>
                    <span class="difficulty difficulty-${plan.difficulty.toLowerCase()}">${escapeHtml(plan.difficulty)}</span>
                    <h3>${escapeHtml(trail ? trail.name : `${plan.name}'s hike`)}</h3>
                </div>
                <dl>
                    <div><dt>Date</dt><dd>${formatDate(plan.date)}</dd></div>
                    <div><dt>Distance</dt><dd>${plan.distanceMiles.toFixed(1)} miles</dd></div>
                </dl>
                <p class="notes-summary">${escapeHtml(notesSummary)}</p>
                <div class="plan-actions">
                    <button type="button" class="secondary-button view-plan" data-plan-id="${plan.id}">View details</button>
                    <button type="button" class="danger-text delete-plan" data-plan-id="${plan.id}">Delete</button>
                </div>
            </article>
        `;
    }).join("")}</div>`;
}

function setupTrailOptions() {
    const trailSelect = hikeFields.trailId;
    trailSelect.insertAdjacentHTML("beforeend", trails.map(trail =>
        `<option value="${trail.id}">${escapeHtml(trail.name)} - ${trail.distanceMiles.toFixed(1)} miles</option>`
    ).join(""));
}

function chooseTrail(trailId) {
    const trail = trails.find(item => item.id === trailId);
    if (!trail) return;
    hikeFields.trailId.value = trail.id;
    hikeFields.distance.value = trail.distanceMiles;
    hikeFields.difficulty.value = trail.difficulty;
    if (hasSubmitted) showFieldErrors(getFieldErrors());
    document.querySelector("#plan").scrollIntoView({ behavior: "smooth", block: "start" });
    hikeFields.name.focus({ preventScroll: true });
}

document.querySelector("#apply-trail-filters").addEventListener("click", () => {
    const difficulty = document.querySelector("#difficulty-filter").value;
    const distanceInput = document.querySelector("#distance-filter");
    const maxDistance = distanceInput.value ? Number(distanceInput.value) : null;
    const feedback = document.querySelector("#filter-feedback");

    if (maxDistance !== null && (!Number.isFinite(maxDistance) || maxDistance <= 0)) {
        distanceInput.setAttribute("aria-invalid", "true");
        feedback.textContent = "Maximum distance must be a positive number.";
        feedback.className = "filter-feedback is-error";
        return;
    }
    distanceInput.setAttribute("aria-invalid", "false");
    feedback.className = "filter-feedback";

    const filtered = trails.filter(trail =>
        (difficulty === "All" || trail.difficulty === difficulty)
        && (maxDistance === null || trail.distanceMiles <= maxDistance)
    );
    const count = filtered.length;
    feedback.textContent = `${count} matching ${count === 1 ? "trail" : "trails"}`;
    renderTrails(filtered);
});

document.querySelector("#clear-trail-filters").addEventListener("click", () => {
    document.querySelector("#difficulty-filter").value = "All";
    document.querySelector("#distance-filter").value = "";
    document.querySelector("#distance-filter").setAttribute("aria-invalid", "false");
    document.querySelector("#filter-feedback").textContent = "";
    renderTrails();
});

document.querySelector("#trail-list").addEventListener("click", event => {
    const button = event.target.closest(".choose-trail");
    if (button) chooseTrail(button.dataset.trailId);
});

hikeFields.trailId.addEventListener("change", () => {
    if (hikeFields.trailId.value) chooseTrail(hikeFields.trailId.value);
});

hikeFields.notes.addEventListener("input", () => {
    document.querySelector("#notes-count").textContent = `${hikeFields.notes.value.length} / 300`;
});

hikeForm.addEventListener("input", () => {
    if (!hasSubmitted) return;
    showFieldErrors(getFieldErrors());
});

hikeForm.addEventListener("change", () => {
    if (!hasSubmitted) return;
    showFieldErrors(getFieldErrors());
});

hikeForm.addEventListener("submit", event => {
    event.preventDefault();
    hasSubmitted = true;
    const errors = getFieldErrors();
    showFieldErrors(errors);

    if (Object.keys(errors).length) {
        formFeedback.textContent = "Please correct the highlighted fields before saving.";
        formFeedback.classList.add("is-error");
        hikeForm.querySelector("[aria-invalid='true']").focus();
        return;
    }

    const plan = {
        id: createId(),
        trailId: hikeFields.trailId.value || null,
        name: hikeFields.name.value.trim(),
        email: hikeFields.email.value.trim(),
        date: hikeFields.date.value,
        distanceMiles: Number(hikeFields.distance.value),
        difficulty: hikeFields.difficulty.value,
        notes: hikeFields.notes.value.trim(),
        createdAt: new Date().toISOString()
    };

    const nextPlans = [plan, ...plans];
    if (!savePlans(nextPlans)) {
        formFeedback.textContent = "This browser could not save the plan. Check browser storage settings and try again.";
        formFeedback.classList.add("is-error");
        return;
    }

    plans = nextPlans;
    renderPlans();
    formFeedback.textContent = `Plan saved for ${plan.name}. Find it in Saved Plans.`;
    formFeedback.classList.remove("is-error");
    hikeForm.reset();
    document.querySelector("#notes-count").textContent = "0 / 300";
    showFieldErrors({});
    hasSubmitted = false;
});

document.querySelector("#plans-list").addEventListener("click", event => {
    const viewButton = event.target.closest(".view-plan");
    const deleteButton = event.target.closest(".delete-plan");

    if (viewButton) {
        const plan = plans.find(item => item.id === viewButton.dataset.planId);
        if (!plan) return;
        const trail = trails.find(item => item.id === plan.trailId);
        document.querySelector("#plan-dialog-content").innerHTML = `
            <dl class="detail-list">
                <div><dt>Hiker</dt><dd>${escapeHtml(plan.name)}</dd></div>
                <div><dt>Email</dt><dd>${escapeHtml(plan.email)}</dd></div>
                <div><dt>Trail</dt><dd>${escapeHtml(trail ? trail.name : "Custom hike")}</dd></div>
                <div><dt>Date</dt><dd>${formatDate(plan.date)}</dd></div>
                <div><dt>Distance</dt><dd>${plan.distanceMiles.toFixed(1)} miles</dd></div>
                <div><dt>Difficulty</dt><dd>${escapeHtml(plan.difficulty)}</dd></div>
                <div><dt>Notes</dt><dd>${escapeHtml(plan.notes || "None")}</dd></div>
                <div><dt>Created</dt><dd>${new Date(plan.createdAt).toLocaleString()}</dd></div>
            </dl>
        `;
        document.querySelector("#plan-dialog").showModal();
    }

    if (deleteButton) {
        pendingDelete = { type: "one", id: deleteButton.dataset.planId };
        const plan = plans.find(item => item.id === pendingDelete.id);
        document.querySelector("#confirm-dialog-message").textContent =
            `Permanently delete the saved plan for ${plan ? formatDate(plan.date) : "this hike"}?`;
        document.querySelector("#confirm-dialog").showModal();
    }
});

document.querySelector("#clear-all-plans").addEventListener("click", () => {
    pendingDelete = { type: "all" };
    document.querySelector("#confirm-dialog-message").textContent =
        "Permanently delete all saved hike plans?";
    document.querySelector("#confirm-dialog").showModal();
});

document.querySelector("#confirm-cancel").addEventListener("click", () => {
    pendingDelete = null;
    document.querySelector("#confirm-dialog").close();
});

document.querySelector("#confirm-delete").addEventListener("click", () => {
    if (!pendingDelete) return;
    plans = pendingDelete.type === "all"
        ? []
        : plans.filter(plan => plan.id !== pendingDelete.id);
    savePlans(plans);
    renderPlans();
    pendingDelete = null;
    document.querySelector("#confirm-dialog").close();
});

document.querySelectorAll("[data-close-dialog]").forEach(button => {
    button.addEventListener("click", () => button.closest("dialog").close());
});

document.querySelector("#hike-date").min = todayValue();
setupTrailOptions();
renderTrails();
renderPlans();
