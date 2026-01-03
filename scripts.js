/******** FIREBASE ********/
const firebaseConfig = {
  apiKey: "AIzaSyApwtXgp3Rk7LOh3RViKRJaDxvjVvs",
  authDomain: "travel-7e8e8.firebaseapp.com",
  projectId: "travel-7e8e8",
  storageBucket: "travel-7e8e8.firebasestorage.app",
  messagingSenderId: "689717378320",
  appId: "1:689717378320:web:37b380f3ac0197232c7995"
};

firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();

/******** GLOBAL ********/
const PASSWORD = "mouthfullofhertits";
let currentMonth = new Date().getMonth();
let currentYear = new Date().getFullYear();
let selectedDate = null;
let unlocked = false;
let currentEntries = [];
let points = [];
let entryToDelete = null;

/******** CALENDAR ********/
function renderCalendar() {
  const cal = document.getElementById("calendar");
  cal.innerHTML = "";

  const firstDay = new Date(currentYear, currentMonth, 1).getDay();
  const days = new Date(currentYear, currentMonth + 1, 0).getDate();

  document.getElementById("monthLabel").innerText =
    new Date(currentYear, currentMonth).toLocaleString("default", { month: "long", year: "numeric" });

  for (let i = 0; i < firstDay; i++) cal.appendChild(document.createElement("div"));

  for (let d = 1; d <= days; d++) {
    const cell = document.createElement("div");
    cell.className = "day-cell";
    cell.innerText = d;
    const date = `${currentYear}-${String(currentMonth + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
    cell.onclick = () => openPasswordModal(date);
    cal.appendChild(cell);
  }
}

function changeMonth(n) {
  currentMonth += n;
  if (currentMonth < 0) { currentMonth = 11; currentYear--; }
  if (currentMonth > 11) { currentMonth = 0; currentYear++; }
  renderCalendar();
}

/******** MODALS ********/
function openModal(id) { document.getElementById(id).style.display = "flex"; }
function closeModal(id) { document.getElementById(id).style.display = "none"; }

/******** PASSWORD ********/
function togglePassword() {
  const i = document.getElementById("passwordInput");
  i.type = i.type === "password" ? "text" : "password";
}

function openPasswordModal(date) {
  selectedDate = date;
  unlocked = false;
  document.getElementById("passwordInput").value = "";
  openModal("passwordModal");
}

function confirmPassword() {
  const v = document.getElementById("passwordInput").value;
  if (v === PASSWORD) {
    unlocked = true;
    closeModal("passwordModal");
    loadEntriesForDate();
  } else {
    alert("Lorem ipsum ".repeat(20).slice(0, v.length));
  }
}

/******** ENTRIES ********/
function loadEntriesForDate() {
  db.collection("entries")
    .where("date", "==", selectedDate)
    .orderBy("timestamp", "desc")
    .get()
    .then(snap => {
      currentEntries = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      renderEntryCards();
      openModal("entriesModal");
    });
}

function renderEntryCards() {
  const c = document.getElementById("entriesList");
  c.innerHTML = "";
  if (!currentEntries.length) {
    c.innerHTML = "<p>No entries.</p>";
    return;
  }

  currentEntries.forEach(e => {
    const card = document.createElement("div");
    card.className = "entry-card";
    card.innerHTML = `
      <button class="delete-btn">Delete</button>
      <h3>${e.title || "Untitled"}</h3>
      <p>${e.mood || ""} • ${e.mode}</p>
    `;

    card.querySelector(".delete-btn").onclick = ev => {
      ev.stopPropagation();
      entryToDelete = e;
      document.getElementById("deletePassword").value = "";
      openModal("deleteModal");
    };

    card.onclick = () => openEntry(e);
    c.appendChild(card);
  });
}

/******** VIEW ********/
function openEntry(e) {
  closeModal("entriesModal");
  document.getElementById("entryContent").innerHTML = `
    <h2>${e.title}</h2>
    <p>${e.journal}</p>
    <p><em>${e.remarks || ""}</em></p>
  `;
  openModal("entryModal");
}

/******** DELETE ********/
function confirmDelete() {
  if (document.getElementById("deletePassword").value !== PASSWORD) return;
  db.collection("entries").doc(entryToDelete.id).delete().then(() => {
    closeModal("deleteModal");
    loadEntriesForDate();
  });
}

/******** ADD ********/
document.getElementById("addBtn").onclick = () => {
  points = [];
  openModal("addModal");
};

function addPoint() {
  const v = +pointValue.value;
  const r = pointReason.value;
  if (!v || !r) return;
  points.push({ value: v, reason: r });
  pointsList.innerHTML += `<li>${v} – ${r}</li>`;
  pointsTotal.innerText = points.reduce((s, p) => s + p.value, 0);
  pointValue.value = pointReason.value = "";
}

function saveNote() {
  const entry = {
    title: title.value,
    journal: journal.value,
    remarks: remarks.value,
    mood: mood.value,
    rating: rating.value,
    mode: mode.value,
    points,
    totalPoints: points.reduce((s, p) => s + p.value, 0),
    date: new Date().toISOString().split("T")[0],
    timestamp: Date.now()
  };

  db.collection("entries").add(entry).then(() => closeModal("addModal"));
}

/******** SPOTIFY ********/
let spotifyStarted = false;
function startSpotify() {
  if (spotifyStarted) return;
  const f = document.getElementById("spotifyFrame");
  f.src += "&autoplay=1";
  spotifyStarted = true;
}

document.addEventListener("click", startSpotify, { once: true });
document.addEventListener("keydown", startSpotify, { once: true });

/******** INIT ********/
renderCalendar();
