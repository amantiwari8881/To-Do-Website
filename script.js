// ==========================================
// 1. LOCALSTORAGE & TASK DATA MODEL
// ==========================================
const STORAGE_KEY = "plannix_tasks_v1";

const defaultTasks = [
    {
        id: 1,
        title: "Finish project report",
        category: "Work",
        schedule: "Today",
        priority: "High",
        completed: false
    },
    {
        id: 2,
        title: "Buy groceries",
        category: "Personal",
        schedule: "Today",
        priority: "Medium",
        completed: false
    },
    {
        id: 3,
        title: "Morning workout",
        category: "Health",
        schedule: "Today",
        priority: "Low",
        completed: true
    },
    {
        id: 4,
        title: "Study for exam",
        category: "Study",
        schedule: "Upcoming",
        dateLabel: "Tomorrow",
        priority: "High",
        completed: false
    }
];

const categoryIcons = {
    Work: "briefcase",
    Personal: "shopping-cart",
    Health: "heart",
    Study: "book-open"
};

const priorityStyles = {
    High: "bg-rose-50 text-rose-600",
    Medium: "bg-amber-50 text-amber-600",
    Low: "bg-emerald-50 text-emerald-600"
};

function saveTasks(tasksToSave) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasksToSave));
}

function loadTasks() {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) {
        saveTasks(defaultTasks);
        return [...defaultTasks];
    }

    try {
        const parsed = JSON.parse(saved);
        return Array.isArray(parsed) ? parsed : [...defaultTasks];
    } catch (error) {
        console.error("Failed to parse tasks from localStorage:", error);
        return [...defaultTasks];
    }
}

let tasks = loadTasks();

// ==========================================
// 2. RENDERING & LIVE STATS
// ==========================================

// Prevent broken HTML or script injection from user-entered text
function escapeHtml(text) {
    const div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML;
}

function renderTasks(taskList = tasks) {
    const container = document.getElementById("task-list-container");
    if (!container) return;

    if (taskList.length === 0) {
        container.innerHTML = `
            <div class="bg-white p-8 rounded-xl border border-slate-200/80 text-center">
                <p class="text-sm font-semibold text-slate-700">No tasks found</p>
                <p class="text-xs text-slate-500 mt-1">Try changing your filter or add a new task.</p>
            </div>
        `;
        if (window.lucide) lucide.createIcons();
        return;
    }

    container.innerHTML = taskList.map((task) => {
        const iconName = categoryIcons[task.category] || "tag";
        const badgeStyle = priorityStyles[task.priority] || "bg-slate-100 text-slate-600";
        const dateText = task.dateLabel || task.schedule || "Today";

        const checkboxHtml = task.completed
            ? `<button type="button" data-action="toggle" data-id="${task.id}" aria-label="Mark task incomplete"
                    class="mt-0.5 w-5 h-5 rounded-md bg-blue-600 text-white flex items-center justify-center shrink-0 transition">
                    <i data-lucide="check" class="w-3.5 h-3.5"></i>
               </button>`
            : `<button type="button" data-action="toggle" data-id="${task.id}" aria-label="Mark task complete"
                    class="mt-0.5 w-5 h-5 rounded-md border-2 border-slate-300 flex items-center justify-center hover:border-blue-600 transition shrink-0">
               </button>`;

        const titleClass = task.completed
            ? "text-sm font-semibold text-slate-400 line-through"
            : "text-sm font-semibold text-slate-900";

        const metaClass = task.completed
            ? "flex items-center gap-3 text-xs text-slate-400 mt-1"
            : "flex items-center gap-3 text-xs text-slate-500 mt-1";

        return `
            <div data-task-id="${task.id}" class="bg-white p-4 rounded-xl border border-slate-200/80 flex items-center justify-between gap-4 hover:shadow-sm transition">
                <div class="flex items-start gap-3.5">
                    ${checkboxHtml}
                    <div>
                        <h3 class="${titleClass}">${escapeHtml(task.title)}</h3>
                        <div class="${metaClass}">
                            <span class="flex items-center gap-1">
                                <i data-lucide="${iconName}" class="w-3.5 h-3.5"></i>
                                ${escapeHtml(task.category)}
                            </span>
                            <span class="flex items-center gap-1">
                                <i data-lucide="calendar" class="w-3.5 h-3.5"></i>
                                ${escapeHtml(dateText)}
                            </span>
                        </div>
                    </div>
                </div>

                <div class="flex items-center gap-3 shrink-0">
                    <span class="px-3 py-1 rounded-lg text-xs font-semibold ${badgeStyle}">
                        ${escapeHtml(task.priority)}
                    </span>
                    <button type="button" data-action="edit" data-id="${task.id}" aria-label="Edit task"
                        class="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition">
                        <i data-lucide="pencil" class="w-4 h-4"></i>
                    </button>
                    <button type="button" data-action="delete" data-id="${task.id}" aria-label="Delete task"
                        class="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition">
                        <i data-lucide="trash-2" class="w-4 h-4"></i>
                    </button>
                </div>
            </div>
        `;
    }).join("");

    if (window.lucide) lucide.createIcons();
}

