// PrefillAI Content Script
// Runs on all web pages to detect and fill forms

console.log("[PrefillAI] Content script loaded");

class FormAnalyzer {
  constructor() {
    this.fields = [];
    this.formContext = null;
  }

  /**
   * Generate unique CSS selector for an element
   */
  getUniqueSelector(element) {
    if (element.id) {
      return `#${element.id}`;
    }

    let path = [];
    let current = element;

    while (current && current.nodeType === Node.ELEMENT_NODE) {
      let selector = current.nodeName.toLowerCase();

      if (current.className) {
        const classes = Array.from(current.classList).filter((c) => c.trim());
        if (classes.length > 0) {
          selector += "." + classes.join(".");
        }
      }

      // Add nth-child if needed for uniqueness
      if (current.parentNode) {
        const siblings = Array.from(current.parentNode.children);
        const sameTagSiblings = siblings.filter((s) => s.nodeName === current.nodeName);
        if (sameTagSiblings.length > 1) {
          const index = sameTagSiblings.indexOf(current) + 1;
          selector += `:nth-of-type(${index})`;
        }
      }

      path.unshift(selector);
      current = current.parentNode;

      // Stop at form or body
      if (current && (current.nodeName === "FORM" || current.nodeName === "BODY")) {
        break;
      }
    }

    return path.join(" > ");
  }

  /**
   * Get label text for an input field
   */
  getFieldLabel(element) {
    // Check for associated label
    if (element.id) {
      const label = document.querySelector(`label[for="${element.id}"]`);
      if (label) return label.textContent.trim();
    }

    // Check for parent label
    const parentLabel = element.closest("label");
    if (parentLabel) return parentLabel.textContent.trim();

    // Check for placeholder
    if (element.placeholder) return element.placeholder;

    // Check for aria-label
    if (element.getAttribute("aria-label")) {
      return element.getAttribute("aria-label");
    }

    // Check for name attribute
    if (element.name) return element.name;

    return "Unknown";
  }

  /**
   * Get field metadata
   */
  getFieldMetadata(element) {
    const metadata = {
      selector: this.getUniqueSelector(element),
      type: element.type || element.tagName.toLowerCase(),
      name: element.name || "",
      id: element.id || "",
      label: this.getFieldLabel(element),
      placeholder: element.placeholder || "",
      value: element.value || "",
      required: element.required || false,
      pattern: element.pattern || "",
      minLength: element.minLength || null,
      maxLength: element.maxLength || null,
      min: element.min || null,
      max: element.max || null,
      step: element.step || null,
      autocomplete: element.autocomplete || "",
      ariaLabel: element.getAttribute("aria-label") || "",
      classes: Array.from(element.classList),
      tagName: element.tagName.toLowerCase(),
    };

    // For select elements, get options
    if (element.tagName.toLowerCase() === "select") {
      metadata.options = Array.from(element.options).map((opt) => ({
        value: opt.value,
        text: opt.text,
        selected: opt.selected,
      }));
    }

    // For radio/checkbox, get group info
    if (element.type === "radio" || element.type === "checkbox") {
      metadata.checked = element.checked;
      if (element.name) {
        const group = document.querySelectorAll(`input[name="${element.name}"]`);
        metadata.groupSize = group.length;
      }
    }

    return metadata;
  }

  /**
   * Detect all form fields on the page
   */
  detectFormFields() {
    console.log("[PrefillAI] Starting form field detection...");

    this.fields = [];

    // Get all input fields
    const inputs = document.querySelectorAll('input:not([type="hidden"]):not([type="submit"]):not([type="button"])');
    console.log(`[PrefillAI] Found ${inputs.length} input fields`);

    inputs.forEach((input, index) => {
      const metadata = this.getFieldMetadata(input);
      this.fields.push(metadata);
      console.log(`[PrefillAI] Input ${index + 1}:`, metadata);
    });

    // Get all textarea fields
    const textareas = document.querySelectorAll("textarea");
    console.log(`[PrefillAI] Found ${textareas.length} textarea fields`);

    textareas.forEach((textarea, index) => {
      const metadata = this.getFieldMetadata(textarea);
      this.fields.push(metadata);
      console.log(`[PrefillAI] Textarea ${index + 1}:`, metadata);
    });

    // Get all select fields
    const selects = document.querySelectorAll("select");
    console.log(`[PrefillAI] Found ${selects.length} select fields`);

    selects.forEach((select, index) => {
      const metadata = this.getFieldMetadata(select);
      this.fields.push(metadata);
      console.log(`[PrefillAI] Select ${index + 1}:`, metadata);
    });

    console.log(`[PrefillAI] Total fields detected: ${this.fields.length}`);
    console.log("[PrefillAI] Complete field data:", this.fields);

    return this.fields;
  }

