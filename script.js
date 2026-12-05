// Get Set, Get Fit - Workout Tracker
// Get HTML elements
const workoutForm = document.getElementById("workoutForm");
const exerciseNameInput = document.getElementById("exerciseName");
const repsGoalInput = document.getElementById("repsGoal");
const categoryInput = document.getElementById("category");
const workoutList = document.getElementById("workoutList");
const totalWorkouts = document.getElementById("totalWorkouts");
const completedWorkouts = document.getElementById("completedWorkouts");
const progressContainer = document.querySelector(".progress-container");
const progressBar = document.getElementById("progressBar");
const progressText = document.getElementById("progressText");
const storageMessage = document.getElementById("storageMessage");
const workoutFilterButtons = document.querySelectorAll(".workout-filter");
const storageKey = "getSetGetFitWorkouts";
let selectedWorkoutFilter = "all";
let storageAvailable = true;

function showStorageError(error) {
    storageAvailable = false;
    storageMessage.textContent =
        "Saved workouts are unavailable. Changes may not be saved in this browser.";
    storageMessage.hidden = false;
    console.error("Could not access saved workouts in localStorage.", error);
}

function applyWorkoutFilter() {
    for (const item of workoutList.children) {
        item.hidden = selectedWorkoutFilter !== "all"
            && item.dataset.status !== selectedWorkoutFilter;
    }
}

for (const button of workoutFilterButtons) {
    button.addEventListener("click", function () {
        selectedWorkoutFilter = button.dataset.filter;
        for (const filterButton of workoutFilterButtons) {
            const isSelected = filterButton === button;
            filterButton.classList.toggle("active", isSelected);
            filterButton.setAttribute("aria-pressed", String(isSelected));
        }
        applyWorkoutFilter();
    });
}

// Update workout statistics and progress bar
function updateProgress() {
    const total = workoutList.children.length;
    const completed = workoutList.querySelectorAll("li.completed").length;
    let percentage = 0;
    if (total > 0) {
        percentage = Math.round((completed / total) * 100);
    }
    totalWorkouts.textContent = total;
    completedWorkouts.textContent = completed;
    progressBar.style.width = `${percentage}%`;
    progressContainer.setAttribute("aria-valuenow", percentage);
    progressText.textContent = `${percentage}% Complete`;
}

function saveWorkouts() {
    if (!storageAvailable) {
        return;
    }

    const workouts = Array.from(workoutList.children, function (item) {
        return {
            name: item.dataset.name,
            category: item.dataset.category,
            repsGoal: Number(item.dataset.repsGoal),
            repsCompleted: Number(item.dataset.repsCompleted)
        };
    });

    try {
        localStorage.setItem(storageKey, JSON.stringify(workouts));
    } catch (error) {
        showStorageError(error);
    }
}

function isValidWorkout(workout) {
    return workout !== null
        && typeof workout === "object"
        && typeof workout.name === "string"
        && workout.name.trim() !== ""
        && typeof workout.category === "string"
        && Number.isInteger(workout.repsGoal)
        && workout.repsGoal > 0
        && Number.isInteger(workout.repsCompleted)
        && workout.repsCompleted >= 0
        && workout.repsCompleted <= workout.repsGoal;
}

function addWorkoutToList(workout) {
    const { name, category, repsGoal } = workout;
    let repsCompleted = workout.repsCompleted;
    const item = document.createElement("li");
    item.dataset.name = name;
    item.dataset.category = category;
    item.dataset.repsGoal = String(repsGoal);
    item.dataset.repsCompleted = String(repsCompleted);

    const workoutDetails = document.createElement("div");
    workoutDetails.className = "workout-details";

    const workoutName = document.createElement("span");
    workoutName.className = "workout-name";
    workoutName.textContent = `${name} (${category})`;

    const repCount = document.createElement("span");
    repCount.className = "workout-progress";
    workoutDetails.append(workoutName, repCount);

    const workoutActions = document.createElement("div");
    workoutActions.className = "workout-actions";

    const addRepButton = document.createElement("button");
    addRepButton.type = "button";
    addRepButton.textContent = "Add 1 rep";
    addRepButton.addEventListener("click", function () {
        repsCompleted += 1;
        item.dataset.repsCompleted = String(repsCompleted);
        updateWorkoutStatus();
        applyWorkoutFilter();
        updateProgress();
        saveWorkouts();
    });

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.textContent = "Delete";
    deleteButton.addEventListener("click", function () {
        item.remove();
        updateProgress();
        saveWorkouts();
    });

    function updateWorkoutStatus() {
        const isCompleted = repsCompleted === repsGoal;
        item.dataset.status = isCompleted
            ? "completed"
            : repsCompleted > 0
                ? "half-completed"
                : "not-completed";
        item.classList.toggle("completed", isCompleted);
        repCount.textContent = `${repsCompleted} / ${repsGoal} reps`;
        if (isCompleted) {
            repCount.textContent += " - Goal reached!";
            addRepButton.textContent = "Completed";
            addRepButton.disabled = true;
        }
    }

    workoutActions.append(addRepButton, deleteButton);
    item.append(workoutDetails, workoutActions);
    updateWorkoutStatus();
    workoutList.appendChild(item);
}

function loadWorkouts() {
    try {
        const savedWorkouts = localStorage.getItem(storageKey);
        if (savedWorkouts === null) {
            return;
        }

        const workouts = JSON.parse(savedWorkouts);
        if (!Array.isArray(workouts) || !workouts.every(isValidWorkout)) {
            throw new Error("Saved workout data has an invalid format.");
        }

        for (const workout of workouts) {
            addWorkoutToList(workout);
        }
    } catch (error) {
        showStorageError(error);
    }
}

// Add a new workout
workoutForm.addEventListener("submit", function (event) {
    event.preventDefault();
    if (!workoutForm.reportValidity()) {
        return;
    }

    const name = exerciseNameInput.value.trim();
    const category = categoryInput.value;
    const repsGoal = Number(repsGoalInput.value);

    addWorkoutToList({
        name,
        category,
        repsGoal,
        repsCompleted: 0
    });
    applyWorkoutFilter();
    // Clear the form
    workoutForm.reset();
    // Update statistics
    updateProgress();
    saveWorkouts();
});

loadWorkouts();
// Update progress when the page loads
applyWorkoutFilter();
updateProgress();
