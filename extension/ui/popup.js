// JobValet Popup Controller
// Privacy: All operations are local, no external data transmission

import { generateApplicationText, checkAIAvailability } from '../utils/ai.js';

let currentConfig = null;
let currentJobs = [];

// Initialize popup
document.addEventListener('DOMContentLoaded', async () => {
  await loadConfig();
  await loadResults();
  setupEventListeners();
  await checkAI();
});

async function checkAI() {
  const available = await checkAIAvailability();
  if (!available) {
    showStatus('⚠️ Chrome Built-In AI not available. Some features may not work.', 'warning');
  }
}

function setupEventListeners() {
  document.getElementById('loadConfigBtn').addEventListener('click', () => {
    document.getElementById('configUpload').click();
  });
  
  document.getElementById('configUpload').addEventListener('change', handleConfigUpload);
  document.getElementById('startScanBtn').addEventListener('click', startScan);
  document.getElementById('scrapePageBtn').addEventListener('click', scrapePage);
}

async function handleConfigUpload(event) {
  const file = event.target.files[0];
  if (!file) return;
  
  try {
    const text = await file.text();
    const config = JSON.parse(text);
    
    // Validate config
    if (!config.roles || !config.companies) {
      throw new Error('Invalid config format');
    }
    
    // Store locally (privacy: chrome.storage.local only)
    await chrome.storage.local.set({ jobvaletConfig: config });
    await loadConfig();
    showStatus('✅ Config loaded successfully', 'success');
  } catch (err) {
    showStatus('❌ Error loading config: ' + err.message, 'error');
  }
}

async function loadConfig() {
  const data = await chrome.storage.local.get('jobvaletConfig');
  if (data.jobvaletConfig) {
    currentConfig = data.jobvaletConfig;
    document.getElementById('configStatus').textContent = 
      `✓ ${currentConfig.roles.length} roles, ${currentConfig.companies.length} companies`;
    document.getElementById('actionsSection').classList.remove('hidden');
  }
}

async function startScan() {
  if (!currentConfig) {
    showStatus('Please load a config first', 'error');
    return;
  }
  
  showStatus('🔄 Scanning jobs... This may take a few minutes.', 'info');
  document.getElementById('startScanBtn').disabled = true;
  
  // Send message to service worker to start scan
  chrome.runtime.sendMessage({
    action: 'startScan',
    config: currentConfig
  }, (response) => {
    if (response && response.status === 'started') {
      // Poll for results
      pollForResults();
    }
  });
}

async function scrapePage() {
  showStatus('🔄 Scraping current page...', 'info');
  
  chrome.runtime.sendMessage({ action: 'scrapeCurrentPage' }, (response) => {
    if (response.success) {
      showStatus(`✅ Found ${response.count} jobs on this page`, 'success');
      loadResults();
    } else {
      showStatus('❌ ' + response.error, 'error');
    }
  });
}

async function pollForResults() {
  const interval = setInterval(async () => {
    const data = await chrome.storage.local.get('lastScanResults');
    if (data.lastScanResults && data.lastScanResults.length > 0) {
      clearInterval(interval);
      document.getElementById('startScanBtn').disabled = false;
      showStatus('✅ Scan complete!', 'success');
      await loadResults();
    }
  }, 2000);
  
  // Stop polling after 5 minutes
  setTimeout(() => {
    clearInterval(interval);
    document.getElementById('startScanBtn').disabled = false;
  }, 300000);
}

async function loadResults() {
  const data = await chrome.storage.local.get(['lastScanResults', 'savedApplications']);
  currentJobs = data.lastScanResults || [];
  const savedApps = data.savedApplications || {};
  
  if (currentJobs.length === 0) return;
  
  document.getElementById('resultsSection').classList.remove('hidden');
  document.getElementById('jobCount').textContent = currentJobs.length;
  
  const jobsList = document.getElementById('jobsList');
  jobsList.innerHTML = '';
  
  currentJobs.forEach((job, index) => {
    const jobCard = createJobCard(job, index, savedApps[job.url]);
    jobsList.appendChild(jobCard);
  });
}

function createJobCard(job, index, savedApp) {
  const card = document.createElement('div');
  card.className = 'job-card';

  card.innerHTML = `
    <div class="job-header">
      <h3 class="job-title">${escapeHtml(job.title)}</h3>
      <span class="job-company">${escapeHtml(job.company)}</span>
    </div>
    <div class="job-meta">
      <span>📍 ${escapeHtml(job.location)}</span>
      <span>🔗 ${job.source}</span>
    </div>
    ${job.snippet ? `<p class="job-snippet">${escapeHtml(job.snippet)}</p>` : ''}
    <div class="job-actions">
      ${savedApp ? 
        `<button class="btn-small btn-view" data-index="${index}">View Generated</button>` :
        `<button class="btn-small btn-generate" data-index="${index}">Generate Application</button>`
      }
      <a href="${job.url}" target="_blank" class="btn-small btn-link">Open Job</a>
    </div>
    ${savedApp ? `<div class="generated-content" style="display:none;">
<h4>Generated Application Text:</h4>
<pre>${escapeHtml(savedApp)}</pre>
</div>` : ''}
  `;

  // Add event listeners
  const generateBtn = card.querySelector('.btn-generate');
  const viewBtn = card.querySelector('.btn-view');
  if (generateBtn) {
    generateBtn.addEventListener('click', () => generateForJob(job, index));
  }
  if (viewBtn) {
    viewBtn.addEventListener('click', () => {
      const content = card.querySelector('.generated-content');
      if (content) {
        content.style.display = content.style.display === 'none' ? 'block' : 'none';
      }
    });
  }
  return card;
}

async function generateForJob(job, index) {
  showStatus('🤖 Generating application text with Chrome AI...', 'info');
  try {
    const result = await generateApplicationText(job, currentConfig);
    if (result.error) {
      showStatus('❌ ' + result.error, 'error');
      return;
    }
    // Save to local storage (privacy: local only)
    const data = await chrome.storage.local.get('savedApplications');
    const savedApps = data.savedApplications || {};
    savedApps[job.url] = result.text;
    await chrome.storage.local.set({ savedApplications: savedApps });
    showStatus('✅ Application text generated!', 'success');
    await loadResults();
  } catch (err) {
    showStatus('❌ Error: ' + err.message, 'error');
  }
}

function showStatus(message, type) {
  const statusBar = document.getElementById('statusBar');
  statusBar.textContent = message;
  statusBar.className = `status-bar ${type}`;
  statusBar.classList.remove('hidden');
  if (type === 'success' || type === 'error') {
    setTimeout(() => {
      statusBar.classList.add('hidden');
    }, 5000);
  }
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}
// Export for use in other modules
export { currentConfig, currentJobs };