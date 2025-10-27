# 🚗 JobValet

**The one Chrome Extension you'll need for finding and filling out job applications on the fly.**

Built for the **2025 Google Chrome Built-In AI Challenge**.

---

## 🎯 Mission

JobValet helps you discover job openings across your chosen companies and roles, scrape those listings locally, and generate personalized application text using **Chrome's built-in on-device AI (Gemini Nano)**.

Everything runs **entirely on the client**—no servers, no external LLM APIs, no tracking.

---

## ✨ Features

### 🌐 Static Onboarding Website
- Configure job preferences (roles, seniority, companies)
- Select from quick bundles (FAANG, Finance, Startups)
- Generate downloadable `jobvaletConfig.json`
- **100% client-side, no backend**

### 🔌 Chrome Extension (Manifest V3)
- **Import Config**: Upload your preferences
- **Automated Scanning**: Search LinkedIn/Indeed across configured companies
- **Manual Scraping**: Extract jobs from any career page you visit
- **AI Generation**: Create personalized application text with Chrome Built-In AI
- **Privacy-First**: All data stored locally, all AI runs on-device

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    User Workflow                            │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│  1. Website (Static HTML/CSS/JS)                            │
│     • User inputs preferences                               │
│     • Generates jobvaletConfig.json                         │
│     • Downloads to local machine                            │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│  2. Chrome Extension - Config Import                        │
│     • Upload config file                                    │
│     • Store in chrome.storage.local                         │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│  3. Job Scanning (Service Worker)                           │
│     • Create hidden tabs for each target site               │
│     • Inject scraper-inject.js                              │
│     • Extract: title, company, location, snippet, URL       │
│     • Store results in chrome.storage.local                 │
│     • Rate-limited: 2s delay between scans                  │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│  4. AI Generation (On-Device)                               │
│     • chrome.ai.prompt() → Generate bullet points           │
│     • chrome.ai.writer() → Create cover paragraph           │
│     • chrome.ai.proofreader() → Grammar check               │
│     • Store in chrome.storage.local                         │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│  5. User Review & Copy                                      │
│     • View all scraped jobs in popup                        │
│     • See generated application text                        │
│     • Copy for use in real applications                     │
└─────────────────────────────────────────────────────────────┘
```

### Component Breakdown

#### Website (`/website`)
- Pure HTML/CSS/JavaScript
- No build process required
- Runs by opening `index.html` in browser

#### Extension (`/extension`)
- Manifest V3 compliant
- Service Worker: Orchestrates background scanning
- Content Scripts: Scrape DOM from job listing pages
- Popup UI: User interface for interaction
- AI Utils: Interface with Chrome Built-In AI APIs

---

## 🚀 Setup & Installation

### Prerequisites
- Chrome 128+ (Canary/Dev recommended for latest AI features)
- Enable Chrome AI flags (see below)

### Chrome AI Setup
1. Navigate to `chrome://flags`
2. Search for "Gemini Nano" or "AI"
3. Enable relevant AI feature flags
4. Restart Chrome

### Install Extension
1. Clone this repository
2. Open Chrome → `chrome://extensions/`
3. Enable "Developer mode" (top-right toggle)
4. Click "Load unpacked"
5. Select the `extension/` folder
6. JobValet icon appears in toolbar

### Generate Config
1. Open `website/index.html` in browser
2. Fill in your job search preferences
3. Click "Generate Config File"
4. Save `jobvaletConfig.json` to your computer

### Use JobValet
1. Click extension icon
2. Load your config file
3. Click "Scan Jobs" or "Scrape This Page"
4. Generate application text with AI
5. Copy and use!

---

## 🔒 Privacy Design

**Core Principle:** Your data never leaves your device.

### What Stays Local
- ✅ Job search configuration
- ✅ Scraped job listings
- ✅ AI-generated application text
- ✅ All processing and storage

### No External Calls
- ❌ No backend servers
- ❌ No external APIs
- ❌ No cloud LLMs
- ❌ No analytics or tracking
- ❌ No third-party services

### Data Storage
- Uses `chrome.storage.local` exclusively
- Data syncs across your Chrome instances (if signed in)
- You control all data (can clear via extension)

### AI Processing
- Chrome Built-In AI (Gemini Nano) runs on-device
- No prompts sent to Google servers
- All inference happens locally

---

## 🧠 Chrome Built-In AI Usage

JobValet showcases three Chrome AI APIs:

1. **Prompt API (`chrome.ai.prompt`)**
   ```javascript
   const prompt = `Given this job description, write 3 bullet points showing fit...`;
   const response = await chrome.ai.prompt(prompt, { maxTokens: 300 });
   ```
   *Use Case: Generate personalized application bullet points*

2. **Writer API (`chrome.ai.writer`)**
   ```javascript
   const response = await chrome.ai.writer(prompt, { 
     tone: 'professional', 
     length: 'short' 
   });
   ```
   *Use Case: Create cohesive cover paragraph from bullets*

3. **Proofreader API (`chrome.ai.proofreader`)**
   ```javascript
   const proofed = await chrome.ai.proofreader(generatedText);
   ```
   *Use Case: Grammar and spelling check on final output*

### Fallback Handling
If AI APIs unavailable, extension displays:
- Clear error message
- Template-based fallback text
- Instructions for enabling AI features

---

## 📊 Supported Job Sites

### Fully Supported
- ✅ LinkedIn (`linkedin.com/jobs`)
- ✅ Indeed (`indeed.com`)

### Generic Scraper
- ⚠️ Company career pages (heuristic-based)
- Best-effort extraction for unknown sites

### Coming Soon
- Glassdoor
- AngelList
- Company-specific career pages

---

## ⚠️ Known Limitations

- **Rate Limiting:** 2-second delay between scans (respectful scraping)
- **Anti-Bot Measures:** Some sites may block automated access
- **AI Availability:** Requires Chrome 128+ with flags enabled
- **Scraper Accuracy:** Job sites change layouts; scraper may need updates
- **Network Required:** Scanning requires internet (but no external APIs called)

---

## 🧪 Testing

See `TESTING.md` for comprehensive testing procedures.