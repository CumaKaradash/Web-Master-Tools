// STEP 3: background.js - cleanup
// Manifest V3 already loads the content script automatically.
// Automatic injections were removed here to avoid conflicts.

chrome.runtime.onInstalled.addListener(() => {
    console.log('Web Master Tools installed');
});

// Message listener - only a bridge between the popup and the content script
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === 'fontFinderStatus' || request.action === 'darkModeStatus') {
        // Forward information to the popup or elsewhere if needed
        chrome.runtime.sendMessage(request);
    }
    return true;
});
