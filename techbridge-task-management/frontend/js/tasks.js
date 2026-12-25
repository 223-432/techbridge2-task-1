// 1. VARIABLES & ARRAYS OF OBJECTS
const dataAnalyticsTasks = [
    {
        number: 1,
        title: "Data Cleaning Basics",
        day: 1,
        difficulty: "Beginner",
        description: "Clean a messy dataset using Google Sheets or Excel. Identify and fix duplicate rows, blank cells, inconsistent formatting, and incorrect data types."
    },
    {
        number: 2,
        title: "Formulas & Pivot Tables",
        day: 4,
        difficulty: "Beginner",
        description: "Use spreadsheet formulas and Pivot Tables to answer questions and extract useful insights from a dataset."
    },
    {
        number: 3,
        title: "Data Visualization",
        day: 8,
        difficulty: "Beginner → Intermediate",
        description: "Create charts and a simple dashboard that communicate useful insights from a dataset."
    },
    {
        number: 4,
        title: "Introduction to SQL",
        day: 11,
        difficulty: "Beginner → Intermediate",
        description: "Practice basic SQL queries and use them to answer real-world questions about data."
    },
    {
        number: 5,
        title: "SQL Joins & Aggregations",
        day: 15,
        difficulty: "Intermediate",
        description: "Use JOIN, GROUP BY and aggregate functions such as COUNT, SUM and AVG to analyze information across multiple tables."
    },
    {
        number: 6,
        title: "Lookup Functions & Data Wrangling",
        day: 19,
        difficulty: "Intermediate",
        description: "Use VLOOKUP or XLOOKUP to combine related datasets and handle data mismatches."
    },
    {
        number: 7,
        title: "Mini Analysis Project",
        day: 22,
        difficulty: "Intermediate",
        description: "Complete a small end-to-end analysis involving data cleaning, formulas, Pivot Tables, charts and recommendations."
    },
    {
        number: 8,
        title: "Capstone Project",
        day: 26,
        difficulty: "Intermediate",
        description: "Complete a larger project combining spreadsheet analysis and SQL using at least two related tables."
    }
];

const webDevelopmentTasks = [
    {
        number: 1,
        title: "Build the TechBridge Homepage",
        day: 1,
        difficulty: "Beginner",
        description: "Create the first version of the TechBridge website using HTML and CSS."
    },
    {
        number: 2,
        title: "Build the TechBridge Programs Experience",
        day: 4,
        difficulty: "Beginner",
        description: "Create a Programs experience presenting TechBridge's available learning programs."
    },
    {
        number: 3,
        title: "Build the Internship Tasks Experience",
        day: 8,
        difficulty: "Beginner → Intermediate",
        description: "Create an interface that presents the TechBridge internship tasks and helps users understand the internship journey."
    },
    {
        number: 4,
        title: "Build an Interactive Internship Roadmap",
        day: 11,
        difficulty: "Beginner → Intermediate",
        description: "Use JavaScript to allow visitors to switch between the Data Analytics and Web Development internship tracks."
    },
    {
        number: 5,
        title: "Build the Intern Registration Experience",
        day: 15,
        difficulty: "Intermediate",
        description: "Create a professional registration and onboarding interface for TechBridge interns."
    },
    {
        number: 6,
        title: "Build the Task Submission System",
        day: 19,
        difficulty: "Intermediate",
        description: "Create an interface through which interns can prepare and submit their task work."
    },
    {
        number: 7,
        title: "Build the Intern Dashboard",
        day: 22,
        difficulty: "Intermediate",
        description: "Create a dashboard where an intern can view their profile, progress, tasks and submissions."
    },
    {
        number: 8,
        title: "Build the Complete TechBridge Internship Platform",
        day: 26,
        difficulty: "Intermediate",
        description: "Combine the different components created during the internship into a complete TechBridge platform."
    }
];

// Active track state variable
let currentTrack = "data-analytics";

// DOM element references
const btnDataAnalytics = document.getElementById("btn-data-analytics");
const btnWebDev = document.getElementById("btn-web-dev");
const activeTrackName = document.getElementById("active-track-name");
const activeTrackSummary = document.getElementById("active-track-summary");
const tasksContainer = document.getElementById("tasks-container");

// 2. FUNCTION + CONDITIONAL LOGIC for difficulty badge class
function getDifficultyClass(difficulty) {
    if (difficulty === "Beginner") {
        return "diff-beginner";
    } else if (difficulty === "Beginner → Intermediate") {
        return "diff-beg-int";
    } else {
        return "diff-intermediate";
    }
}

// 3. FUNCTION + CONDITIONAL LOGIC + DOM MANIPULATION to render selected track
function renderTrack(selectedTrack) {
    currentTrack = selectedTrack;

    let tasksToDisplay = [];
    let trackHeading = "";
    let trackDescription = "";

    if (currentTrack === "data-analytics") {
        tasksToDisplay = dataAnalyticsTasks;
        trackHeading = "DATA ANALYTICS";
        trackDescription = "Clean messy datasets, write formulas and Pivot Tables, build visualizations and SQL queries, and complete an end-to-end capstone analysis.";

        btnDataAnalytics.classList.add("active");
        btnDataAnalytics.setAttribute("aria-pressed", "true");
        btnWebDev.classList.remove("active");
        btnWebDev.setAttribute("aria-pressed", "false");
    } else if (currentTrack === "web-dev") {
        tasksToDisplay = webDevelopmentTasks;
        trackHeading = "WEB DEVELOPMENT";
        trackDescription = "Build semantic HTML5 and responsive CSS3 pages, add JavaScript interactivity, create forms and dashboards, and launch a unified platform.";

        btnWebDev.classList.add("active");
        btnWebDev.setAttribute("aria-pressed", "true");
        btnDataAnalytics.classList.remove("active");
        btnDataAnalytics.setAttribute("aria-pressed", "false");
    }

    activeTrackName.textContent = trackHeading;
    activeTrackSummary.textContent = trackDescription;
    tasksContainer.innerHTML = "";

    for (let i = 0; i < tasksToDisplay.length; i++) {
        const task = tasksToDisplay[i];
        const badgeClass = getDifficultyClass(task.difficulty);

        const listItem = document.createElement("li");
        listItem.className = "task-step step-completed fade-in-step";

        listItem.innerHTML = `
            <div class="step-node" aria-hidden="true">${task.number}</div>
            <article class="bento-card task-item-card">
                <div class="task-card-header">
                    <div class="task-badges">
                        <span class="day-pill">Day ${task.day}</span>
                        <span class="diff-badge ${badgeClass}">${task.difficulty}</span>
                    </div>
                    <span class="task-status status-done">Task ${task.number} of 8</span>
                </div>
                <h3>Task ${task.number} — ${task.title}</h3>
                <p>${task.description}</p>
            </article>
        `;

        tasksContainer.appendChild(listItem);
    }
}

// 4. EVENT LISTENERS
btnDataAnalytics.addEventListener("click", function () {
    renderTrack("data-analytics");
});

btnWebDev.addEventListener("click", function () {
    renderTrack("web-dev");
});

// 5. INITIAL RENDER
renderTrack("data-analytics");