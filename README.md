# PrefillAI - AI-Powered Form Filler Chrome Extension

An intelligent Chrome extension that automatically detects form fields on web pages and prepares them for AI-powered auto-filling.

## 🚀 Features

- **Automatic Field Detection**: Detects all input fields, textareas, and select elements on any webpage
- **Smart Field Analysis**: Extracts detailed metadata including selectors, labels, validation rules, and more
- **Context Preparation**: Prepares comprehensive context for API calls to LLM models
- **Response Validation**: Validates LLM responses against required form field formats
- **Auto-Fill Capability**: Fills forms automatically with validated AI responses
- **Comprehensive Logging**: Detailed console logs to verify form parsing and filling

## 📁 Project Structure

```
prefillai/
├── manifest.json          # Chrome extension configuration
├── content.js            # Main content script (runs on web pages)
├── background.js         # Background service worker (API calls)
├── popup.html            # Extension popup UI
├── popup.js              # Popup functionality
├── styles.css            # Popup styles
├── icons/                # Extension icons (to be added)
│   ├── icon16.png
│   ├── icon48.png
│   └── icon128.png
└── README.md             # This file
```

## 🛠️ Installation

### Development Mode

1. Clone or download this repository
2. Open Chrome and navigate to `chrome://extensions/`
3. Enable "Developer mode" (toggle in top-right corner)
4. Click "Load unpacked"
5. Select the `prefillai` folder
6. The extension should now appear in your extensions list

### Creating Icons

You need to create icon files before the extension will fully work:

```bash
# Create icons directory
mkdir icons

# Add three PNG files:
# - icons/icon16.png (16x16 pixels)
# - icons/icon48.png (48x48 pixels)
# - icons/icon128.png (128x128 pixels)
```

You can use any image editor or online tool to create these icons.

## 📖 Usage

### 1. Detect Form Fields

1. Navigate to any webpage with a form
2. Click the PrefillAI extension icon
3. Click "🔍 Detect Fields" button
4. Check the console (F12) to see detailed field information

**Console Output Example:**

```
[PrefillAI] Found 5 input fields
[PrefillAI] Input 1: { selector: "#email", type: "email", label: "Email Address", ... }
[PrefillAI] Total fields detected: 8
```

### 2. Prepare Context for API

1. (Optional) Add additional context in the textarea
2. Click "📋 Prepare Context" button
3. Context is copied to clipboard and logged to console

**Context Format:**

```json
{
  "url": "https://example.com/form",
  "title": "Registration Form",
  "timestamp": "2026-03-26T10:30:00.000Z",
  "fields": [
    {
      "selector": "#email",
      "type": "email",
      "label": "Email Address",
      "required": true,
      ...
    }
  ],
  "additionalContext": {
    "userNotes": "Fill with professional information"
  }
}
```

### 3. Test Form Filling

1. Click "🧪 Test with Sample Response" to expand test section
2. Enter a test JSON response in the format:

```json
{
  "fieldData": {
    "#email": "test@example.com",
    "#name": "John Doe",
    "#phone": "+1234567890"
  }
}
```

3. Click "Test Fill" button
4. Watch the form fill automatically and check console for validation logs

### 4. Configure API (For Future Use)

1. Click "⚙️ Settings"
2. Enter your API endpoint URL
3. Enter your API key
4. Click "Save Settings"

## 🔍 Field Detection

The extension detects and analyzes:

- **Input Types**: text, email, tel, number, date, url, checkbox, radio, etc.
- **Textareas**: Multi-line text inputs
- **Select Elements**: Dropdowns with all options
- **Metadata Captured**:
  - Unique CSS selector
  - Field type and tag name
  - Name, ID, and classes
  - Label text (from `<label>`, placeholder, aria-label)
  - Validation rules (required, pattern, min/max length, min/max value)
  - Current value
  - Select options (for dropdowns)

## ✅ Response Validation

The extension validates LLM responses for:

- **Format Validation**: Ensures response has correct structure
- **Field Matching**: Verifies selectors match detected fields
- **Type Validation**:
  - Email format for email fields
  - Number ranges for number fields
  - URL format for URL fields
  - Valid options for select fields
  - Boolean values for checkboxes/radios
- **Constraint Validation**:
  - Min/max length
  - Pattern matching (regex)
  - Required fields

## 📊 Console Logging

All operations are logged with prefixes:

- `[PrefillAI]` - Content script logs
- `[PrefillAI Popup]` - Popup script logs
- `[PrefillAI Background]` - Background worker logs

**Log Types:**

- Field detection: Lists all detected fields with metadata
- Context preparation: Shows complete context object
- Validation: Shows validation successes/failures
- Form filling: Shows which fields were filled successfully

## 🔧 API Integration (To Be Implemented)

The extension is ready to integrate with any LLM API. To implement:

1. Update `background.js` `handleAPICall()` function
2. Configure your API endpoint and authentication
3. Ensure API returns responses in the format:

```json
{
  "fieldData": {
    "selector": "value",
    ...
  }
}
```

### Recommended API Flow

1. Extension detects form fields
2. Prepares context with field metadata
3. Sends context to LLM API
4. LLM analyzes fields and context
5. Returns field values in correct format
6. Extension validates and fills form

## 🎯 Example Use Cases

- **Job Applications**: Auto-fill with resume information
- **Registration Forms**: Complete sign-up forms
- **Contact Forms**: Fill inquiry forms
- **Survey Forms**: Answer questionnaires
- **E-commerce**: Checkout form completion

## 🐛 Debugging

1. Open Chrome DevTools (F12)
2. Check Console tab for logs
3. Look for `[PrefillAI]` prefixed messages
4. Use the popup's built-in log viewer

## 🔐 Security & Privacy

- Extension only activates when you click it
- No automatic data transmission
- API calls only when explicitly triggered
- API credentials stored securely in Chrome sync storage
- All processing happens client-side until API call

## 📝 Future Enhancements

- [ ] Implement actual LLM API integration
- [ ] Add support for multi-page forms
- [ ] Add form context learning
- [ ] Add custom field mapping
- [ ] Add form templates/profiles
- [ ] Add keyboard shortcuts
- [ ] Add form preview before filling
- [ ] Add undo/clear functionality

## 🤝 Contributing

Feel free to submit issues and enhancement requests!

## 📄 License

MIT License - Feel free to use and modify as needed.

## 🙏 Credits

Built with ❤️ for making form filling intelligent and effortless.
