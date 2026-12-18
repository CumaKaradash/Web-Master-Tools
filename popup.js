// STEP 2: popup.js - safety and connection checks
let fontFinderActive = false;
let darkModeActive = false;

// DOM elements
const fontFinderBtn = document.getElementById('fontFinderBtn');
const fontFinderStatus = document.getElementById('fontFinderStatus');
const darkModeBtn = document.getElementById('darkModeBtn');
const techAnalysisBtn = document.getElementById('techAnalysisBtn');
const performanceBtn = document.getElementById('performanceBtn');

// Restricted URL check
async function checkRestrictedUrl(tab) {
    if (!tab || !tab.url) return true;
    const restrictedProtocols = ['chrome:', 'edge:', 'about:', 'chrome-extension:', 'view-source:'];
    const isRestricted = restrictedProtocols.some(protocol => tab.url.startsWith(protocol));
    
    if (isRestricted) {
        alert('The extension does not work on this page. Please try a regular web page.');
        return true;
    }
    return false;
}

// Safe message sending
async function safeSendMessage(tabId, message) {
    try {
        return await chrome.tabs.sendMessage(tabId, message);
    } catch (error) {
        console.log('Connection error, re-injecting the script...');
        // Re-inject if the connection dropped or the script is missing
        await chrome.scripting.executeScript({
            target: { tabId: tabId },
            files: ['content.js']
        });
        // Retry after injecting
        return await chrome.tabs.sendMessage(tabId, message);
    }
}

// Font finder button
fontFinderBtn.addEventListener('click', async () => {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (await checkRestrictedUrl(tab)) return;

    try {
        const response = await safeSendMessage(tab.id, { action: 'toggleFontFinder' });
        if (response) {
            fontFinderActive = response.active;
            updateFontFinderButton();
        }
    } catch (error) {
        console.error('Action failed:', error);
    }
});

// Dark mode button
darkModeBtn.addEventListener('click', async () => {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (await checkRestrictedUrl(tab)) return;

    try {
        const response = await safeSendMessage(tab.id, { action: 'toggleDarkMode' });
        if (response) {
            darkModeActive = response.active;
            updateDarkModeButton();
        }
    } catch (error) {
        console.error('Action failed:', error);
    }
});

// Technology analysis button
techAnalysisBtn.addEventListener('click', async () => {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (await checkRestrictedUrl(tab)) return;

    try {
        const response = await safeSendMessage(tab.id, { action: 'runTechAnalysis' });
        if (response) {
            techAnalysisBtn.classList.add('active');
            setTimeout(() => techAnalysisBtn.classList.remove('active'), 2000);
        }
    } catch (error) {
        console.error('Action failed:', error);
    }
});

// Performance button
performanceBtn.addEventListener('click', async () => {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (await checkRestrictedUrl(tab)) return;

    try {
        const response = await safeSendMessage(tab.id, { action: 'runPerformanceAnalysis' });
        if (response) {
            performanceBtn.classList.add('active');
            setTimeout(() => performanceBtn.classList.remove('active'), 2000);
        }
    } catch (error) {
        console.error('Action failed:', error);
    }
});

function updateFontFinderButton() {
    if (fontFinderActive) {
        fontFinderBtn.classList.add('active');
        fontFinderStatus.textContent = 'ACTIVE';
    } else {
        fontFinderBtn.classList.remove('active');
        fontFinderStatus.textContent = '';
    }
}

function updateDarkModeButton() {
    if (darkModeActive) {
        darkModeBtn.classList.add('active');
        darkModeBtn.querySelector('.btn-text').textContent = 'Light Mode';
    } else {
        darkModeBtn.classList.remove('active');
        darkModeBtn.querySelector('.btn-text').textContent = 'Dark Mode';
    }
}

// Check the state on startup
(async () => {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (tab && !await checkRestrictedUrl(tab)) {
        try {
            const fontStatus = await chrome.tabs.sendMessage(tab.id, { action: 'getFontFinderStatus' });
            if (fontStatus) {
                fontFinderActive = fontStatus.active;
                updateFontFinderButton();
            }
            const darkStatus = await chrome.tabs.sendMessage(tab.id, { action: 'getDarkModeStatus' });
            if (darkStatus) {
                darkModeActive = darkStatus.active;
                updateDarkModeButton();
            }
        } catch (e) { /* May not be loaded yet */ }
    }
})();
