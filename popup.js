// PrefillAI Popup Script

console.log("[PrefillAI Popup] Loaded");

// DOM elements
const detectBtn = document.getElementById("detectBtn");
const prepareContextBtn = document.getElementById("prepareContextBtn");
const fillFormBtn = document.getElementById("fillFormBtn");
const testFillBtn = document.getElementById("testFillBtn");
const saveSettingsBtn = document.getElementById("saveSettingsBtn");
const clearLogBtn = document.getElementById("clearLogBtn");

const fieldCountEl = document.getElementById("fieldCount");
const apiStatusEl = document.getElementById("apiStatus");
const additionalContextEl = document.getElementById("additionalContext");
const testResponseEl = document.getElementById("testResponse");
const apiEndpointEl = document.getElementById("apiEndpoint");
const apiKeyEl = document.getElementById("apiKey");
const logOutputEl = document.getElementById("logOutput");

// State
let detectedFields = [];
let currentContext = null;

// Initialize
init();

function init() {
  log("Popup initialized", "info");
  loadSettings();

  // Event listeners
  detectBtn.addEventListener("click", detectFields);
  prepareContextBtn.addEventListener("click", prepareContext);
  fillFormBtn.addEventListener("click", fillFormWithAPI);
  testFillBtn.addEventListener("click", testFill);
  saveSettingsBtn.addEventListener("click", saveSettings);
  clearLogBtn.addEventListener("click", clearLog);
}

/**
 * Load settings from storage
 */
function loadSettings() {
  chrome.storage.sync.get(["apiEndpoint", "apiKey"], (result) => {
    if (result.apiEndpoint) {
      apiEndpointEl.value = result.apiEndpoint;
      apiStatusEl.textContent = "Configured";
      apiStatusEl.style.color = "green";
    }
    if (result.apiKey) {
      apiKeyEl.value = result.apiKey;
    }
    log("Settings loaded", "info");
  });
}

/**
 * Save settings
 */
function saveSettings() {
  const endpoint = apiEndpointEl.value.trim();
  const key = apiKeyEl.value.trim();

  chrome.runtime.sendMessage(
    {
      action: "saveSettings",
      apiEndpoint: endpoint,
      apiKey: key,
    },
    (response) => {
      if (response.success) {
        log("Settings saved successfully", "success");
        if (endpoint) {
          apiStatusEl.textContent = "Configured";
          apiStatusEl.style.color = "green";
        }
      } else {
        log("Failed to save settings", "error");
      }
    },
  );
}

/**
 * Detect fields on current page
 */
function detectFields() {
  log("Detecting fields...", "info");

  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    chrome.tabs.sendMessage(tabs[0].id, { action: "detectFields" }, (response) => {
      if (chrome.runtime.lastError) {
        log(`Error: ${chrome.runtime.lastError.message}`, "error");
        return;
      }

      if (response && response.success) {
        detectedFields = response.fields;
        fieldCountEl.textContent = detectedFields.length;
        log(`Detected ${detectedFields.length} fields`, "success");
        log(JSON.stringify(detectedFields, null, 2), "data");

        if (detectedFields.length > 0) {
          fillFormBtn.disabled = false;
        }
      } else {
        log("Failed to detect fields", "error");
      }
    });
  });
}

/**
 * Prepare context for API
 */
function prepareContext() {
  log("Preparing context...", "info");

  const additionalContext = additionalContextEl.value.trim();
  const contextData = additionalContext ? { userNotes: additionalContext } : {};

  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    chrome.tabs.sendMessage(
      tabs[0].id,
      {
        action: "prepareContext",
        additionalContext: contextData,
      },
      (response) => {
        if (chrome.runtime.lastError) {
          log(`Error: ${chrome.runtime.lastError.message}`, "error");
          return;
        }

        if (response && response.success) {
          currentContext = response.context;
          log("Context prepared successfully", "success");
          log("Context data:", "info");
          log(JSON.stringify(currentContext, null, 2), "data");

          // Copy to clipboard
          copyToClipboard(JSON.stringify(currentContext, null, 2));
          log("Context copied to clipboard!", "success");
        } else {
          log("Failed to prepare context", "error");
        }
      },
    );
  });
}

/**
 * Fill form with API response (placeholder)
 */
function fillFormWithAPI() {
  log("API call feature - To be implemented", "info");
  log("This will call the background script to make API request", "info");

  // Placeholder for actual implementation
  /*
  if (!currentContext) {
    log('Please prepare context first', 'error');
    return;
  }

  chrome.runtime.sendMessage({
    action: 'callAPI',
    context: currentContext
  }, (response) => {
    if (response.success) {
      // Fill form with API response
      fillFormWithData(response.response);
    } else {
      log(`API Error: ${response.error}`, 'error');
    }
  });
  */
}

/**
 * Test fill with sample response
 */
function testFill() {
  const testData = testResponseEl.value.trim();

  if (!testData) {
    log("Please enter test response data", "error");
    return;
  }

  try {
    const parsedData = JSON.parse(testData);
    log("Test data parsed successfully", "success");
    fillFormWithData(parsedData);
  } catch (error) {
    log(`Invalid JSON: ${error.message}`, "error");
  }
}

/**
 * Fill form with provided data
 */
function fillFormWithData(data) {
  log("Filling form...", "info");
  log("Data to fill:", "info");
  log(JSON.stringify(data, null, 2), "data");

  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    chrome.tabs.sendMessage(
      tabs[0].id,
      {
        action: "fillForm",
        data: data,
      },
      (response) => {
        if (chrome.runtime.lastError) {
          log(`Error: ${chrome.runtime.lastError.message}`, "error");
          return;
        }

        if (response && response.success) {
          log(`Form filled successfully! ${response.filledCount} fields filled`, "success");
          if (response.filledFields.length > 0) {
            log("Filled fields: " + response.filledFields.join(", "), "info");
          }
        } else {
          log("Form fill failed", "error");
          if (response.errors && response.errors.length > 0) {
            response.errors.forEach((err) => log(err, "error"));
          }
        }
      },
    );
  });
}

/**
 * Log message to popup console
 */
function log(message, type = "info") {
  const timestamp = new Date().toLocaleTimeString();
  const logEntry = document.createElement("div");
  logEntry.className = `log-entry log-${type}`;

  const timeSpan = document.createElement("span");
  timeSpan.className = "log-time";
  timeSpan.textContent = `[${timestamp}]`;

  const messageSpan = document.createElement("span");
  messageSpan.className = "log-message";
  messageSpan.textContent = message;

  logEntry.appendChild(timeSpan);
  logEntry.appendChild(messageSpan);

  logOutputEl.appendChild(logEntry);
  logOutputEl.scrollTop = logOutputEl.scrollHeight;

  // Also log to browser console
  console.log(`[PrefillAI Popup] [${type.toUpperCase()}] ${message}`);
}

/**
 * Clear log
 */
function clearLog() {
  logOutputEl.innerHTML = '<p class="info">Log cleared</p>';
}

/**
 * Copy text to clipboard
 */
function copyToClipboard(text) {
  navigator.clipboard.writeText(text).catch((err) => {
    console.error("Failed to copy to clipboard:", err);
  });
}
