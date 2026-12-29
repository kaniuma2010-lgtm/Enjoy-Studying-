
// =================================
// ENJOY STUDYING - MAIN JAVASCRIPT
// =================================

const subjects = [
  "Tamil",
  "English",
  "Maths",
  "Physics",
  "Chemistry",
  "Computer Science"
];

const subjectIds = [
  "tamil",
  "english",
  "maths",
  "physics",
  "chemistry",
  "cs"
];

function getSaved(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value === null ? fallback : JSON.parse(value);
  } catch {
    return fallback;
  }
}

function saveData(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

// =================================
// PAGE NAVIGATION
// =================================

const pages = [
  "homePage",
  "marksPage",
  "performancePage",
  "timerPage",
  "rewardsPage",
  "historyPage"
];

function openPage(pageId) {
  pages.forEach(id => {
    document.getElementById(id).classList.add("hidden");
  });

  document.getElementById(pageId).classList.remove("hidden");

  if (pageId === "performancePage") displayPerformance();
  if (pageId === "rewardsPage") displayRewards();
  if (pageId === "historyPage") displayHistory();
}

document.querySelectorAll("[data-page]").forEach(button => {
  button.addEventListener("click", () => {
    openPage(button.dataset.page);
  });
});

document.querySelectorAll("[data-home]").forEach(button => {
  button.addEventListener("click", () => {
    openPage("homePage");
  });
});

// =================================
// STUDENT NAME
// =================================

const studentNameInput = document.getElementById("studentName");
const welcomeText = document.getElementById("welcomeText");

function loadStudentName() {
  const name = localStorage.getItem("studentName");

  if (name) {
    welcomeText.textContent = "Welcome, " + name + "!";
    studentNameInput.value = name;
  }
}

document.getElementById("saveNameButton").addEventListener("click", () => {
  const name = studentNameInput.value.trim();

  if (!name) {
    alert("Please enter your name.");
    return;
  }

  localStorage.setItem("studentName", name);
  welcomeText.textContent = "Welcome, " + name + "!";
  alert("Name saved successfully!");
});

loadStudentName();

// =================================
// MARKS CALCULATOR
// =================================

let examRecords = getSaved("examRecords", []);

if (!Array.isArray(examRecords)) {
  examRecords = [];
}

let currentMarks = null;

const marksResult = document.getElementById("marksResult");
const saveRecordButton = document.getElementById("saveRecordButton");

function calculateMarks() {
  const marks = {};

  for (let i = 0; i < subjectIds.length; i++) {
    const value = document.getElementById(subjectIds[i]).value;

    if (value === "") {
      alert("Please enter marks for all six subjects.");
      return;
    }

    const number = Number(value);

    if (!Number.isFinite(number) || number < 0 ||
        number > 100 || !Number.isInteger(number)) {
      alert("Each subject mark must be a whole number from 0 to 100.");
      return;
    }

    marks[subjects[i]] = number;
  }

  const total = Object.values(marks).reduce((a, b) => a + b, 0);
  const percentage = (total / 600) * 100;

  const highest = Object.entries(marks).reduce((a, b) =>
    b[1] > a[1] ? b : a
  );

  const lowest = Object.entries(marks).reduce((a, b) =>
    b[1] < a[1] ? b : a
  );

  currentMarks = {
    marks,
    total,
    percentage,
    highest,
    lowest
  };

  marksResult.innerHTML = `
    <h3>Examination Result</h3>
    <strong>Total:</strong> ${total}/600<br>
    <strong>Percentage:</strong> ${percentage.toFixed(2)}%<br>
    <strong>Highest subject:</strong> ${highest[0]} (${highest[1]})<br>
    <strong>Lowest subject:</strong> ${lowest[0]} (${lowest[1]})
  `;

  saveRecordButton.disabled = false;
}

document.getElementById("calculateButton").addEventListener(
  "click",
  calculateMarks
);

saveRecordButton.addEventListener("click", () => {
  if (!currentMarks) {
    alert("Calculate your marks first.");
    return;
  }

  const examName =
    document.getElementById("examName").value.trim() || "Examination";

  const record = {
    id: Date.now(),
    name: examName,
    marks: currentMarks.marks,
    total: currentMarks.total,
    percentage: currentMarks.percentage,
    date: new Date().toLocaleDateString()
  };

  examRecords.push(record);
  saveData("examRecords", examRecords);

  currentMarks = null;
  marksResult.innerHTML = "<strong>Examination saved successfully!</strong>";
  saveRecordButton.disabled = true;

  subjectIds.forEach(id => {
    document.getElementById(id).value = "";
  });

  document.getElementById("examName").value = "";

  displayRecords();
});

function displayRecords() {
  const list = document.getElementById("recordsList");

  if (examRecords.length === 0) {
    list.innerHTML = "No examination records yet.";
    return;
  }

  list.innerHTML = "";

  [...examRecords].reverse().forEach(record => {
    const item = document.createElement("div");
    item.className = "record-item";

    const heading = document.createElement("strong");
    heading.textContent = record.name || "Examination";

    const details = document.createElement("p");
    details.textContent =
      `${record.total}/600 | ${Number(record.percentage).toFixed(2)}% | ${record.date || ""}`;

    const deleteButton = document.createElement("button");
    deleteButton.textContent = "Delete Record";

    deleteButton.addEventListener("click", () => {
      if (confirm("Delete this examination record?")) {
        examRecords = examRecords.filter(r => r.id !== record.id);
        saveData("examRecords", examRecords);
        displayRecords();
      }
    });

    item.append(heading, details, deleteButton);
    list.appendChild(item);
  });
}

displayRecords();

// =================================
// PERFORMANCE ANALYZER
// =================================

function displayPerformance() {
  const bestExam = document.getElementById("bestExam");
  const comparison = document.getElementById("comparisonResults");
  const subjectResults = document.getElementById("subjectResults");

  if (examRecords.length === 0) {
    bestExam.textContent = "No examination records yet.";
    comparison.textContent = "Save examinations to compare your progress.";
    subjectResults.textContent = "No data available yet.";
    return;
  }

  const best = examRecords.reduce((a, b) =>
    b.total > a.total ? b : a
  );

  bestExam.innerHTML = `
    <strong>${escapeHTML(best.name || "Examination")}</strong><br>
    Score: ${best.total}/600<br>
    Percentage: ${Number(best.percentage).toFixed(2)}%
  `;

  comparison.innerHTML = "";

  examRecords.forEach((record, index) => {
    const item = document.createElement("div");
    item.className = "subject-item";

    item.textContent =
      `${record.name || "Examination"}: ${record.total}/600`;

    if (index === examRecords.length - 1 && examRecords.length > 1) {
      const previous = examRecords[index - 1];
      const difference = record.total - previous.total;

      const change = document.createElement("p");

      if (difference > 0) {
        change.textContent = `Improved by ${difference} marks!`;
      } else if (difference < 0) {
        change.textContent = `Decreased by ${Math.abs(difference)} marks.`;
      } else {
        change.textContent = "Same total as the previous exam.";
      }

      item.appendChild(change);
    }

    comparison.appendChild(item);
  });

  subjectResults.innerHTML = "";

  subjects.forEach(subject => {
    const total = examRecords.reduce((sum, record) => {
      return sum + Number(record.marks?.[subject] || 0);
    }, 0);

    const average = total / examRecords.length;

    const item = document.createElement("div");
    item.className = "subject-item";
    item.textContent = `${subject}: ${average.toFixed(2)}/100`;

    subjectResults.appendChild(item);
  });
}

// =================================
// FOCUS TIMER
// =================================

let selectedMinutes = 15;
let remainingSeconds = selectedMinutes * 60;
let timerInterval = null;
let timerRunning = false;
let endTime = null;
let pauseCount = 0;
let sessionActive = false;

const timerDisplay = document.getElementById("timerDisplay");
const timerStatus = document.getElementById("timerStatus");
const pauseInfo = document.getElementById("pauseInfo");
const timerResult = document.getElementById("timerResult");

const startButton = document.getElementById("startTimerButton");
const pauseButton = document.getElementById("pauseTimerButton");
const resetButton = document.getElementById("resetTimerButton");

const durationButtons = document.querySelectorAll(".duration-button");

function formatTime(seconds) {
  const minutes = Math.floor(seconds / 60);
  const secs = seconds % 60;

  return String(minutes).padStart(2, "0") + ":" +
    String(secs).padStart(2, "0");
}

function updateTimerDisplay() {
  timerDisplay.textContent = formatTime(remainingSeconds);
}

function updatePauseInfo() {
  pauseInfo.textContent = "Pauses used: " + pauseCount;
}

function updateTimer() {
  if (!timerRunning) return;

  remainingSeconds = Math.max(
    0,
    Math.ceil((endTime - Date.now()) / 1000)
  );

  updateTimerDisplay();

  if (remainingSeconds <= 0) {
    finishTimer();
  }
}

durationButtons.forEach(button => {
  button.addEventListener("click", () => {
    if (sessionActive) return;

    selectedMinutes = Number(button.dataset.minutes);
    remainingSeconds = selectedMinutes * 60;

    durationButtons.forEach(b => b.classList.remove("active"));
    button.classList.add("active");

    updateTimerDisplay();
    timerStatus.textContent = "Ready to focus?";
    timerResult.innerHTML = "";
  });
});

startButton.addEventListener("click", () => {
  if (timerRunning) return;

  if (!sessionActive) {
    sessionActive = true;
    pauseCount = 0;
    updatePauseInfo();
  }

  endTime = Date.now() + remainingSeconds * 1000;
  timerRunning = true;

  timerStatus.textContent = "Stay focused! You can pause whenever needed.";
  startButton.disabled = true;
  pauseButton.disabled = false;

  clearInterval(timerInterval);
  timerInterval = setInterval(updateTimer, 250);
});

pauseButton.addEventListener("click", () => {
  if (!timerRunning) return;

  updateTimer();

  if (!timerRunning) return;

  remainingSeconds = Math.max(
    0,
    Math.ceil((endTime - Date.now()) / 1000)
  );

  timerRunning = false;
  pauseCount++;

  clearInterval(timerInterval);
  timerInterval = null;

  updateTimerDisplay();
  updatePauseInfo();

  timerStatus.textContent = "Timer paused. Resume when ready.";
  startButton.disabled = false;
  pauseButton.disabled = true;
});

resetButton.addEventListener("click", () => {
  clearInterval(timerInterval);
  timerInterval = null;

  timerRunning = false;
  sessionActive = false;
  remainingSeconds = selectedMinutes * 60;
  pauseCount = 0;
  endTime = null;

  updateTimerDisplay();
  updatePauseInfo();

  timerStatus.textContent = "Ready to focus?";
  timerResult.innerHTML = "";

  startButton.disabled = false;
  pauseButton.disabled = true;
});

function finishTimer() {
  clearInterval(timerInterval);
  timerInterval = null;

  timerRunning = false;
  remainingSeconds = 0;
  updateTimerDisplay();

  startButton.disabled = true;
  pauseButton.disabled = true;

  const basePoints = selectedMinutes === 15 ? 5 :
    selectedMinutes === 30 ? 10 :
    selectedMinutes === 45 ? 15 : 20;

  let earnedPoints = 0;

  if (pauseCount === 0) {
    earnedPoints = basePoints;
  } else if (pauseCount === 1) {
    earnedPoints = Math.max(0, basePoints - 1);
  }

  const history = getSaved("studyHistory", []);
  const points = getSaved("studyPoints", 0);

  const session = {
    id: Date.now(),
    minutes: selectedMinutes,
    pauses: pauseCount,
    points: earnedPoints,
    date: new Date().toLocaleString()
  };

  history.push(session);

  saveData("studyHistory", history);
  saveData("studyPoints", points + earnedPoints);

  timerStatus.textContent = "Session completed! Well done!";

  timerResult.innerHTML = `
    <h3>🎉 Session Completed!</h3>
    <p>Study duration: ${selectedMinutes} minutes</p>
    <p>Pauses: ${pauseCount}</p>
    <h3>Points earned: ${earnedPoints}</h3>
  `;

  sessionActive = false;

  displayRewards();
  displayHistory();
}

// =================================
// REWARD GALLERY
// =================================

function displayRewards() {
  const points = getSaved("studyPoints", 0);
  const history = getSaved("studyHistory", []);

  document.getElementById("totalPoints").textContent = points;
  document.getElementById("totalSessions").textContent = history.length;

  const achievements = [
    {
      icon: "🌱",
      title: "First Step",
      description: "Complete 1 study session",
      unlocked: history.length >= 1
    },
    {
      icon: "📘",
      title: "Dedicated Learner",
      description: "Complete 5 study sessions",
      unlocked: history.length >= 5
    },
    {
      icon: "⭐",
      title: "Star Student",
      description: "Earn 50 points",
      unlocked: points >= 50
    },
    {
      icon: "🏆",
      title: "Champion",
      description: "Earn 100 points",
      unlocked: points >= 100
    },
    {
      icon: "💎",
      title: "Diamond Learner",
      description: "Earn 250 points",
      unlocked: points >= 250
    },
    {
      icon: "👑",
      title: "Study Master",
      description: "Complete 20 sessions",
      unlocked: history.length >= 20
    }
  ];

  const list = document.getElementById("achievementList");
  list.innerHTML = "";

  achievements.forEach(achievement => {
    const item = document.createElement("div");

    item.className = achievement.unlocked
      ? "achievement"
      : "achievement locked";

    const icon = document.createElement("span");
    icon.textContent = achievement.unlocked ? achievement.icon : "🔒";

    const title = document.createElement("strong");
    title.textContent = achievement.title;

    const description = document.createElement("small");
    description.textContent = achievement.description;

    item.append(icon, title, document.createElement("br"), description);

    list.appendChild(item);
  });
}

// =================================
// STUDY HISTORY
// =================================

function displayHistory() {
  const history = getSaved("studyHistory", []);
  const list = document.getElementById("historyList");

  list.innerHTML = "";

  if (history.length === 0) {
    list.textContent = "No study sessions yet.";
    return;
  }

  [...history].reverse().forEach(session => {
    const item = document.createElement("div");
    item.className = "history-item";

    const title = document.createElement("strong");
    title.textContent = session.minutes + " minute study session";

    const details = document.createElement("p");
    details.textContent =
      `Pauses: ${session.pauses} | Points: ${session.points}`;

    const date = document.createElement("small");
    date.textContent = session.date;

    item.append(title, details, date);
    list.appendChild(item);
  });
}

// =================================
// SAFE TEXT DISPLAY
// =================================

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, character => {
    const replacements = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;"
    };

    return replacements[character];
  });
}

// =================================
// INITIAL DISPLAY
// =================================

displayRecords();
displayPerformance();
displayRewards();
displayHistory();
updateTimerDisplay();
updatePauseInfo();
// Register Service Worker
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker
      .register("./sw.js")
      .then(() => {
        console.log("Enjoy Studying is ready for offline use!");
      })
      .catch((error) => {
        console.error("Service Worker error:", error);
      });
  });
}
