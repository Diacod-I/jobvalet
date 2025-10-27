// JobValet Scraper - Injected into job listing pages
// Extracts job data from LinkedIn, Indeed, and company career pages
// Privacy: All data stays local, no external transmission

(function() {
  const jobs = [];
  
  // LinkedIn scraper
  if (window.location.hostname.includes('linkedin.com')) {
    const jobCards = document.querySelectorAll('.job-search-card, .jobs-search__results-list li');
    
    jobCards.forEach(card => {
      try {
        const titleEl = card.querySelector('.job-search-card__title, .base-search-card__title');
        const companyEl = card.querySelector('.job-search-card__company-name, .base-search-card__subtitle');
        const locationEl = card.querySelector('.job-search-card__location, .job-search-card__metadata-item');
        const linkEl = card.querySelector('a');
        
        if (titleEl && companyEl) {
          jobs.push({
            title: titleEl.textContent.trim(),
            company: companyEl.textContent.trim(),
            location: locationEl ? locationEl.textContent.trim() : 'Not specified',
            snippet: '',
            url: linkEl ? linkEl.href : window.location.href,
            source: 'linkedin',
            scrapedAt: new Date().toISOString()
          });
        }
      } catch (err) {
        console.error('Error parsing job card:', err);
      }
    });
  }
  
  // Indeed scraper
  else if (window.location.hostname.includes('indeed.com')) {
    const jobCards = document.querySelectorAll('.job_seen_beacon, .jobsearch-SerpJobCard');
    
    jobCards.forEach(card => {
      try {
        const titleEl = card.querySelector('h2.jobTitle span');
        const companyEl = card.querySelector('.companyName');
        const locationEl = card.querySelector('.companyLocation');
        const snippetEl = card.querySelector('.job-snippet');
        const linkEl = card.querySelector('h2.jobTitle a');
        
        if (titleEl && companyEl) {
          jobs.push({
            title: titleEl.textContent.trim(),
            company: companyEl.textContent.trim(),
            location: locationEl ? locationEl.textContent.trim() : 'Not specified',
            snippet: snippetEl ? snippetEl.textContent.trim() : '',
            url: linkEl ? `https://www.indeed.com${linkEl.getAttribute('href')}` : window.location.href,
            source: 'indeed',
            scrapedAt: new Date().toISOString()
          });
        }
      } catch (err) {
        console.error('Error parsing job card:', err);
      }
    });
  }
  
  // Generic career page scraper (fallback)
  else {
    const possibleSelectors = [
      'article', '.job', '.position', '.opening', '[class*="job"]', '[class*="career"]'
    ];
    
    possibleSelectors.forEach(selector => {
      const elements = document.querySelectorAll(selector);
      
      elements.forEach(el => {
        try {
          const text = el.textContent;
          // Simple heuristic: must contain job-related keywords
          if (text.length > 50 && text.length < 1000 && 
              (text.toLowerCase().includes('engineer') || 
               text.toLowerCase().includes('developer') ||
               text.toLowerCase().includes('manager'))) {
            
            const linkEl = el.querySelector('a');
            
            jobs.push({
              title: text.substring(0, 100).trim(),
              company: window.location.hostname,
              location: 'See posting',
              snippet: text.substring(0, 200).trim(),
              url: linkEl ? linkEl.href : window.location.href,
              source: 'generic',
              scrapedAt: new Date().toISOString()
            });
          }
        } catch (err) {
          console.error('Error parsing element:', err);
        }
      });
    });
  }
  
  // Return scraped jobs (privacy: only returns to extension, never sent externally)
  return jobs;
})();