function updateStats() {
    const total = tasks.length;
    const completed = tasks.filter((t) => t.completed).length;
    const pending = total - completed;
    const percent = total === 0 ? 0 : Math.round((completed / total) * 100);

    const totalEl = document.getElementById("total-tasks-count");
    const completedEl = document.getElementById("completed-tasks-count");
    const pendingEl = document.getElementById("pending-tasks-count");
    const percentTextEl = document.getElementById("progress-percent-text");
    const subtextEl = document.getElementById("progress-subtext");
    const ringEl = document.getElementById("progress-ring-circle");

    if (totalEl) totalEl.textContent = total;
    if (completedEl) completedEl.textContent = completed;
    if (pendingEl) pendingEl.textContent = pending;
    if (percentTextEl) percentTextEl.textContent = `${percent}%`;
    if (subtextEl) subtextEl.textContent = `${completed} of ${total} tasks completed`;

    // Update SVG circular progress arc (radius = 26)
    if (ringEl) {
        const circumference = 2 * Math.PI * 26;
        const offset = circumference - (percent / 100) * circumference;
        ringEl.setAttribute("stroke-dasharray", circumference.toFixed(2));
        ringEl.setAttribute("stroke-dashoffset", offset.toFixed(2));
    }
}

renderTasks(tasks);
updateStats();

// ==========================================
// 3. TOGGLE COMPLETE & ADD TASK MODAL
// ==========================================
function toggleTaskComplete(taskId) {
    const targetTask = tasks.find((t) => String(t.id) === String(taskId));
    if (!targetTask) return;

    targetTask.completed = !targetTask.completed;
    saveTasks(tasks);
    renderTasks(tasks);
    updateStats();
}

function addTask({ title, category, schedule, dateLabel, priority }) {
    const cleanTitle = title.trim();
    if (!cleanTitle) return;

    const newTask = {
        id: Date.now(),
        title: cleanTitle,
        category: category || "Work",
        schedule: schedule || "Today",
        dateLabel: dateLabel ? dateLabel.trim() : schedule || "Today",
        priority: priority || "Medium",
        completed: false
    };

    tasks.unshift(newTask);
    saveTasks(tasks);
    renderTasks(tasks);
    updateStats();
}

// Event delegation for task checkbox toggle
const taskListEl = document.getElementById("task-list-container");
if (taskListEl) {
    taskListEl.addEventListener("click", (event) => {
        const actionBtn = event.target.closest("[data-action]");
        if (!actionBtn) return;

        if (actionBtn.dataset.action === "toggle") {
            toggleTaskComplete(actionBtn.dataset.id);
        }
    });
}

