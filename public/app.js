document.addEventListener('DOMContentLoaded', () => {
  // Elements
  const form = document.getElementById('extraction-form');
  const urlInput = document.getElementById('venue-url');
  const submitBtn = document.getElementById('submit-btn');
  const btnLoader = document.getElementById('btn-loader');
  
  const stateIdle = document.getElementById('state-idle');
  const stateLoading = document.getElementById('state-loading');
  const stateError = document.getElementById('state-error');
  const loadingStatus = document.getElementById('loading-status');
  
  const paneVisual = document.getElementById('pane-visual');
  const paneRaw = document.getElementById('pane-raw');
  const rawJsonDisplay = document.getElementById('raw-json-display');
  
  const tabVisual = document.getElementById('tab-visual');
  const tabRaw = document.getElementById('tab-raw');
  const copyBtn = document.getElementById('copy-json-btn');
  
  const exampleAlsaj = document.getElementById('example-alsaj');

  // Dynamic Venue Fields
  const vName = document.getElementById('venue-name');
  const vLoc = document.getElementById('venue-loc');
  const vContact = document.getElementById('venue-contact');
  const vService = document.getElementById('venue-service-type');
  const vVerification = document.getElementById('venue-verification');
  const vCap = document.getElementById('venue-cap');
  const vPrice = document.getElementById('venue-price');
  const vRating = document.getElementById('venue-rating');
  const vSpecs = document.getElementById('venue-specs');
  const vDates = document.getElementById('venue-dates');

  let currentExtractedData = null;
  let activeTab = 'visual';

  // Example Loader Steps for realistic dynamic UX
  const loadingSteps = [
    'Connecting to target web server...',
    'Fetching static DOM contents via Axios...',
    'Static content sparse. Booting Playwright headless browser fallback...',
    'Navigating dynamic SPA DOM tree...',
    'Extracting raw outerText from rendered page body...',
    'Transmitting scraped page layout to OpenAI API (gpt-4o-mini)...',
    'AI converting unstructured string into strict schema representation...',
    'Validating fields against strict Zod constraints...',
    'Connecting to MongoDB collection & inserting validated document...'
  ];

  let loadingStepInterval = null;

  // Toggle Loading Screen with Custom Text Steps
  const showLoading = () => {
    stateIdle.classList.add('hidden');
    stateError.classList.add('hidden');
    paneVisual.classList.add('hidden');
    paneRaw.classList.add('hidden');
    stateLoading.classList.remove('hidden');
    
    let currentStep = 0;
    loadingStatus.textContent = loadingSteps[0];
    
    loadingStepInterval = setInterval(() => {
      currentStep = (currentStep + 1) % loadingSteps.length;
      loadingStatus.textContent = loadingSteps[currentStep];
    }, 2800);
  };

  const stopLoading = () => {
    if (loadingStepInterval) {
      clearInterval(loadingStepInterval);
      loadingStepInterval = null;
    }
    stateLoading.classList.add('hidden');
  };

  // Populate Visual Fields
  const populateData = (payload) => {
    currentExtractedData = payload;

    vName.textContent = payload.businessName || 'NA';
    vLoc.textContent = payload.location ? `📍 ${payload.location}` : '📍 NA';
    vContact.textContent = payload.contact || 'NA';
    
    // Service Type
    vService.textContent = payload.serviceType === 'marriage_hall' ? 'Marriage Hall' : payload.serviceType || 'Venue';
    
    // Verification status
    vVerification.textContent = payload.verificationStatus || 'pending';
    vVerification.className = 'verification-pill';
    if (payload.verificationStatus === 'verified') {
      vVerification.classList.add('verified');
    }

    // Numbers & Prices
    vCap.textContent = payload.capacity ? `${payload.capacity.toLocaleString()} seats` : 'NA';
    vPrice.textContent = payload.startingPrice ? `$${payload.startingPrice.toLocaleString()}` : 'NA';
    vRating.textContent = payload.rating ? `⭐ ${payload.rating} / 5` : '⭐ NA';

    // Specialties badges
    vSpecs.innerHTML = '';
    if (Array.isArray(payload.specialties) && payload.specialties.length > 0) {
      payload.specialties.forEach(spec => {
        const span = document.createElement('span');
        span.className = 'spec-badge';
        span.textContent = spec;
        vSpecs.appendChild(span);
      });
    } else {
      vSpecs.innerHTML = '<span class="spec-badge">NA</span>';
    }

    // Blocked dates list
    vDates.innerHTML = '';
    if (Array.isArray(payload.blockedDates) && payload.blockedDates.length > 0) {
      payload.blockedDates.forEach(d => {
        const div = document.createElement('div');
        div.className = 'date-pill';
        const formattedDate = new Date(d).toLocaleDateString('en-US', {
          year: 'numeric', month: 'short', day: 'numeric'
        });
        div.textContent = formattedDate;
        vDates.appendChild(div);
      });
    } else {
      vDates.innerHTML = '<span class="no-dates">No blocked dates currently registered.</span>';
    }

    // Code Raw Display
    rawJsonDisplay.textContent = JSON.stringify(payload, null, 2);
  };

  // Submit Handler
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const url = urlInput.value.trim();
    if (!url) return;

    // Reset button states
    submitBtn.disabled = true;
    btnLoader.style.display = 'block';
    
    showLoading();

    try {
      const response = await fetch('/api/venues/extract', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ url })
      });

      const result = await response.json();
      stopLoading();

      if (response.ok && result.success) {
        populateData(result.data);
        
        // Show correct pane depending on active tab
        if (activeTab === 'visual') {
          paneVisual.classList.remove('hidden');
        } else {
          paneRaw.classList.remove('hidden');
        }
      } else {
        // Show error pane
        document.getElementById('error-title').textContent = result.error || 'Extraction Failed';
        document.getElementById('error-desc').textContent = result.details || result.message || 'An unexpected failure occurred while scraping and validating.';
        stateError.classList.remove('hidden');
      }
    } catch (err) {
      stopLoading();
      document.getElementById('error-title').textContent = 'Network Failure';
      document.getElementById('error-desc').textContent = 'Could not contact extraction backend: ' + err.message;
      stateError.classList.remove('hidden');
    } finally {
      submitBtn.disabled = false;
      btnLoader.style.display = 'none';
    }
  });

  // Example clicks trigger E2E scrape automatically
  exampleAlsaj.addEventListener('click', () => {
    urlInput.value = 'https://www.alsajconventioncenter.com/';
    form.dispatchEvent(new Event('submit'));
  });

  // Tab controllers
  const switchTab = (tabName) => {
    activeTab = tabName;
    
    tabVisual.classList.remove('active');
    tabRaw.classList.remove('active');
    
    paneVisual.classList.add('hidden');
    paneRaw.classList.add('hidden');

    if (tabName === 'visual') {
      tabVisual.classList.add('active');
      if (currentExtractedData) {
        paneVisual.classList.remove('hidden');
      } else {
        stateIdle.classList.remove('hidden');
      }
    } else {
      tabRaw.classList.add('active');
      if (currentExtractedData) {
        paneRaw.classList.remove('hidden');
      } else {
        stateIdle.classList.remove('hidden');
      }
    }
  };

  tabVisual.addEventListener('click', () => switchTab('visual'));
  tabRaw.addEventListener('click', () => switchTab('raw'));

  // Copy Clipboard Logic
  copyBtn.addEventListener('click', () => {
    if (!currentExtractedData) return;
    
    const text = JSON.stringify(currentExtractedData, null, 2);
    navigator.clipboard.writeText(text).then(() => {
      const originalText = copyBtn.textContent;
      copyBtn.textContent = 'Copied! ✓';
      copyBtn.style.background = 'rgba(16, 185, 129, 0.2)';
      copyBtn.style.borderColor = 'var(--secondary)';
      
      setTimeout(() => {
        copyBtn.textContent = originalText;
        copyBtn.style.background = 'rgba(255, 255, 255, 0.05)';
        copyBtn.style.borderColor = 'var(--border-color)';
      }, 2000);
    });
  });
});
