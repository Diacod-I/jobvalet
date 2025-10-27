// JobValet Service Worker
// Orchestrates job scanning across multiple sites
// Privacy: ALL processing happens locally, no external API calls

let scanInProgress = false;

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'startScan') {
    handleScan(request.config);
    sendResponse({ status: 'started' });
  } else if (request.action === 'scrapeCurrentPage') {
    scrapeActivePage(sendResponse);
    return true; // Keep channel open for async response
  }
});

async function handleScan(config) {
  if (scanInProgress) {
    console.log('Scan already in progress');
    return;
  }
  
  scanInProgress = true;
  const results = [];
  
  try {
    // Build search queries from config
    const queries = buildSearchQueries(config);
    
    // Scan each query (rate-limited)
    for (let i = 0; i < Math.min(queries.length, config.maxTargets); i++) {
      const query = queries[i];
      
      try {
        const jobData = await scanSite(query.url);
        if (jobData && jobData.length > 0) {
          results.push(...jobData);
        }
      } catch (err) {
        console.error(`Error scanning ${query.url}:`, err);
      }
      
      // Rate limiting: 2 second delay between scans
      await sleep(2000);
    }
    
    // Store results locally (privacy: no external storage)
    await chrome.storage.local.set({
      lastScanResults: results,
      lastScanTime: new Date().toISOString()
    });
    
    console.log(`Scan complete: ${results.length} jobs found`);
    
  } catch (err) {
    console.error('Scan error:', err);
  } finally {
    scanInProgress = false;
  }
}

function buildSearchQueries(config) {
  const queries = [];
  
  // Build LinkedIn queries
  config.roles.forEach(role => {
    const query = role.replace(/ /g, '%20');
    const location = config.location ? config.location.replace(/ /g, '%20') : '';
    queries.push({
      url: `https://www.linkedin.com/jobs/search?keywords=${query}&location=${location}`,
      source: 'linkedin'
    });
  });
  
  return queries;
}

async function scanSite(url) {
  return new Promise((resolve, reject) => {
    // Create hidden tab for scraping
    chrome.tabs.create({ url, active: false }, async (tab) => {
      const tabId = tab.id;
      
      // Wait for page load
      chrome.tabs.onUpdated.addListener(function listener(updatedTabId, info) {
        if (updatedTabId === tabId && info.status === 'complete') {
          chrome.tabs.onUpdated.removeListener(listener);
          
          // Inject scraper
          setTimeout(async () => {
            try {
              const results = await chrome.scripting.executeScript({
                target: { tabId },
                files: ['content/scraper-inject.js']
              });
              
              // Close tab after scraping
              chrome.tabs.remove(tabId);
              
              if (results && results[0] && results[0].result) {
                resolve(results[0].result);
              } else {
                resolve([]);
              }
            } catch (err) {
              chrome.tabs.remove(tabId);
              reject(err);
            }
          }, 3000); // Wait 3s for dynamic content
        }
      });
      
      // Timeout after 15s
      setTimeout(() => {
        chrome.tabs.remove(tabId);
        resolve([]);
      }, 15000);
    });
  });
}

async function scrapeActivePage(sendResponse) {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    
    const results = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      files: ['content/scraper-inject.js']
    });
    
    if (results && results[0] && results[0].result) {
      // Store in local storage
      const existing = await chrome.storage.local.get('lastScanResults');
      const allResults = [...(existing.lastScanResults || []), ...results[0].result];
      
      await chrome.storage.local.set({
        lastScanResults: allResults,
        lastScanTime: new Date().toISOString()
      });
      
      sendResponse({ success: true, count: results[0].result.length });
    } else {
      sendResponse({ success: false, error: 'No jobs found on this page' });
    }
  } catch (err) {
    sendResponse({ success: false, error: err.message });
  }
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}