  /**
   * Prepare context for AI API
   */
  prepareContextForAPI(additionalContext = {}) {
    console.log("[PrefillAI] Preparing context for API...");

    const context = {
      url: window.location.href,
      title: document.title,
      timestamp: new Date().toISOString(),
      fields: this.fields,
      formCount: document.querySelectorAll("form").length,
      additionalContext: additionalContext,
      metadata: {
        userAgent: navigator.userAgent,
        language: navigator.language,
        viewport: {
          width: window.innerWidth,
          height: window.innerHeight,
        },
      },
    };

    console.log("[PrefillAI] API Context prepared:", context);
    return context;
  }

  /**
   * Validate LLM response format
   */
  validateLLMResponse(response) {
    console.log("[PrefillAI] Validating LLM response...");
    console.log("[PrefillAI] Response to validate:", response);

    // Expected format: { fieldData: { selector: value, ... } }
    if (!response || typeof response !== "object") {
      console.error("[PrefillAI] Invalid response: not an object");
      return { valid: false, error: "Response must be an object" };
    }

    if (!response.fieldData || typeof response.fieldData !== "object") {
      console.error("[PrefillAI] Invalid response: missing fieldData");
      return { valid: false, error: "Response must contain fieldData object" };
    }

    const fieldData = response.fieldData;
    const validatedData = {};
    const errors = [];

    // Validate each field against detected fields
    for (const [selector, value] of Object.entries(fieldData)) {
      const field = this.fields.find((f) => f.selector === selector || f.id === selector || f.name === selector);

      if (!field) {
        console.warn(`[PrefillAI] Field not found for selector: ${selector}`);
        errors.push(`Field not found: ${selector}`);
        continue;
      }

      // Validate value based on field type
      const validation = this.validateFieldValue(field, value);
      if (validation.valid) {
        validatedData[selector] = value;
        console.log(`[PrefillAI] ✓ Valid: ${selector} = ${value}`);
      } else {
        console.warn(`[PrefillAI] ✗ Invalid: ${selector} - ${validation.error}`);
        errors.push(`${selector}: ${validation.error}`);
      }
    }

    const isValid = errors.length === 0;
    console.log(`[PrefillAI] Validation ${isValid ? "PASSED" : "FAILED"}`);
    if (errors.length > 0) {
      console.log("[PrefillAI] Validation errors:", errors);
    }

    return {
      valid: isValid,
      validatedData: validatedData,
      errors: errors,
    };
  }

  /**
   * Validate individual field value
   */
  validateFieldValue(field, value) {
    // Type-specific validation
    switch (field.type) {
      case "email":
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(value)) {
          return { valid: false, error: "Invalid email format" };
        }
        break;

      case "number":
        if (isNaN(value)) {
          return { valid: false, error: "Value must be a number" };
        }
        const num = parseFloat(value);
        if (field.min !== null && num < parseFloat(field.min)) {
          return { valid: false, error: `Value must be >= ${field.min}` };
        }
        if (field.max !== null && num > parseFloat(field.max)) {
          return { valid: false, error: `Value must be <= ${field.max}` };
        }
        break;

      case "tel":
        // Basic phone validation
        if (value && !/^[0-9+\-\s()]+$/.test(value)) {
          return { valid: false, error: "Invalid phone format" };
        }
        break;

      case "url":
        try {
          new URL(value);
        } catch {
          return { valid: false, error: "Invalid URL format" };
        }
        break;

      case "date":
        if (value && isNaN(Date.parse(value))) {
          return { valid: false, error: "Invalid date format" };
        }
        break;

      case "select":
      case "select-one":
        if (field.options) {
          const validOption = field.options.some((opt) => opt.value === value);
          if (!validOption) {
            return { valid: false, error: "Value not in select options" };
          }
        }
        break;

      case "checkbox":
      case "radio":
        if (typeof value !== "boolean" && value !== "true" && value !== "false") {
          return { valid: false, error: "Value must be boolean" };
        }
        break;
    }

