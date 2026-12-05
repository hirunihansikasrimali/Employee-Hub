const STORAGE_KEY = "employeeHubEmployees";
const sampleEmployees = [
  { id: "sample-1", fullName: "Maya Perera", email: "maya.perera@company.com", phone: "+94 77 123 4567", department: "Engineering", designation: "Software Engineer", employeeType: "Full-time", joiningDate: "2025-11-12" },
  { id: "sample-2", fullName: "Noah Silva", email: "noah.silva@company.com", phone: "+94 71 234 5678", department: "Design", designation: "UI/UX Designer", employeeType: "Full-time", joiningDate: "2026-01-08" },
  { id: "sample-3", fullName: "Amara Fernando", email: "amara.fernando@company.com", phone: "+94 76 345 6789", department: "Marketing", designation: "Marketing Executive", employeeType: "Full-time", joiningDate: "2026-11-03" },
  { id: "sample-4", fullName: "Ethan Jay", email: "ethan.jay@company.com", phone: "+94 75 456 7890", department: "Finance", designation: "Finance Assistant", employeeType: "Part-time", joiningDate: "2026-05-22" },
  { id: "sample-5", fullName: "Zara Wijesinghe", email: "zara@company.com", phone: "+94 78 567 8901", department: "Human Resources", designation: "HR Coordinator", employeeType: "Full-time", joiningDate: "2026-11-17" },
  { id: "sample-6", fullName: "Ryan Deen", email: "ryan.deen@company.com", phone: "+94 72 678 9012", department: "Operations", designation: "Operations Associate", employeeType: "Contract", joiningDate: "2024-09-14" }];

let employees = readSavedEmployees();
let chartInstance = null;
let toastTimer = null;
const modalBackdrop = document.getElementById("modalBackdrop");
const form = document.getElementById("employeeForm");

function readSavedEmployees() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved === null ? [...sampleEmployees] : JSON.parse(saved);
  } catch (error) {
    console.warn("Could not read saved employee data:", error);
    return [...sampleEmployees];
  }
}

function saveEmployees() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(employees)); }
  catch (error) { alert("Browser storage is unavailable. Your changes may not persist."); }
}

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char]));
}

function initials(name) {
  return name.trim().split(/\s+/).slice(0, 2).map(part => part[0].toUpperCase()).join("");
}

function showToast(message) {
  const toast = document.getElementById("toastMessage");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
}

function openModal() {
  resetForm();
  modalBackdrop.classList.add("open");
  modalBackdrop.setAttribute("aria-hidden", "false");
  document.getElementById("fullName").focus();
}

function closeModal() {
  modalBackdrop.classList.remove("open");
  modalBackdrop.setAttribute("aria-hidden", "true");
  resetForm();
}

function resetForm() {
  form.reset();
  document.getElementById("employeeId").value = "";
  document.getElementById("modalTitle").textContent = "Create profile";
  document.getElementById("saveBtn").textContent = "Save profile";
  document.getElementById("joiningDate").value = new Date().toISOString().slice(0, 10);
}

function renderEmployees() {
  const searchTerm = document.getElementById("searchInput").value.toLowerCase().trim();
  const department = document.getElementById("departmentFilter").value;
  const shown = employees.filter(employee => {
    const text = [employee.fullName, employee.email, employee.department, employee.designation].join(" ").toLowerCase();
    return text.includes(searchTerm) && (!department || employee.department === department);
  });
  const grid = document.getElementById("employeeGrid");
  grid.innerHTML = shown.map((employee, index) => `
    <article class="employee-card">
      <div class="card-top"><div class="employee-avatar av-${index % 6}">${escapeHTML(initials(employee.fullName))}</div>
      <div class="card-actions"><button class="icon-btn" data-action="edit" data-id="${escapeHTML(employee.id)}" title="Edit profile" aria-label="Edit profile">✎</button>
      <button class="icon-btn" data-action="delete" data-id="${escapeHTML(employee.id)}" title="Delete profile" aria-label="Delete profile">×</button></div></div>
      <div class="employee-name">${escapeHTML(employee.fullName)}</div><div class="employee-role">${escapeHTML(employee.designation)}</div>
      <span class="department-tag">${escapeHTML(employee.department)}</span>
      <div class="card-meta"><span>✉ ${escapeHTML(employee.email)}</span><span>${escapeHTML(employee.employeeType)}</span></div>
    </article>`).join("");
  document.getElementById("resultCount").textContent = `${shown.length} profile${shown.length === 1 ? "" : "s"}`;
  document.getElementById("emptyState").style.display = shown.length ? "none" : "block";
  grid.style.display = shown.length ? "grid" : "none";
}

function renderDepartmentFilter() {
  const select = document.getElementById("departmentFilter");
  const previous = select.value;
  const departments = [...new Set(employees.map(employee => employee.department))].sort();
  select.innerHTML = '<option value="">All departments</option>' + departments.map(department => `<option value="${escapeHTML(department)}">${escapeHTML(department)}</option>`).join("");
  select.value = departments.includes(previous) ? previous : "";
}

