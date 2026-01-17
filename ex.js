const STORAGE_KEY = "myLeads";

let myLeads = [];

const inputElement = document.getElementById("inputField");
const inputBtn = document.getElementById("submitButton");
const ulEl = document.getElementById("ulEl");
const delBtn = document.getElementById("del-btn");
const tabBtn = document.getElementById("tab-btn");

// Initialize from localStorage
const leadsFromLocalStorage = (() => {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY));
  } catch (e) {
    return null;
  }
})();

if (Array.isArray(leadsFromLocalStorage)) {
  myLeads = leadsFromLocalStorage;
  render(myLeads);
}

function saveToStorage() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(myLeads));
}

function isValidUrl(value) {
  if (!value) return false;
  const v = value.trim();
  return v.length > 0;
}

function normalizeUrl(value) {
  const v = value.trim();
  if (/^(https?:\/\/)/i.test(v)) return v;
  return "http://" + v;
}

function addLead(url) {
  const normalized = normalizeUrl(url);
  if (!myLeads.includes(normalized)) {
    myLeads.push(normalized);
    saveToStorage();
    render(myLeads);
  } else {
     alert("This URL is already saved.");
  }
}

function clearAllLeads() {
  const confirmed = confirm("Are you sure you want to delete all saved tabs?");
  if (!confirmed) return;
  localStorage.removeItem(STORAGE_KEY);
  myLeads = [];
  render(myLeads);
}

function render(Leads) {
  if (!Array.isArray(Leads) || Leads.length === 0) {
    ulEl.innerHTML = "<li>No saved tabs</li>";
    return;
  }

  const listItems = Leads
    .map((lead, i) => `
      <li class="lead-item" data-index="${i}">
        <a href="${lead}" target="_blank" rel="noopener noreferrer">${lead}</a>
        <button class="delete-btn" data-index="${i}" title="Delete">
          <!-- simple X icon -->
          <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            <path fill="currentColor" d="M18.3 5.71a1 1 0 0 0-1.41 0L12 10.59 7.11 5.7A1 1 0 0 0 5.7 7.11L10.59 12l-4.89 4.89a1 1 0 1 0 1.41 1.41L12 13.41l4.89 4.89a1 1 0 0 0 1.41-1.41L13.41 12l4.89-4.89a1 1 0 0 0 0-1.4z"/>
          </svg>
        </button>
      </li>`
    )
    .join("");

  ulEl.innerHTML = listItems;
}

// delete single lead by index
function deleteLead(index) {
  if (!Number.isInteger(index) || index < 0 || index >= myLeads.length) return;
  const confirmed = confirm("Delete this saved tab?");
  if (!confirmed) return;
  myLeads.splice(index, 1);
  saveToStorage();
  render(myLeads);
}

// event delegation for delete buttons
ulEl.addEventListener("click", (e) => {
  const btn = e.target.closest(".delete-btn");
  if (!btn) return;
  const idx = Number(btn.dataset.index);
  deleteLead(idx);
});

// Event listeners
inputBtn.addEventListener("click", () => {
  const value = inputElement.value;
  if (!isValidUrl(value)) {
    alert("Please enter a valid URL or text.");
    return;
  }
  addLead(value);
  inputElement.value = "";
});

// allow Enter key to add
inputElement.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    inputBtn.click();
  }
});

// Use chrome.tabs when available (extension), otherwise notify user
tabBtn.addEventListener("click", () => {
  if (typeof chrome !== "undefined" && chrome.tabs && chrome.tabs.query) {
    chrome.tabs.query({ active: true, currentWindow: true }, function (tabs) {
      if (tabs && tabs[0] && tabs[0].url) {
        addLead(tabs[0].url);
      } else {
        alert("No active tab URL found.");
      }
    });
  } else {
    alert("chrome.tabs is not available in this environment.");
  }
});

// Confirm before deleting all (single click)
delBtn.addEventListener("click", clearAllLeads);