function createAddTaskModal() {
    if (document.getElementById("add-task-modal")) return;

    const modalHtml = `
        <div id="add-task-modal" class="fixed inset-0 z-50 hidden items-center justify-center bg-slate-900/40 backdrop-blur-[1px] p-4">
            <div class="bg-white w-full max-w-md rounded-2xl border border-slate-200 shadow-xl p-5">
                <div class="flex items-center justify-between mb-4">
                    <h3 class="text-lg font-bold text-slate-900">Add New Task</h3>
                    <button type="button" id="close-add-modal-btn" aria-label="Close modal"
                        class="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition">
                        <i data-lucide="x" class="w-4 h-4"></i>
                    </button>
                </div>

                <form id="add-task-form" class="space-y-3.5">
                    <div>
                        <label for="task-title-input" class="block text-xs font-semibold text-slate-700 mb-1">
                            Task Title *
                        </label>
                        <input id="task-title-input" type="text" required placeholder="e.g., Prepare presentation"
                            class="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500">
                    </div>

                    <div class="grid grid-cols-2 gap-3">
                        <div>
                            <label for="task-category-select" class="block text-xs font-semibold text-slate-700 mb-1">
                                Category
                            </label>
                            <select id="task-category-select"
                                class="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white focus:outline-none focus:border-blue-500">
                                <option value="Work">Work</option>
                                <option value="Personal">Personal</option>
                                <option value="Study">Study</option>
                                <option value="Health">Health</option>
                            </select>
                        </div>

                        <div>
                            <label for="task-priority-select" class="block text-xs font-semibold text-slate-700 mb-1">
                                Priority
                            </label>
                            <select id="task-priority-select"
                                class="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white focus:outline-none focus:border-blue-500">
                                <option value="High">High</option>
                                <option value="Medium" selected>Medium</option>
                                <option value="Low">Low</option>
                            </select>
                        </div>
                    </div>

                    <div class="grid grid-cols-2 gap-3">
                        <div>
                            <label for="task-schedule-select" class="block text-xs font-semibold text-slate-700 mb-1">
                                When
                            </label>
                            <select id="task-schedule-select"
                                class="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white focus:outline-none focus:border-blue-500">
                                <option value="Today">Today</option>
                                <option value="Upcoming">Upcoming</option>
                            </select>
                        </div>

                        <div>
                            <label for="task-date-input" class="block text-xs font-semibold text-slate-700 mb-1">
                                Date Label (Optional)
                            </label>
                            <input id="task-date-input" type="text" placeholder="e.g., Tomorrow or Jun 28"
                                class="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500">
                        </div>
                    </div>

                    <div class="flex items-center justify-end gap-2 pt-2">
                        <button type="button" id="cancel-add-task-btn"
                            class="px-4 py-2 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-100 transition">
                            Cancel
                        </button>
                        <button type="submit"
                            class="px-4 py-2 rounded-xl text-sm font-semibold bg-blue-600 text-white hover:bg-blue-700 transition">
                            Save Task
                        </button>
                    </div>
                </form>
            </div>
        </div>
    `;

    document.body.insertAdjacentHTML("beforeend", modalHtml);
    if (window.lucide) lucide.createIcons();

    const modal = document.getElementById("add-task-modal");
    const openBtn = document.getElementById("open-add-modal-btn");
    const closeBtn = document.getElementById("close-add-modal-btn");
    const cancelBtn = document.getElementById("cancel-add-task-btn");
    const form = document.getElementById("add-task-form");
    const titleInput = document.getElementById("task-title-input");

    function openModal() {
        modal.classList.remove("hidden");
        modal.classList.add("flex");
        titleInput.focus();
    }

    function closeModal() {
        modal.classList.add("hidden");
        modal.classList.remove("flex");
        form.reset();
    }

    if (openBtn) openBtn.addEventListener("click", openModal);
    if (closeBtn) closeBtn.addEventListener("click", closeModal);
    if (cancelBtn) cancelBtn.addEventListener("click", closeModal);

    modal.addEventListener("click", (e) => {
        if (e.target === modal) closeModal();
    });

    form.addEventListener("submit", (e) => {
        e.preventDefault();
        addTask({
            title: titleInput.value,
            category: document.getElementById("task-category-select").value,
            schedule: document.getElementById("task-schedule-select").value,
            dateLabel: document.getElementById("task-date-input").value,
            priority: document.getElementById("task-priority-select").value
        });
        closeModal();
    });
}

createAddTaskModal();

// ==========================================
// 4. EDIT & DELETE TASK
// ==========================================
let editingTaskId = null;

function deleteTask(taskId) {
    tasks = tasks.filter((t) => String(t.id) !== String(taskId));
    saveTasks(tasks);
    renderTasks(tasks);
    updateStats();
}

