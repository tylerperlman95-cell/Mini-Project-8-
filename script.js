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
const workoutFilterButtons = document.querySelectorAll(".workout-filter");
let selectedWorkoutFilter = "all";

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
// Add a new workout
workoutForm.addEventListener("submit", function (event) {
    event.preventDefault();
    if (!workoutForm.reportValidity()) {
        return;
    }

    const name = exerciseNameInput.value.trim();
    const category = categoryInput.value;
    const repsGoal = Number(repsGoalInput.value);

    // Create workout list item
    const item = document.createElement("li");
    item.dataset.status = "not-completed";
    const workoutDetails = document.createElement("div");
    workoutDetails.className = "workout-details";

    const workoutName = document.createElement("span");
    workoutName.className = "workout-name";
    workoutName.textContent = `${name} (${category})`;

    let repsCompleted = 0;
    const repCount = document.createElement("span");
    repCount.className = "workout-progress";
    repCount.textContent = `${repsCompleted} / ${repsGoal} reps`;
    workoutDetails.append(workoutName, repCount);

    const workoutActions = document.createElement("div");
    workoutActions.className = "workout-actions";

    const addRepButton = document.createElement("button");
    addRepButton.type = "button";
    addRepButton.textContent = "Add 1 rep";
    addRepButton.addEventListener("click", function () {
        repsCompleted += 1;
        repCount.textContent = `${repsCompleted} / ${repsGoal} reps`;
        item.dataset.status = repsCompleted === repsGoal
            ? "completed"
            : "half-completed";
        if (repsCompleted === repsGoal) {
            item.classList.add("completed");
            repCount.textContent += " - Goal reached!";
            addRepButton.textContent = "Completed";
            addRepButton.disabled = true;
        }
        applyWorkoutFilter();
        updateProgress();
    });

    // Create delete button
    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.textContent = "Delete";
    deleteButton.addEventListener("click", function () {
        item.remove();
        updateProgress();
    });

    workoutActions.append(addRepButton, deleteButton);
    item.append(workoutDetails, workoutActions);
    // Add workout to the list
    workoutList.appendChild(item);
    applyWorkoutFilter();
    // Clear the form
    workoutForm.reset();
    // Update statistics
    updateProgress();
});
// Update progress when the page loads
updateProgress();