    // Length validation
    if (field.minLength && value.length < field.minLength) {
      return { valid: false, error: `Minimum length is ${field.minLength}` };
    }
    if (field.maxLength && value.length > field.maxLength) {
      return { valid: false, error: `Maximum length is ${field.maxLength}` };
    }

    // Pattern validation
    if (field.pattern) {
      const regex = new RegExp(field.pattern);
      if (!regex.test(value)) {
        return { valid: false, error: `Does not match required pattern: ${field.pattern}` };
      }
    }

    return { valid: true };
  }

  /**
   * Fill form with AI response
   */
  fillForm(responseData) {
    console.log("[PrefillAI] Starting form fill...");
    console.log("[PrefillAI] Data to fill:", responseData);

    const validation = this.validateLLMResponse(responseData);

    if (!validation.valid) {
      console.error("[PrefillAI] Cannot fill form - validation failed:", validation.errors);
      return { success: false, errors: validation.errors };
    }

    const filledFields = [];
    const errors = [];

    for (const [selector, value] of Object.entries(validation.validatedData)) {
      try {
        const element = document.querySelector(selector);

        if (!element) {
          console.warn(`[PrefillAI] Element not found: ${selector}`);
          errors.push(`Element not found: ${selector}`);
          continue;
        }

        console.log(`[PrefillAI] Filling ${selector} with:`, value);

        const filled = this.fillField(element, value);
        if (filled) {
          filledFields.push(selector);
          console.log(`[PrefillAI] ✓ Successfully filled: ${selector}`);
        } else {
          errors.push(`Failed to fill: ${selector}`);
          console.warn(`[PrefillAI] ✗ Failed to fill: ${selector}`);
        }
      } catch (error) {
        console.error(`[PrefillAI] Error filling ${selector}:`, error);
        errors.push(`Error filling ${selector}: ${error.message}`);
      }
    }

    const result = {
      success: errors.length === 0,
      filledCount: filledFields.length,
      filledFields: filledFields,
      errors: errors,
    };

    console.log("[PrefillAI] Form fill complete:", result);
    return result;
  }

  /**
   * Fill individual field
   */
  fillField(element, value) {
    const tagName = element.tagName.toLowerCase();
    const type = element.type || tagName;

    switch (type) {
      case "checkbox":
      case "radio":
        element.checked = value === true || value === "true";
        break;

      case "select":
      case "select-one":
      case "select-multiple":
        element.value = value;
        break;

      default:
        element.value = value;
        break;
    }

    // Trigger change event to notify any listeners
    element.dispatchEvent(new Event("input", { bubbles: true }));
    element.dispatchEvent(new Event("change", { bubbles: true }));

    return true;
  }
}

// Global instance
const formAnalyzer = new FormAnalyzer();

// Listen for messages from popup/background
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  console.log("[PrefillAI] Message received:", request);

  switch (request.action) {
    case "detectFields":
      const fields = formAnalyzer.detectFormFields();
      sendResponse({ success: true, fields: fields });
      break;

    case "prepareContext":
      const context = formAnalyzer.prepareContextForAPI(request.additionalContext || {});
      sendResponse({ success: true, context: context });
      break;

    case "fillForm":
      const result = formAnalyzer.fillForm(request.data);
      sendResponse(result);
      break;

    case "validateResponse":
      const validation = formAnalyzer.validateLLMResponse(request.response);
      sendResponse(validation);
      break;

    default:
      sendResponse({ success: false, error: "Unknown action" });
  }

  return true; // Keep message channel open for async response
});

// Auto-detect fields on page load
window.addEventListener("load", () => {
  console.log("[PrefillAI] Page loaded, auto-detecting fields...");
  formAnalyzer.detectFormFields();
});

console.log("[PrefillAI] Content script initialized");