function updateTask(taskId, { title, category, schedule, dateLabel, priority }) {
    const cleanTitle = title.trim();
    if (!cleanTitle) return;

    const targetTask = tasks.find((t) => String(t.id) === String(taskId));
    if (!targetTask) return;

    targetTask.title = cleanTitle;
    targetTask.category = category || "Work";
    targetTask.schedule = schedule || "Today";
    targetTask.dateLabel = dateLabel ? dateLabel.trim() : schedule || "Today";
    targetTask.priority = priority || "Medium";

    saveTasks(tasks);
    renderTasks(tasks);
    updateStats();
}

function openEditTaskModal(taskId) {
    const task = tasks.find((t) => String(t.id) === String(taskId));
    if (!task) return;

    const modal = document.getElementById("add-task-modal");
    const titleInput = document.getElementById("task-title-input");
    const categorySelect = document.getElementById("task-category-select");
    const prioritySelect = document.getElementById("task-priority-select");
    const scheduleSelect = document.getElementById("task-schedule-select");
    const dateInput = document.getElementById("task-date-input");
    const modalHeading = modal ? modal.querySelector("h3") : null;
    const submitBtn = modal ? modal.querySelector('button[type="submit"]') : null;

    if (!modal || !titleInput) return;

    editingTaskId = task.id;
    titleInput.value = task.title;
    categorySelect.value = task.category;
    prioritySelect.value = task.priority;
    scheduleSelect.value = task.schedule;
    dateInput.value = task.dateLabel || "";

    if (modalHeading) modalHeading.textContent = "Edit Task";
    if (submitBtn) submitBtn.textContent = "Update Task";

    modal.classList.remove("hidden");
    modal.classList.add("flex");
    titleInput.focus();
}

if (taskListEl) {
    taskListEl.addEventListener("click", (event) => {
        const actionBtn = event.target.closest("[data-action]");
        if (!actionBtn) return;

        const action = actionBtn.dataset.action;
        const taskId = actionBtn.dataset.id;

        if (action === "edit") {
            openEditTaskModal(taskId);
        } else if (action === "delete") {
            if (String(editingTaskId) === String(taskId)) {
                editingTaskId = null;
            }
            deleteTask(taskId);
        }
    });
}

// Reuse the task modal for both Add and Edit modes
(function wireEditAndResetBehavior() {
    const modal = document.getElementById("add-task-modal");
    const form = document.getElementById("add-task-form");
    const openBtn = document.getElementById("open-add-modal-btn");
    const closeBtn = document.getElementById("close-add-modal-btn");
    const cancelBtn = document.getElementById("cancel-add-task-btn");

    if (!modal || !form) return;

    function resetModalToAddMode() {
        editingTaskId = null;
        const modalHeading = modal.querySelector("h3");
        const submitBtn = modal.querySelector('button[type="submit"]');
        if (modalHeading) modalHeading.textContent = "Add New Task";
        if (submitBtn) submitBtn.textContent = "Save Task";
    }

    if (openBtn) openBtn.addEventListener("click", resetModalToAddMode);
    [closeBtn, cancelBtn].forEach((btn) => {
        if (btn) btn.addEventListener("click", resetModalToAddMode);
    });

    modal.addEventListener("click", (e) => {
        if (e.target === modal) resetModalToAddMode();
    });

    // Capture phase lets edit mode handle submission before the add handler runs
    form.addEventListener("submit", (e) => {
        if (editingTaskId === null) return;

        e.preventDefault();
        e.stopImmediatePropagation();

        updateTask(editingTaskId, {
            title: document.getElementById("task-title-input").value,
            category: document.getElementById("task-category-select").value,
            schedule: document.getElementById("task-schedule-select").value,
            dateLabel: document.getElementById("task-date-input").value,
            priority: document.getElementById("task-priority-select").value
        });

        resetModalToAddMode();
        form.reset();
        modal.classList.add("hidden");
        modal.classList.remove("flex");
    }, true);
})();

// ==========================================
// 5. NAVIGATION, FILTERS, SEARCH & POPOVER
// ==========================================
const filterState = {
    view: "all",
    category: "All",
    priority: "All",
    search: ""
};

