# Web Master Tools - All in One Chrome Extension

A suite of web development tools in a modern Chrome extension.

<img src="docs/screenshot.png" alt="Web Master Tools popup with its four tools" width="340">

## Features

### Font Finder
- Hover over elements to see their font information
- Font family, font size, line height and color
- Close with the ESC key

### Dark Mode
- Instantly switch the page to dark mode
- Keeps images and videos intact to avoid distortion
- Remembers the user's preference

### Technology Analysis
- Automatically detects the technologies used on the page
- CMS, JavaScript frameworks, CSS frameworks
- Analytics tools and e-commerce platforms

### Performance Analysis
- Detailed metrics using the modern Performance API
- Load Time, DOM Content Loaded, LCP, FCP, TTFB
- Color-coded performance status

## File Structure

```
chrome-extension-skeleton/
├── manifest.json          # Extension configuration
├── popup.html            # Popup interface
├── popup.css             # Popup styles
├── popup.js              # Popup logic
├── content.js            # In-page script
├── background.js         # Service worker
├── icons/                # Icons (16x16, 48x48, 128x128)
│   ├── icon16.png
│   ├── icon48.png
│   └── icon128.png
└── README.md             # This file
```

## Installation

1. **Open Chrome** and type `chrome://extensions` in the address bar
2. Turn on **Developer Mode**
3. Click **Load unpacked**
4. Select the project folder
5. The extension is now loaded in your browser!

## Usage

1. Click the puzzle icon in the top-right corner of the browser
2. Find the **"Web Master Tools"** extension and pin it
3. Click the icon on any website and use the tools

## Permissions

- `activeTab`: To work on the active tab
- `scripting`: To inject scripts
- `storage`: To save user preferences
- `<all_urls>`: To work on all websites

## Technical Details

- **Manifest V3** compatible
- **Modern JavaScript** (ES6+)
- Uses the **Performance API** and **PerformanceObserver**
- **Responsive** popup design
- **ESC key** support

## Upcoming Features

- [ ] SEO analysis
- [ ] Accessibility checks
- [ ] Responsive testing tools
- [ ] Color picker
- [ ] CSS grid inspector

## License

[MIT License](LICENSE) - use it however you like.

---

**Web Master Tools** - Every tool a developer needs, in a single extension! 🚀
