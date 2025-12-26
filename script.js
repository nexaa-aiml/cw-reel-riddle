// ========================================
// Data: Sets
// ========================================
const sets = [
    {
        id: 1,
        title: "Set 1",
        videoSrc: "./vids/AVL-Edited.mp4",
        questions: [
            {
                id: 1,
                question: "What was the main theme of the video?",
                answer: "Adventure",
            },
            {
                id: 2,
                question: "Which color was most prominent?",
                answer: "Red",
            },
            {
                id: 3,
                question: "How many people were distinguishable?",
                answer: "None",
            }
        ]
    },
    {
        id: 2,
        title: "Set 2",
        videoSrc: "./vids/AVL-Edited.mp4",
        questions: [
            {
                id: 1,
                question: "What object appeared first?",
                answer: "Ball",
            },
            {
                id: 2,
                question: "The tone was...",
                answer: "Happy",
            }
        ]
    },
    {
        id: 3,
        title: "Set 3",
        videoSrc: "./vids/AVL-Edited.mp4",
        questions: [
            {
                id: 1,
                question: "Identify the anomaly.",
                answer: "Glitch",
            }
        ]
    },
    {
        id: 4,
        title: "Set 4",
        videoSrc: "./vids/AVL-Edited.mp4",
        questions: [
            {
                id: 1,
                question: "True or False: The end was abrupt.",
                answer: "True",
            }
        ]
    }
];

// Configuration
const QUESTION_TIMER_DURATION = 20; // seconds
const STORAGE_KEY = 'codewarz_completed_sets';

// ========================================
// State
// ========================================
let currentSet = null;
let timeLeft = QUESTION_TIMER_DURATION;
let timerInterval = null;

// ========================================
// DOM Elements
// ========================================
const homeStage = document.getElementById("home-stage");
const videoStage = document.getElementById("video-stage");
const quizStage = document.getElementById("quiz-stage");

const setsGrid = document.getElementById("sets-grid");
const introVideo = document.getElementById("intro-video");
const videoTitle = document.getElementById("video-title");

const questionsList = document.getElementById("questions-list");
const timerEl = document.getElementById("timer");
const timerBox = document.getElementById("timer-box");

// ========================================
// Storage Logic
// ========================================
function getCompletedSets() {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
}

function markSetComplete(setId) {
    const completed = getCompletedSets();
    if (!completed.includes(setId)) {
        completed.push(setId);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(completed));
    }
}

function resetProgress() {
    if (confirm("Are you sure you want to reset all progress?")) {
        localStorage.removeItem(STORAGE_KEY);
        renderHome();
    }
}

// ========================================
// App Initialization
// ========================================
function initApp() {
    renderHome();

    const resetBtn = document.getElementById("reset-btn");
    if (resetBtn) {
        resetBtn.onclick = resetProgress;
    }
}

function renderHome() {
    const completedSets = getCompletedSets();
    setsGrid.innerHTML = "";

    const availableSets = sets.filter(set => !completedSets.includes(set.id));

    if (availableSets.length === 0) {
        setsGrid.innerHTML = `<div class="glass-card" style="grid-column: 1/-1; padding: 3rem; text-align: center;">
            <h2 class="gradient-text">All Sets Completed!</h2>
            <p class="subtitle" style="margin-top: 1rem;">Great job clearing the round.</p>
        </div>`;
        return;
    }

    availableSets.forEach(set => {
        const card = document.createElement("div");
        card.className = "glass-card set-card animate-slide-up";
        card.innerHTML = `
            <div class="set-number">${set.id}</div>
            
            <svg class="icon play-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                 <polygon points="5 3 19 12 5 21 5 3"></polygon>
            </svg>
            
            <h3 class="set-title">${set.title}</h3>
        `;
        card.onclick = () => startSet(set);
        setsGrid.appendChild(card);
    });
}

// ========================================
// Navigation / Flow
// ========================================
function showStage(stage) {
    [homeStage, videoStage, quizStage].forEach(el => {
        el.classList.add("hidden");
    });
    stage.classList.remove("hidden");
}

function startSet(set) {
    currentSet = set;
    videoTitle.textContent = set.title;

    // Setup Video
    introVideo.src = set.videoSrc;
    introVideo.load();

    showStage(videoStage);

    // Auto-play
    const playPromise = introVideo.play();
    if (playPromise !== undefined) {
        playPromise.catch(error => {
            console.log("Auto-play prevented:", error);
            introVideo.controls = true; // Fallback
        });
    }
}

function startQuestions() {
    renderQuestions();
    showStage(quizStage);

    // Start Timer
    timeLeft = QUESTION_TIMER_DURATION;
    updateTimerDisplay();
    startTimer();
}

function endSet() {
    // Mark as complete
    if (currentSet) {
        markSetComplete(currentSet.id);
    }
    currentSet = null;
    renderHome();
    showStage(homeStage);
}

// ========================================
// Logic: Video
// ========================================
introVideo.addEventListener("ended", () => {
    startQuestions();
});

// ========================================
// Logic: Questions & Timer
// ========================================
function renderQuestions() {
    questionsList.innerHTML = "";
    if (!currentSet) return;

    currentSet.questions.forEach((q, index) => {
        const qContainer = document.createElement("div");
        qContainer.className = "glass-card question-item";
        qContainer.style.animationDelay = `${index * 0.1}s`;

        qContainer.innerHTML = `
            <h3 class="question-text">${index + 1}. ${q.question}</h3>
            <div class="answer-box hidden" id="answer-${index}">
                <div class="answer-label">Answer:</div>
                <div class="answer-text">${q.answer}</div>
            </div>
        `;
        questionsList.appendChild(qContainer);
    });

    // Remove existing finish button if present (defensive)
    const existingBtn = document.getElementById("finish-btn");
    if (existingBtn) existingBtn.remove();
}

function revealAnswers() {
    // Reveal all answers
    const answers = document.querySelectorAll(".answer-box");
    answers.forEach((ans, index) => {
        setTimeout(() => {
            ans.classList.remove("hidden");
            ans.classList.add("animate-fade-in");
        }, index * 200);
    });

    // Create and append Finish button
    const finishBtn = document.createElement("button");
    finishBtn.id = "finish-btn";
    finishBtn.className = "submit-btn animate-slide-up";
    finishBtn.style.marginTop = "2rem";
    finishBtn.style.marginLeft = "auto";
    finishBtn.style.marginRight = "auto";
    finishBtn.textContent = "Finish Round";
    finishBtn.onclick = endSet;

    questionsList.appendChild(finishBtn);
    finishBtn.scrollIntoView({ behavior: 'smooth' });
}

function startTimer() {
    stopTimer(); // Ensure no duplicates
    timerBox.classList.remove("low-time");

    timerInterval = setInterval(() => {
        timeLeft--;
        updateTimerDisplay();

        if (timeLeft <= 10) {
            timerBox.classList.add("low-time");
        }

        if (timeLeft <= 0) {
            stopTimer();
            revealAnswers();
        }
    }, 1000);
}

function stopTimer() {
    if (timerInterval) {
        clearInterval(timerInterval);
        timerInterval = null;
    }
}

function updateTimerDisplay() {
    const mins = Math.floor(timeLeft / 60);
    const secs = timeLeft % 60;
    timerEl.textContent = `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

// ========================================
// Init
// ========================================
window.addEventListener("load", initApp);