function getFilteredTasks() {
    return tasks.filter((task) => {
        if (filterState.view === "today" && task.schedule !== "Today") return false;
        if (filterState.view === "upcoming" && task.schedule !== "Upcoming") return false;
        if (filterState.view === "completed" && !task.completed) return false;

        if (filterState.category !== "All" && task.category !== filterState.category) return false;
        if (filterState.priority !== "All" && task.priority !== filterState.priority) return false;

        if (filterState.search) {
            const q = filterState.search.toLowerCase();
            const matchTitle = task.title.toLowerCase().includes(q);
            const matchCategory = task.category.toLowerCase().includes(q);
            if (!matchTitle && !matchCategory) return false;
        }

        return true;
    });
}

function applyFiltersAndRender() {
    renderTasks(getFilteredTasks());
    updateStats();
    syncActiveButtonsUI();
}

function syncActiveButtonsUI() {
    document.querySelectorAll(".nav-btn").forEach((btn) => {
        const label = btn.querySelector("span")?.textContent.trim().toLowerCase() || "";
        const icon = btn.querySelector("svg, i");
        const key = label === "all tasks" ? "all" : label;
        const isActive = filterState.view === key;

        btn.classList.toggle("bg-blue-50", isActive);
        btn.classList.toggle("text-blue-600", isActive);
        btn.classList.toggle("font-semibold", isActive);
        btn.classList.toggle("text-slate-700", !isActive);
        btn.classList.toggle("font-medium", !isActive);

        if (icon) {
            icon.classList.toggle("text-blue-600", isActive);
            icon.classList.toggle("text-slate-500", !isActive);
        }
    });

    document.querySelectorAll(".filter-pill").forEach((pill) => {
        const key = (pill.dataset.filter || "").toLowerCase();
        const isActive = filterState.view === key;

        pill.classList.toggle("bg-blue-600", isActive);
        pill.classList.toggle("text-white", isActive);
        pill.classList.toggle("border-blue-600", isActive);
        pill.classList.toggle("bg-white", !isActive);
        pill.classList.toggle("text-slate-600", !isActive);
        pill.classList.toggle("border-slate-200", !isActive);
    });

    document.querySelectorAll(".cat-btn").forEach((btn) => {
        const catName = btn.querySelector(".cat-label")?.textContent.trim() || "";
        const isActive = filterState.category === catName;

        btn.classList.toggle("bg-blue-50", isActive);
        btn.classList.toggle("text-blue-600", isActive);
        btn.classList.toggle("font-semibold", isActive);
        btn.classList.toggle("text-slate-700", !isActive);
        btn.classList.toggle("font-medium", !isActive);
    });
}

document.querySelectorAll(".nav-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
        const label = btn.querySelector("span")?.textContent.trim().toLowerCase() || "all";
        filterState.view = label === "all tasks" ? "all" : label;
        applyFiltersAndRender();
    });
});

document.querySelectorAll(".filter-pill").forEach((pill) => {
    pill.addEventListener("click", () => {
        filterState.view = (pill.dataset.filter || "all").toLowerCase();
        applyFiltersAndRender();
    });
});

const searchInputEl = document.querySelector('input[placeholder="Search tasks..."]');
if (searchInputEl) {
    searchInputEl.addEventListener("input", (e) => {
        filterState.search = e.target.value.trim();
        applyFiltersAndRender();
    });
}

