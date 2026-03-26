// PrefillAI Background Service Worker
// Handles API calls and background tasks

console.log("[PrefillAI Background] Service worker initialized");

// State management
let apiEndpoint = null;
let apiKey = null;

// Load settings from storage
chrome.storage.sync.get(["apiEndpoint", "apiKey"], (result) => {
  apiEndpoint = result.apiEndpoint || "";
  apiKey = result.apiKey || "";
  console.log("[PrefillAI Background] Settings loaded");
});

// Listen for messages
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  console.log("[PrefillAI Background] Message received:", request);

  switch (request.action) {
    case "callAPI":
      handleAPICall(request.context)
        .then((response) => sendResponse({ success: true, response }))
        .catch((error) => sendResponse({ success: false, error: error.message }));
      return true; // Keep channel open for async response

    case "saveSettings":
      chrome.storage.sync.set(
        {
          apiEndpoint: request.apiEndpoint,
          apiKey: request.apiKey,
        },
        () => {
          apiEndpoint = request.apiEndpoint;
          apiKey = request.apiKey;
          console.log("[PrefillAI Background] Settings saved");
          sendResponse({ success: true });
        },
      );
      return true;

    case "getSettings":
      sendResponse({
        success: true,
        settings: { apiEndpoint, apiKey },
      });
      break;

    default:
      sendResponse({ success: false, error: "Unknown action" });
  }

  return false;
});

/**
 * Make API call to LLM service
 * This is a placeholder - actual implementation will be added later
 */
async function handleAPICall(context) {
  console.log("[PrefillAI Background] Preparing API call...");
  console.log("[PrefillAI Background] Context:", context);

  // Placeholder for actual API implementation
  // TODO: Implement actual API call when endpoint is ready

  if (!apiEndpoint) {
    throw new Error("API endpoint not configured");
  }

  console.log("[PrefillAI Background] API endpoint:", apiEndpoint);
  console.log("[PrefillAI Background] API call will be implemented here");

  // Simulated API call structure (to be implemented)
  /*
  const response = await fetch(apiEndpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      context: context,
      model: 'gpt-4', // or other model
      temperature: 0.7,
      systemPrompt: 'You are a form-filling assistant...'
    })
  });

  if (!response.ok) {
    throw new Error(`API call failed: ${response.statusText}`);
  }

  const data = await response.json();
  return data;
  */

  // Return placeholder response format
  return {
    fieldData: {
      // Format: { selector: value }
      // Example will be based on actual API response
    },
  };
}

// Install/Update handler
chrome.runtime.onInstalled.addListener((details) => {
  console.log("[PrefillAI Background] Extension installed/updated:", details.reason);

  if (details.reason === "install") {
    // Set default values
    chrome.storage.sync.set({
      apiEndpoint: "",
      apiKey: "",
    });
  }
});

console.log("[PrefillAI Background] Background script ready");