function renderStats() {
  const departments = [...new Set(employees.map(employee => employee.department))];
  const types = [...new Set(employees.map(employee => employee.employeeType))];
  const now = new Date();
  const recent = employees.filter(employee => {
    if (!employee.joiningDate) return false;
    const date = new Date(employee.joiningDate + "T00:00:00");
    return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
  }).length;
  document.getElementById("totalEmployees").textContent = employees.length;
  document.getElementById("totalDepartments").textContent = departments.length;
  document.getElementById("newEmployees").textContent = recent;
  document.getElementById("typesCount").textContent = types.length;
}

function renderChart() {
  const labels = [...new Set(employees.map(employee => employee.department))];
  const counts = labels.map(label => employees.filter(employee => employee.department === label).length);
  const canvas = document.getElementById("departmentChart");
  const fallback = document.getElementById("chartFallback");
  if (typeof Chart === "undefined") {
    canvas.style.display = "none";
    fallback.style.display = "flex";
    return;
  }
  canvas.style.display = "block";
  fallback.style.display = "none";
  if (chartInstance) chartInstance.destroy();
  chartInstance = new Chart(canvas, { type: "doughnut", data: { labels, datasets: [{ data: counts, backgroundColor: ["#5b8df7", "#9a7bec", "#45c6a0", "#f4b36d", "#ed82a7", "#65c5d7"], borderColor: "#fff", borderWidth: 3, hoverOffset: 7 }] }, options: { responsive: true, maintainAspectRatio: false, cutout: "67%", plugins: { legend: { position: "bottom", labels: { usePointStyle: true, pointStyle: "circle", padding: 14, boxWidth: 8, font: { size: 10 } } }, tooltip: { callbacks: { label: context => ` ${context.label}: ${context.raw} employee(s)` } } } } });
}

function refresh() { renderDepartmentFilter(); renderEmployees(); renderStats(); renderChart(); }
function editEmployee(id) {
  const employee = employees.find(item => item.id === id);
  if (!employee) return;
  document.getElementById("employeeId").value = employee.id;
  document.getElementById("fullName").value = employee.fullName;
  document.getElementById("email").value = employee.email;
  document.getElementById("phone").value = employee.phone || "";
  document.getElementById("department").value = employee.department;
  document.getElementById("designation").value = employee.designation;
  document.getElementById("employeeType").value = employee.employeeType;
  document.getElementById("joiningDate").value = employee.joiningDate;
  document.getElementById("modalTitle").textContent = "Edit profile";
  document.getElementById("saveBtn").textContent = "Update profile";
  modalBackdrop.classList.add("open");
  modalBackdrop.setAttribute("aria-hidden", "false");
}

function deleteEmployee(id) {
  const employee = employees.find(item => item.id === id);
  if (!employee) return;
  if (!confirm(`Delete profile for ${employee.fullName}?`)) return;
  employees = employees.filter(item => item.id !== id);
  saveEmployees(); refresh(); showToast("Employee profile deleted.");
}

document.getElementById("addEmployeeBtn").addEventListener("click", openModal);
document.getElementById("newProfileBtn").addEventListener("click", openModal);
document.getElementById("emptyAddBtn").addEventListener("click", openModal);
document.getElementById("closeModalBtn").addEventListener("click", closeModal);
document.getElementById("cancelBtn").addEventListener("click", closeModal);
modalBackdrop.addEventListener("click", event => { if (event.target === modalBackdrop) closeModal(); });
document.addEventListener("keydown", event => { if (event.key === "Escape" && modalBackdrop.classList.contains("open")) closeModal(); });
document.getElementById("searchInput").addEventListener("input", renderEmployees);
document.getElementById("departmentFilter").addEventListener("change", renderEmployees);
document.getElementById("employeeGrid").addEventListener("click", event => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;
  const id = button.dataset.id;
  if (button.dataset.action === "edit") editEmployee(id);
  if (button.dataset.action === "delete") deleteEmployee(id);
});

form.addEventListener("submit", event => {
  event.preventDefault();
  const id = document.getElementById("employeeId").value;
  const record = { id: id || `employee-${Date.now()}`, fullName: document.getElementById("fullName").value.trim(), email: document.getElementById("email").value.trim(), phone: document.getElementById("phone").value.trim(), department: document.getElementById("department").value, designation: document.getElementById("designation").value.trim(), employeeType: document.getElementById("employeeType").value, joiningDate: document.getElementById("joiningDate").value };
  const duplicate = employees.some(employee => employee.email.toLowerCase() === record.email.toLowerCase() && employee.id !== id);
  if (duplicate) { alert("This email address already exists. Please use a different email."); return; }
  if (id) { employees = employees.map(employee => employee.id === id ? record : employee); showToast("Employee profile updated."); }
  else { employees.unshift(record); showToast("Employee profile added."); }
  saveEmployees(); refresh(); closeModal();
});

// Initial app display
refresh();
// API integration reminder: this demo uses localStorage. Connect the lecturer's API only
// after receiving the actual base URL and exact payload shape; do not guess either.