(function setupFilterTasksPopover() {
    const filterBtn = document.getElementById("filter-dropdown-btn");
    if (!filterBtn) return;

    if (filterBtn.parentElement && filterBtn.parentElement.classList.contains("relative")) {
        const oldWrapper = filterBtn.parentElement;
        oldWrapper.parentNode.insertBefore(filterBtn, oldWrapper);
        oldWrapper.remove();
    }

    const wrapper = document.createElement("div");
    wrapper.className = "relative";
    filterBtn.parentNode.insertBefore(wrapper, filterBtn);
    wrapper.appendChild(filterBtn);

    const popover = document.createElement("div");
    popover.id = "filter-tasks-popover";
    popover.className = "hidden absolute right-0 mt-2 w-72 bg-white rounded-2xl border border-slate-200/90 shadow-xl p-4 z-40";
    popover.innerHTML = `
        <div class="flex items-center justify-between mb-3.5">
            <span class="text-xs font-bold uppercase tracking-wider text-slate-500">
                FILTER TASKS
            </span>
            <button type="button" id="reset-filter-popover-btn"
                class="text-xs font-semibold text-blue-600 hover:text-blue-700 transition">
                Reset
            </button>
        </div>

        <div class="space-y-3.5">
            <div>
                <label for="popover-priority-select" class="block text-xs font-semibold text-slate-800 mb-1.5">
                    Priority
                </label>
                <div class="relative">
                    <select id="popover-priority-select"
                        class="w-full appearance-none bg-white border border-slate-200 rounded-xl px-3.5 py-2 pr-9 text-sm text-slate-800 focus:outline-none focus:border-blue-500 transition cursor-pointer">
                        <option value="All">All Priorities</option>
                        <option value="High">High</option>
                        <option value="Medium">Medium</option>
                        <option value="Low">Low</option>
                    </select>
                    <i data-lucide="chevron-down" class="w-4 h-4 text-slate-500 pointer-events-none absolute right-3 top-1/2 -translate-y-1/2"></i>
                </div>
            </div>

            <div>
                <label for="popover-category-select" class="block text-xs font-semibold text-slate-800 mb-1.5">
                    Category
                </label>
                <div class="relative">
                    <select id="popover-category-select"
                        class="w-full appearance-none bg-white border border-slate-200 rounded-xl px-3.5 py-2 pr-9 text-sm text-slate-800 focus:outline-none focus:border-blue-500 transition cursor-pointer">
                        <option value="All">All Categories</option>
                    </select>
                    <i data-lucide="chevron-down" class="w-4 h-4 text-slate-500 pointer-events-none absolute right-3 top-1/2 -translate-y-1/2"></i>
                </div>
            </div>
        </div>
    `;
    wrapper.appendChild(popover);
    if (window.lucide) lucide.createIcons();

    const prioritySelect = document.getElementById("popover-priority-select");
    const categorySelect = document.getElementById("popover-category-select");
    const resetBtn = document.getElementById("reset-filter-popover-btn");

    function populateCategoryOptions() {
        if (!categorySelect) return;

        const labels = Array.from(document.querySelectorAll(".cat-btn .cat-label"))
            .map((el) => el.textContent.trim())
            .filter(Boolean);

        const uniqueCats = labels.length > 0
            ? [...new Set(labels)]
            : ["Work", "Personal", "Study", "Health"];

        categorySelect.innerHTML = [
            `<option value="All">All Categories</option>`,
            ...uniqueCats.map((cat) => `<option value="${escapeHtml(cat)}">${escapeHtml(cat)}</option>`)
        ].join("");

        categorySelect.value = filterState.category || "All";
    }

    function syncFilterButtonLabel() {
        const labelSpan = filterBtn.querySelector("span");
        if (!labelSpan) return;

        const hasPriority = filterState.priority && filterState.priority !== "All";
        const hasCategory = filterState.category && filterState.category !== "All";

        if (hasPriority && hasCategory) {
            labelSpan.textContent = `${filterState.priority} • ${filterState.category}`;
        } else if (hasPriority) {
            labelSpan.textContent = filterState.priority;
        } else if (hasCategory) {
            labelSpan.textContent = filterState.category;
        } else {
            labelSpan.textContent = "Filter";
        }
    }

    filterBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        populateCategoryOptions();
        prioritySelect.value = filterState.priority || "All";
        popover.classList.toggle("hidden");
        if (window.lucide) lucide.createIcons();
    });

    popover.addEventListener("click", (e) => e.stopPropagation());

    prioritySelect.addEventListener("change", () => {
        filterState.priority = prioritySelect.value;
        syncFilterButtonLabel();
        applyFiltersAndRender();
    });

    categorySelect.addEventListener("change", () => {
        filterState.category = categorySelect.value;
        syncFilterButtonLabel();
        applyFiltersAndRender();
    });

    resetBtn.addEventListener("click", () => {
        filterState.priority = "All";
        filterState.category = "All";
        prioritySelect.value = "All";
        categorySelect.value = "All";
        syncFilterButtonLabel();
        applyFiltersAndRender();
    });

    document.addEventListener("click", () => popover.classList.add("hidden"));

    const _prevStatsForFilter = window.updateStats;
    if (typeof _prevStatsForFilter === "function") {
        window.updateStats = function (...args) {
            const res = _prevStatsForFilter.apply(this, args);
            populateCategoryOptions();
            if (prioritySelect) prioritySelect.value = filterState.priority || "All";
            syncFilterButtonLabel();
            return res;
        };
    }

    populateCategoryOptions();
    syncFilterButtonLabel();
})();

