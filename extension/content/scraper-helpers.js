// JobValet Scrape Helpers
// Utility functions for content scripts
// Privacy: All functions operate locally only

window.jobvaletHelpers = {
  // Extract clean text from element
  extractText(element) {
    if (!element) return '';
    return element.textContent.trim().replace(/\s+/g, ' ');
  },
  
  // Find job title patterns
  isJobTitle(text) {
    const keywords = [
      'engineer', 'developer', 'designer', 'manager', 'analyst',
      'scientist', 'architect', 'lead', 'senior', 'junior', 'intern'
    ];
    const lower = text.toLowerCase();
    return keywords.some(kw => lower.includes(kw));
  },
  
  // Clean company names
  cleanCompanyName(name) {
    return name
      .replace(/\s*\|\s*/g, '')
      .replace(/\s*-\s*/g, '')
      .trim();
  }
};