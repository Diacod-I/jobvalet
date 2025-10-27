# 🧪 JobValet Extension & Website Testing Guide

This document provides step-by-step instructions to test the JobValet Chrome Extension and static onboarding website. Follow these procedures to ensure all features work as intended and privacy is maintained.

---

## Table of Contents
- [Prerequisites](#prerequisites)
- [Website Testing](#website-testing)
- [Extension Installation](#extension-installation)
- [Extension Functional Testing](#extension-functional-testing)
- [AI Feature Testing](#ai-feature-testing)
- [Privacy & Data Storage](#privacy--data-storage)
- [Troubleshooting](#troubleshooting)

---

## Prerequisites
- Google Chrome 128+ (Canary/Dev recommended)
- Chrome AI flags enabled (see README)
- This repository cloned locally

---

## Website Testing
1. Open `website/index.html` in your browser (double-click or drag into Chrome).
2. Fill in job preferences (roles, companies, etc.).
3. Test quick bundles (e.g., FAANG, Finance, Startups).
4. Click **Generate Config File**.
5. Confirm that `jobvaletConfig.json` downloads and contains your selections.

---

## Extension Installation
1. Open Chrome and go to `chrome://extensions/`.
2. Enable **Developer mode** (top-right toggle).
3. Click **Load unpacked** and select the `extension/` folder.
4. Confirm the JobValet icon appears in the Chrome toolbar.

---

## Extension Functional Testing

### 1. Config Import
- Click the extension icon.
- Click **Load Config** and upload your `jobvaletConfig.json`.
- Confirm the config status updates (shows number of roles/companies).

### 2. Automated Scanning
- Click **Scan Jobs**.
- Wait for scan to complete (status bar will update).
- Confirm job listings appear in the popup (with title, company, location, etc.).

### 3. Manual Scraping
- Visit a supported job site (e.g., LinkedIn, Indeed) or a company career page.
- Click **Scrape This Page** in the extension popup.
- Confirm jobs from the current page are listed.

### 4. Application Generation
- For any job, click **Generate Application**.
- Wait for AI to generate text (status bar will update).
- Click **View Generated** to see the application text.
- Confirm you can copy the generated text.

---

## AI Feature Testing
- Ensure Chrome AI flags are enabled (see README).
- If AI APIs are unavailable, confirm the extension shows a clear error and fallback text.
- If available, verify:
  - Bullet points are generated for each job (Prompt API).
  - Cover paragraph is generated (Writer API).
  - Final text is grammar-checked (Proofreader API).

---

## Privacy & Data Storage
- Confirm that all data (config, jobs, generated text) is stored locally (use `chrome://extensions/` > Inspect views > Application > Storage > Local Storage).
- No network requests should be made to external servers (use Chrome DevTools > Network tab to verify).
- Data can be cleared by removing the extension or via extension UI (if implemented).

---

## Troubleshooting
- If jobs do not appear, check console logs in the popup (right-click > Inspect).
- If AI features do not work, double-check Chrome version and AI flags.
- For scraper issues, verify the site layout has not changed.
- For persistent issues, reload the extension or restart Chrome.

---

## Reporting Issues
If you find a bug or have suggestions, please open an issue on the repository or contact the maintainers.
