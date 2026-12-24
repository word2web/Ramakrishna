const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];

// Reference non-leap year (2025) so calendar weekdays stay consistent for evergreen MM-DD browsing
const REF_YEAR = 2025;

let manifest = {};
let currentMMdd = getTodayMMdd();
let viewMonth = Number(currentMMdd.slice(0, 2)) - 1;

const readingEl = document.getElementById("reading");
const gridEl = document.getElementById("calendar-grid");
const monthLabelEl = document.getElementById("month-label");

function pad(n) {
  return String(n).padStart(2, "0");
}

function getTodayMMdd() {
  const now = new Date();
  return `${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

function toMMdd(monthIndex, day) {
  return `${pad(monthIndex + 1)}-${pad(day)}`;
}

function shiftMMdd(mmdd, deltaDays) {
  const [m, d] = mmdd.split("-").map(Number);
  const dt = new Date(REF_YEAR, m - 1, d + deltaDays);
  return `${pad(dt.getMonth() + 1)}-${pad(dt.getDate())}`;
}

async function loadReading(mmdd) {
  currentMMdd = mmdd;
  viewMonth = Number(mmdd.slice(0, 2)) - 1;
  window.location.hash = mmdd;
  renderCalendar();

  const candidates = mmdd === "02-29" ? ["02-29", "03-01", "01-01"] : [mmdd, "01-01"];

  for (const key of candidates) {
    try {
      const res = await fetch(`./readings/${key}.md`, { cache: "no-cache" });
      if (!res.ok) continue;
      const md = await res.text();
      const note = key !== mmdd
        ? `<p class="notice">No separate reading for ${mmdd}; showing ${key}.</p>`
        : "";
      readingEl.innerHTML = note + marked.parse(md);
      return;
    } catch {
      // Try next fallback
    }
  }

  readingEl.innerHTML = `
    <h2>Reading not yet added</h2>
    <p>No Markdown file found for <code>${mmdd}</code>.</p>
  `;
}

function renderCalendar() {
  monthLabelEl.textContent = MONTHS[viewMonth];
  gridEl.innerHTML = "";

  const firstDay = new Date(REF_YEAR, viewMonth, 1);
  // Convert Sun=0..Sat=6 to Mon=0..Sun=6
  const startOffset = (firstDay.getDay() + 6) % 7;
  const daysInMonth = new Date(REF_YEAR, viewMonth + 1, 0).getDate();

  for (let i = 0; i < startOffset; i++) {
    const spacer = document.createElement("span");
    spacer.className = "day empty";
    gridEl.appendChild(spacer);
  }

  const todayKey = getTodayMMdd();

  for (let day = 1; day <= daysInMonth; day++) {
    const key = toMMdd(viewMonth, day);
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "day";
    btn.textContent = day;

    if (manifest[key]) {
      btn.classList.add("has-reading");
      btn.title = `${key}: ${manifest[key].title}`;
    }
    if (key === todayKey) btn.classList.add("is-today");
    if (key === currentMMdd) btn.classList.add("is-selected");

    btn.addEventListener("click", () => loadReading(key));
    gridEl.appendChild(btn);
  }
}

document.getElementById("prev-day").addEventListener("click", () => {
  loadReading(shiftMMdd(currentMMdd, -1));
});

document.getElementById("next-day").addEventListener("click", () => {
  loadReading(shiftMMdd(currentMMdd, 1));
});

document.getElementById("today-btn").addEventListener("click", () => {
  loadReading(getTodayMMdd());
});

document.getElementById("prev-month").addEventListener("click", () => {
  viewMonth = (viewMonth + 11) % 12;
  renderCalendar();
});

document.getElementById("next-month").addEventListener("click", () => {
  viewMonth = (viewMonth + 1) % 12;
  renderCalendar();
});

window.addEventListener("hashchange", () => {
  const hashKey = window.location.hash.replace(/^#/, "");
  if (/^\d{2}-\d{2}$/.test(hashKey) && hashKey !== currentMMdd) {
    loadReading(hashKey);
  }
});

(async function init() {
  try {
    const res = await fetch("./readings/index.json", { cache: "no-cache" });
    if (res.ok) manifest = await res.json();
  } catch {
    manifest = {};
  }

  const hashKey = window.location.hash.replace(/^#/, "");
  const initialKey = /^\d{2}-\d{2}$/.test(hashKey) ? hashKey : getTodayMMdd();
  await loadReading(initialKey);
})();