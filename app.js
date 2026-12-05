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


