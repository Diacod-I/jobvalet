// JobValet Config Generator
// Privacy-first: All processing happens client-side, no data sent to servers

const COMPANY_BUNDLES = {
    FAANG: ['google.com', 'apple.com', 'meta.com', 'amazon.com', 'netflix.com'],
    Finance: ['goldmansachs.com', 'jpmorgan.com', 'citadel.com', 'janestreet.com'],
    Startups: ['openai.com', 'anthropic.com', 'scale.com', 'databricks.com']
};

document.getElementById('configForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    // Collect form data
    const roles = document.getElementById('roles').value
        .split(',')
        .map(r => r.trim().toLowerCase())
        .filter(r => r);
    
    const seniority = document.getElementById('seniority').value;
    const location = document.getElementById('location').value;
    const maxTargets = parseInt(document.getElementById('maxTargets').value);
    
    // Collect selected bundles
    const selectedBundles = Array.from(document.querySelectorAll('input[name="bundle"]:checked'))
        .map(cb => cb.value);
    
    // Build company list
    let companies = [];
    selectedBundles.forEach(bundle => {
        companies = companies.concat(COMPANY_BUNDLES[bundle]);
    });
    
    // Add custom companies
    const customCompanies = document.getElementById('customCompanies').value
        .split(',')
        .map(c => c.trim())
        .filter(c => c);
    companies = companies.concat(customCompanies);
    
    // Remove duplicates
    companies = [...new Set(companies)];
    
    // Build config object
    const config = {
        roles: roles,
        seniority: seniority,
        location: location,
        bundles: selectedBundles,
        companies: companies,
        maxTargets: maxTargets,
        templates: {
            linkedin: 'https://www.linkedin.com/jobs/search?keywords={query}&location={location}',
            indeed: 'https://www.indeed.com/jobs?q={query}&l={location}',
            companyCareer: 'https://{company}/careers'
        },
        createdAt: new Date().toISOString()
    };
    
    // Download as JSON
    downloadConfig(config);
});

function downloadConfig(config) {
    const dataStr = JSON.stringify(config, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = 'jobvaletConfig.json';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    // Show success message
    alert('✅ Config file downloaded! Now install the JobValet extension and import this file.');
}