// Ensure direct renderTasks(tasks) calls keep active filters applied
const _baseRenderTasks = renderTasks;
renderTasks = function (taskList) {
    if (taskList === tasks) {
        _baseRenderTasks(getFilteredTasks());
    } else {
        _baseRenderTasks(taskList);
    }
    syncActiveButtonsUI();
};

applyFiltersAndRender();

// ==========================================
// 6. DYNAMIC CATEGORIES & CUSTOM MODAL
// ==========================================
(function setupDynamicCategories() {
    const CAT_STORAGE_KEY = "plannix_categories_v1";

    const defaultCategories = [
        { name: "Work", color: "bg-blue-500", icon: "briefcase" },
        { name: "Personal", color: "bg-purple-500", icon: "shopping-cart" },
        { name: "Study", color: "bg-emerald-500", icon: "book-open" },
        { name: "Health", color: "bg-pink-500", icon: "heart" }
    ];

    const colorOptions = [
        { label: "Blue", class: "bg-blue-500" },
        { label: "Purple", class: "bg-purple-500" },
        { label: "Emerald", class: "bg-emerald-500" },
        { label: "Pink", class: "bg-pink-500" },
        { label: "Amber", class: "bg-amber-500" },
        { label: "Indigo", class: "bg-indigo-500" }
    ];

    function loadCategories() {
        const saved = localStorage.getItem(CAT_STORAGE_KEY);
        if (!saved) {
            localStorage.setItem(CAT_STORAGE_KEY, JSON.stringify(defaultCategories));
            return [...defaultCategories];
        }
        try {
            const parsed = JSON.parse(saved);
            return Array.isArray(parsed) && parsed.length > 0 ? parsed : [...defaultCategories];
        } catch {
            return [...defaultCategories];
        }
    }

    function saveCategories(list) {
        localStorage.setItem(CAT_STORAGE_KEY, JSON.stringify(list));
    }

    let categories = loadCategories();

    const categorySection = document.querySelector('section[aria-label="Categories"]');
    if (!categorySection) return;

    const categoryListContainer = categorySection.querySelector("div.flex.flex-col");
    const addCategoryBtn = categorySection.querySelector('button[title="Add Category"]');

    function syncTaskModalCategoryDropdown() {
        const selectEl = document.getElementById("task-category-select");
        if (!selectEl) return;

        const currentVal = selectEl.value;
        selectEl.innerHTML = categories
            .map((c) => `<option value="${escapeHtml(c.name)}">${escapeHtml(c.name)}</option>`)
            .join("");

        if (categories.some((c) => c.name === currentVal)) {
            selectEl.value = currentVal;
        }
    }

function renderCategories() {
        if (!categoryListContainer) return;

        // Categories are display-only + add-only, so ensure no stale category filter stays active
        if (typeof filterState !== "undefined") {
            filterState.category = "All";
        }

        categoryListContainer.innerHTML = categories.map((cat) => {
            const count = tasks.filter((t) => t.category === cat.name).length;

            return `
                <div data-category-name="${escapeHtml(cat.name)}"
                    class="cat-item w-full flex items-center justify-between px-3 py-2 rounded-xl text-sm text-slate-700 font-medium select-none">
                    <span class="flex items-center gap-3">
                        <span class="w-2.5 h-2.5 rounded-full ${cat.color}"></span>
                        <span class="cat-label">${escapeHtml(cat.name)}</span>
                    </span>
                    <span class="cat-count text-xs font-semibold text-slate-600 bg-slate-100 px-2 py-0.5 rounded-full">
                        ${count}
                    </span>
                </div>
            `;
        }).join("");

        syncTaskModalCategoryDropdown();
    }
    function createAddCategoryModal() {
        if (document.getElementById("add-category-modal")) return;

        const modalHtml = `
            <div id="add-category-modal" class="fixed inset-0 z-50 hidden items-center justify-center bg-slate-900/40 backdrop-blur-[1px] p-4">
                <div class="bg-white w-full max-w-sm rounded-2xl border border-slate-200 shadow-xl p-5">
                    <div class="flex items-center justify-between mb-4">
                        <h3 class="text-base font-bold text-slate-900">New Category</h3>
                        <button type="button" id="close-cat-modal-btn" aria-label="Close modal"
                            class="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition">
                            <i data-lucide="x" class="w-4 h-4"></i>
                        </button>
                    </div>

                    <form id="add-category-form" class="space-y-4">
                        <div>
                            <label for="new-category-name" class="block text-xs font-semibold text-slate-700 mb-1">
                                Category Name *
                            </label>
                            <input id="new-category-name" type="text" required maxlength="20" placeholder="e.g., Finance or Fitness"
                                class="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500">
                        </div>

                        <div>
                            <label class="block text-xs font-semibold text-slate-700 mb-2">
                                Pick Color
                            </label>
                            <div id="category-color-picker" class="flex items-center gap-2.5">
                                ${colorOptions.map((c, idx) => `
                                    <button type="button" data-color-class="${c.class}" title="${c.label}"
                                        class="color-dot-btn w-7 h-7 rounded-full ${c.class} flex items-center justify-center text-white transition ring-offset-2 ${idx === 0 ? "ring-2 ring-blue-500" : ""}">
                                    </button>
                                `).join("")}
                            </div>
                        </div>

                        <div class="flex items-center justify-end gap-2 pt-1">
                            <button type="button" id="cancel-cat-btn"
                                class="px-3.5 py-2 rounded-xl text-xs font-medium text-slate-600 hover:bg-slate-100 transition">
                                Cancel
                            </button>
                            <button type="submit"
                                class="px-4 py-2 rounded-xl text-xs font-semibold bg-blue-600 text-white hover:bg-blue-700 transition">
                                Add Category
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        `;

        document.body.insertAdjacentHTML("beforeend", modalHtml);
        if (window.lucide) lucide.createIcons();

        const modal = document.getElementById("add-category-modal");
        const closeBtn = document.getElementById("close-cat-modal-btn");
        const cancelBtn = document.getElementById("cancel-cat-btn");
        const form = document.getElementById("add-category-form");
        const nameInput = document.getElementById("new-category-name");
        const colorBtns = modal.querySelectorAll(".color-dot-btn");

        let selectedColor = colorOptions[0].class;

        colorBtns.forEach((btn) => {
            btn.addEventListener("click", () => {
                selectedColor = btn.dataset.colorClass;
                colorBtns.forEach((b) => b.classList.remove("ring-2", "ring-blue-500"));
                btn.classList.add("ring-2", "ring-blue-500");
            });
        });

        function openModal() {
            modal.classList.remove("hidden");
            modal.classList.add("flex");
            nameInput.focus();
        }

        function closeModal() {
            modal.classList.add("hidden");
            modal.classList.remove("flex");
            form.reset();
        }

        if (addCategoryBtn) addCategoryBtn.addEventListener("click", openModal);
        if (closeBtn) closeBtn.addEventListener("click", closeModal);
        if (cancelBtn) cancelBtn.addEventListener("click", closeModal);

        modal.addEventListener("click", (e) => {
            if (e.target === modal) closeModal();
        });

        form.addEventListener("submit", (e) => {
            e.preventDefault();
            const rawName = nameInput.value.trim();
            if (!rawName) return;

            const exists = categories.some((c) => c.name.toLowerCase() === rawName.toLowerCase());
            if (!exists) {
                categories.push({
                    name: rawName,
                    color: selectedColor,
                    icon: "tag"
                });
                saveCategories(categories);
                categoryIcons[rawName] = "tag";
            }

            renderCategories();
            closeModal();
        });
    }

    const _prevStatsFn = window.updateStats;
    if (typeof _prevStatsFn === "function") {
        window.updateStats = function (...args) {
            const res = _prevStatsFn.apply(this, args);
            renderCategories();
            return res;
        };
    }

    createAddCategoryModal();
    renderCategories();
})();