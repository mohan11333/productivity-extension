let startTime = Date.now();
let currentTabUrl = "";

// When you switch tabs
chrome.tabs.onActivated.addListener(async (activeInfo) => {
    await savePreviousTabData();
    const tab = await chrome.tabs.get(activeInfo.tabId);
    if (tab.url) {
        currentTabUrl = new URL(tab.url).hostname;
        startTime = Date.now();
    }
});

// When the URL changes in the same tab
chrome.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
    if (changeInfo.url) {
        await savePreviousTabData();
        currentTabUrl = new URL(changeInfo.url).hostname;
        startTime = Date.now();
    }
});

async function savePreviousTabData() {
    if (!currentTabUrl || currentTabUrl.includes("newtab") || currentTabUrl.includes("extensions")) return;

    const duration = Math.round((Date.now() - startTime) / 1000);
    if (duration < 1) return; // Don't log if less than 1 second

    console.log(`Sending data: ${currentTabUrl} for ${duration}s`);

    try {
        await fetch('http://localhost:5000/api/log', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ url: currentTabUrl, timeSpent: duration })
        });
    } catch (err) {
        console.error("Backend is unreachable. Is server.js running?");
    }
}