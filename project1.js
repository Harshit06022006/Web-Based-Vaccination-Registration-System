// Utility: get and set arrays/objects in localStorage
function getLS(key, fallback) {
  return JSON.parse(localStorage.getItem(key) || JSON.stringify(fallback));
}
function setLS(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

// Initialize vaccines list in localStorage if not already
if (!localStorage.getItem("vaccines")) {
  const initial = [
    { name: "Covaxin", available: true },
    { name: "Covishield", available: true },
    { name: "Pfizer", available: true },
    { name: "BCG (Tuberculosis)", available: true },
    { name: "Polio (OPV/IPV)", available: true },
    { name: "Influenza (Flu Shot)", available: true },
    { name: "Rabies Vaccine", available: true }
  ];
  setLS("vaccines", initial);
}

// Get & Save Registrations
function getRegistrations() {
  return getLS("registrations", []);
}
function saveRegistrations(data) {
  setLS("registrations", data);
}

// Populate vaccine dropdown (only available ones)
function renderVaccineOptions() {
  const sel = document.getElementById("vaccine");
  const vs = getLS("vaccines", []);
  sel.innerHTML = "";
  const available = vs.filter(v => v.available);
  if (available.length === 0) {
    const opt = document.createElement("option");
    opt.textContent = "No vaccines available";
    opt.disabled = true;
    sel.appendChild(opt);
  } else {
    available.forEach(v => {
      const opt = document.createElement("option");
      opt.value = v.name;
      opt.textContent = v.name;
      sel.appendChild(opt);
    });
  }
}

// Render the registrations table
function renderTable() {
  const data = getRegistrations();
  const q = (document.getElementById("searchBox").value || "").toLowerCase();
  const tbody = document.getElementById("tableBody");
  tbody.innerHTML = "";
  data
    .filter(r => r.name.toLowerCase().includes(q) || r.phone.includes(q))
    .forEach(r => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${r.id}</td>
        <td>${r.name}</td>
        <td>${r.phone}</td>
        <td>${r.vaccine}</td>
        <td>${r.date}</td>
        <td>${r.pending ? "⏳ Pending" : "✅ Done"}</td>
      `;
      tbody.appendChild(tr);
    });
}

// Registration form handling
document.getElementById("registrationForm").addEventListener("submit", function(e) {
  e.preventDefault();
  const name = document.getElementById("name").value.trim();
  const phone = document.getElementById("phone").value.trim();
  const vaccine = document.getElementById("vaccine").value;
  const date = document.getElementById("date").value;

  if (!name || !phone || !vaccine || !date) {
    alert("Please fill all fields!");
    return;
  }

  const regs = getRegistrations();
  const newReg = {
    id: "VAC-" + Math.random().toString(36).substr(2, 6).toUpperCase(),
    name,
    phone,
    vaccine,
    date,
    pending: true
  };
  regs.push(newReg);
  saveRegistrations(regs);

  alert("Registration successful! ID: " + newReg.id);
  this.reset();
  renderTable();
});

// Search input
document.getElementById("searchBox").addEventListener("keyup", renderTable);

// Reviews
// --- REVIEWS FUNCTIONALITY ---

function getReviews() {
  return JSON.parse(localStorage.getItem("reviews") || "[]");
}

function saveReviews(data) {
  localStorage.setItem("reviews", JSON.stringify(data));
}

function renderReviews() {
  const reviews = getReviews();
  const container = document.getElementById("reviewList");
  container.innerHTML = "";

  if (reviews.length === 0) {
    container.innerHTML = "<p>No reviews yet. Be the first to share your feedback!</p>";
    return;
  }

  reviews.forEach((r) => {
    const div = document.createElement("div");
    div.classList.add("review-card");
    div.innerHTML = `
      <h4>${r.name}</h4>
      <small>${r.role}</small>
      <div class="rating">${r.rating}</div>
      <p>${r.message}</p>
    `;
    container.appendChild(div);
  });
}

// Handle Review Form
document.getElementById("reviewForm").addEventListener("submit", (e) => {
  e.preventDefault();

  const name = document.getElementById("reviewerName").value.trim();
  const role = document.getElementById("reviewerRole").value;
  const rating = document.getElementById("rating").value;
  const message = document.getElementById("reviewMessage").value.trim();

  if (!name || !role || !rating || !message) {
    alert("Please fill in all fields before submitting your review.");
    return;
  }

  const reviews = getReviews();
  reviews.push({ name, role, rating, message });
  saveReviews(reviews);

  alert("✅ Thank you for your feedback!");
  document.getElementById("reviewForm").reset();
  renderReviews();
});

renderReviews();




// FAQ toggle
function toggleFAQ(h3elem) {
  const p = h3elem.nextElementSibling;
  p.hidden = !p.hidden;
}

// On page load
window.addEventListener("load", function() {
  // Show pending alert
  const regs = getRegistrations();
  const pendingCount = regs.filter(r => r.pending).length;
  if (pendingCount > 0) {
    alert(`⚠️ You have ${pendingCount} pending vaccination(s).`);
  }
  renderVaccineOptions();
  renderTable();
  renderReviews();
});
localStorage.removeItem("reviews");



