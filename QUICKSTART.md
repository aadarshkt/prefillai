# Quick Start Guide - PrefillAI

## Installation

1. Open Chrome browser
2. Navigate to `chrome://extensions/`
3. Enable "Developer mode" (toggle in top-right)
4. Click "Load unpacked"
5. Select the `prefillai` folder
6. Extension should now appear in your toolbar

## Testing the Extension

### Step 1: Open Test Page

1. Open the included `test-form.html` file in Chrome
2. Or navigate to any website with a form (e.g., contact forms, registration pages)

### Step 2: Detect Form Fields

1. Click the PrefillAI extension icon in your toolbar
2. Click the "🔍 Detect Fields" button
3. Open browser console (F12) to see detailed logs
4. The popup will show the number of detected fields

**Console Output Example:**

```
[PrefillAI] Found 15 input fields
[PrefillAI] Input 1: { selector: "#firstName", type: "text", label: "First Name", required: true }
[PrefillAI] Total fields detected: 20
```

### Step 3: Prepare Context for AI

1. (Optional) Add additional context in the textarea
2. Click "📋 Prepare Context" button
3. Context is automatically copied to clipboard
4. Check console to see the full context object

**Context Structure:**

```json
{
  "url": "file:///path/to/test-form.html",
  "title": "Form Test Page - PrefillAI",
  "fields": [
    {
      "selector": "#firstName",
      "type": "text",
      "name": "firstName",
      "label": "First Name",
      "required": true,
      "placeholder": "John"
    }
    // ... more fields
  ],
  "additionalContext": {
    "userNotes": "Your custom context here"
  }
}
```

### Step 4: Test Auto-Fill

1. Click "🧪 Test with Sample Response" to expand
2. Paste the following sample JSON:

```json
{
  "fieldData": {
    "#firstName": "John",
    "#lastName": "Doe",
    "#email": "john.doe@example.com",
    "#phone": "+1 (555) 123-4567",
    "#address": "123 Main Street",
    "#city": "New York",
    "#state": "NY",
    "#zipcode": "10001",
    "#company": "Acme Corporation",
    "#position": "Software Engineer",
    "#experience": "5",
    "#website": "https://johndoe.com",
    "#linkedinProfile": "https://linkedin.com/in/johndoe",
    "#bio": "Experienced software engineer with a passion for AI and automation.",
    "#newsletter": true,
    "#fulltime": true
  }
}
```

3. Click "Test Fill" button
4. Watch the form fill automatically!
5. Check console for detailed validation and fill logs

## Understanding Console Logs

### Field Detection Logs

```
[PrefillAI] Starting form field detection...
[PrefillAI] Found 15 input fields
[PrefillAI] Found 2 textarea fields
[PrefillAI] Found 4 select fields
[PrefillAI] Total fields detected: 21
```

### Context Preparation Logs

```
[PrefillAI] Preparing context for API...
[PrefillAI] API Context prepared: { url: "...", fields: [...] }
```

### Validation Logs

```
[PrefillAI] Validating LLM response...
[PrefillAI] ✓ Valid: #email = john.doe@example.com
[PrefillAI] ✗ Invalid: #phone - Invalid phone format
[PrefillAI] Validation PASSED
```

### Form Fill Logs

```
[PrefillAI] Starting form fill...
[PrefillAI] Filling #firstName with: John
[PrefillAI] ✓ Successfully filled: #firstName
[PrefillAI] Form fill complete: { success: true, filledCount: 15 }
```

## Building Sample Responses

To create your own test responses, use this template:

```json
{
  "fieldData": {
    "SELECTOR": "VALUE",
    "#elementId": "text value",
    ".className": "text value",
    "input[name='fieldName']": "text value"
  }
}
```

### Field Type Examples

**Text/Email/URL:**

```json
{
  "fieldData": {
    "#firstName": "John",
    "#email": "john@example.com",
    "#website": "https://example.com"
  }
}
```

**Number:**

```json
{
  "fieldData": {
    "#age": "25",
    "#experience": "5"
  }
}
```

**Select (Dropdown):**

```json
{
  "fieldData": {
    "#state": "NY",
    "#country": "US"
  }
}
```

**Checkbox/Radio:**

```json
{
  "fieldData": {
    "#newsletter": true,
    "#fulltime": true,
    "#skill1": false
  }
}
```

**Textarea:**

```json
{
  "fieldData": {
    "#bio": "Multi-line text\ncan be included\nlike this."
  }
}
```

## Troubleshooting

### Extension Not Loading

- Make sure all icon files exist in `icons/` folder
- Run `python3 create_icons.py` if icons are missing
- Check for errors in `chrome://extensions/`

### Fields Not Detected

- Check browser console for errors
- Make sure you're on a page with form fields
- Refresh the page and try again
- Some dynamic forms may need special handling

### Form Not Filling

- Verify JSON format is correct
- Check that selectors match detected fields
- Look at validation errors in console
- Ensure field values match expected types

### Console Not Showing Logs

- Press F12 to open DevTools
- Make sure "Console" tab is selected
- Clear console and try again
- Check that extension is enabled

## Next Steps

### Implementing Real API Integration

1. Open `background.js`
2. Find the `handleAPICall()` function (around line 50)
3. Uncomment and modify the API call code:

```javascript
async function handleAPICall(context) {
  const response = await fetch(apiEndpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      context: context,
      systemPrompt:
        "You are a form-filling assistant. Analyze the form fields and provide appropriate values in the specified format.",
    }),
  });

  const data = await response.json();
  return data;
}
```

4. Configure API settings in extension popup (⚙️ Settings)
5. Test with real API endpoint

### Expected API Response Format

Your API should return responses in this format:

```json
{
  "fieldData": {
    "selector1": "value1",
    "selector2": "value2"
  }
}
```

### Recommended System Prompt

```
You are a form-filling assistant. You will receive:
1. A list of form fields with metadata (labels, types, validation rules)
2. User context

Your task:
1. Analyze the form fields
2. Generate appropriate values for each field
3. Return a JSON object with field selectors as keys and values

Return format:
{
  "fieldData": {
    "selector": "value"
  }
}

Rules:
- Respect field types and validation rules
- Use realistic data
- For selects, use valid option values
- For required fields, always provide values
- For checkboxes/radios, use boolean values
```

## Features Checklist

✅ Field detection (all input types)  
✅ Selector generation  
✅ Label extraction  
✅ Validation rule detection  
✅ Context preparation  
✅ Response validation  
✅ Auto-fill functionality  
✅ Console logging  
⬜ API integration (ready to implement)  
⬜ Custom templates  
⬜ Multi-page form support

## Support

For issues or questions:

1. Check the console logs
2. Review this guide
3. Check the main README.md
4. Examine the source code comments

Happy form filling! 🎉
