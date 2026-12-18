// STEP 1: content.js - guard clause and global variable safety
if (window.HAS_RUN) {
    console.log('Content script already running, skipped reloading.');
} else {
    window.HAS_RUN = true;

    // Declare globals with var to avoid conflicts
    var isFontFinderActive = false;
    var currentTooltip = null;
    var currentElement = null;
    var isDarkModeActive = false;
    var darkModeStyle = null;
    var techAnalysisResults = [];
    var performanceData = {};
    var lcpObserver = null;

    // Create the tooltip
    function createTooltip() {
        if (currentTooltip) {
            currentTooltip.remove();
        }
        
        currentTooltip = document.createElement('div');
        currentTooltip.id = 'font-finder-tooltip';
        currentTooltip.style.cssText = `
            position: fixed;
            background: #1f2937;
            color: white;
            padding: 8px 12px;
            border-radius: 6px;
            font-size: 12px;
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            z-index: 10000;
            pointer-events: none;
            box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
            max-width: 300px;
            line-height: 1.4;
        `;
        
        document.body.appendChild(currentTooltip);
        return currentTooltip;
    }

    // Read the element's styles
    function getElementStyles(element) {
        const styles = window.getComputedStyle(element);
        return {
            fontFamily: styles.fontFamily,
            fontSize: styles.fontSize,
            lineHeight: styles.lineHeight,
            color: styles.color
        };
    }

    // Update the tooltip content
    function updateTooltip(element) {
        const styles = getElementStyles(element);
        const tooltip = createTooltip();
        
        tooltip.innerHTML = `
            <div style="margin-bottom: 4px;"><strong>Font Family:</strong> ${styles.fontFamily}</div>
            <div style="margin-bottom: 4px;"><strong>Font Size:</strong> ${styles.fontSize}</div>
            <div style="margin-bottom: 4px;"><strong>Line Height:</strong> ${styles.lineHeight}</div>
            <div><strong>Color:</strong> ${styles.color}</div>
        `;
    }

    // Highlight the element
    function highlightElement(element) {
        if (currentElement && currentElement !== element) {
            currentElement.style.outline = '';
        }
        
        currentElement = element;
        element.style.outline = '2px solid #3b82f6';
        element.style.outlineOffset = '2px';
    }

    // Enable the font finder
    function activateFontFinder() {
        isFontFinderActive = true;
        document.body.style.cursor = 'crosshair';
        
        document.addEventListener('mouseover', handleMouseOver);
        document.addEventListener('mouseout', handleMouseOut);
        document.addEventListener('mousemove', handleMouseMove);
        document.addEventListener('keydown', handleKeyDown);
        
        console.log('Font Bulucu aktif');
    }

    // Disable the font finder
    function deactivateFontFinder() {
        isFontFinderActive = false;
        document.body.style.cursor = '';
        
        document.removeEventListener('mouseover', handleMouseOver);
        document.removeEventListener('mouseout', handleMouseOut);
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('keydown', handleKeyDown);
        
        if (currentTooltip) {
            currentTooltip.remove();
            currentTooltip = null;
        }
        
        if (currentElement) {
            currentElement.style.outline = '';
            currentElement.style.outlineOffset = '';
            currentElement = null;
        }
        
        console.log('Font Finder disabled');
    }

    // Mouse over handler
    function handleMouseOver(event) {
        if (!isFontFinderActive) return;
        
        const element = event.target;
        if (element && element !== currentTooltip) {
            highlightElement(element);
            updateTooltip(element);
        }
    }

    // Mouse out handler
    function handleMouseOut(event) {
        if (!isFontFinderActive) return;
        
        const element = event.target;
        if (element && element !== currentTooltip) {
            element.style.outline = '';
            element.style.outlineOffset = '';
        }
    }

    // Mouse move handler
    function handleMouseMove(event) {
        if (!isFontFinderActive || !currentTooltip) return;
        
        const mouseX = event.clientX + 15;
        const mouseY = event.clientY + 15;
        
        const tooltipRect = currentTooltip.getBoundingClientRect();
        const maxX = window.innerWidth - tooltipRect.width - 10;
        const maxY = window.innerHeight - tooltipRect.height - 10;
        
        const finalX = Math.min(mouseX, maxX);
        const finalY = Math.min(mouseY, maxY);
        
        currentTooltip.style.left = finalX + 'px';
        currentTooltip.style.top = finalY + 'px';
    }

    // Keyboard events
    function handleKeyDown(event) {
        if (!isFontFinderActive) return;
        
        if (event.key === 'Escape') {
            deactivateFontFinder();
            chrome.runtime.sendMessage({ 
                action: 'fontFinderStatus', 
                active: false 
            });
        }
    }

    // Build the dark mode style
    function createDarkModeStyle() {
        if (darkModeStyle) {
            darkModeStyle.remove();
        }
        
        darkModeStyle = document.createElement('style');
        darkModeStyle.id = 'dark-mode-style';
        darkModeStyle.textContent = `
            html { filter: invert(1) hue-rotate(180deg) !important; }
            img, video, picture, canvas, svg { filter: invert(1) hue-rotate(180deg) !important; }
        `;
        
        document.head.appendChild(darkModeStyle);
    }

    // Dark mode functions
    function activateDarkMode() {
        isDarkModeActive = true;
        createDarkModeStyle();
    }

    function deactivateDarkMode() {
        isDarkModeActive = false;
        if (darkModeStyle) {
            darkModeStyle.remove();
            darkModeStyle = null;
        }
    }

    function toggleDarkMode() {
        if (isDarkModeActive) {
            deactivateDarkMode();
            return false;
        } else {
            activateDarkMode();
            return true;
        }
    }

    // Technology detection
    function detectTechnologies() {
        const detected = [];
        const pageSource = document.documentElement.outerHTML.toLowerCase();
        
        if (pageSource.includes('wp-content')) detected.push('WordPress');
        if (pageSource.includes('react')) detected.push('React');
        if (pageSource.includes('vue')) detected.push('Vue.js');
        if (pageSource.includes('jquery')) detected.push('jQuery');
        if (pageSource.includes('bootstrap')) detected.push('Bootstrap');
        if (pageSource.includes('tailwind')) detected.push('Tailwind CSS');
        
        return [...new Set(detected)];
    }

    function runTechnologyAnalysis() {
        techAnalysisResults = detectTechnologies();
        showTechnologyResults();
        return techAnalysisResults;
    }

    function showTechnologyResults() {
        const existingPanel = document.getElementById('tech-analysis-panel');
        if (existingPanel) existingPanel.remove();
        
        const panel = document.createElement('div');
        panel.id = 'tech-analysis-panel';
        panel.style.cssText = `
            position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%);
            background: white; border: 1px solid #e5e7eb; border-radius: 12px;
            padding: 24px; box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1);
            z-index: 10001; max-width: 400px; font-family: sans-serif;
        `;
        
        panel.innerHTML = `
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px;">
                <h3 style="margin: 0;">Technology Analysis</h3>
                <button id="close-tech-panel" style="cursor: pointer;">×</button>
            </div>
            <p>${techAnalysisResults.length} technologies detected:</p>
            <ul>${techAnalysisResults.map(t => `<li>${t}</li>`).join('')}</ul>
        `;
        
        document.body.appendChild(panel);
        document.getElementById('close-tech-panel').onclick = () => panel.remove();
    }

    // Performance analysis
    function calculatePerformanceMetrics() {
        const metrics = {};
        if (window.performance && performance.getEntriesByType('navigation').length > 0) {
            const nav = performance.getEntriesByType('navigation')[0];
            metrics.loadTime = Math.round(nav.loadEventEnd - nav.fetchStart);
            metrics.ttfb = Math.round(nav.responseStart - nav.fetchStart);
        }
        return metrics;
    }

    function runPerformanceAnalysis() {
        performanceData = calculatePerformanceMetrics();
        showPerformanceResults();
        return performanceData;
    }

    function showPerformanceResults() {
        const existing = document.getElementById('perf-analysis-panel');
        if (existing) existing.remove();
        
        const panel = document.createElement('div');
        panel.id = 'perf-analysis-panel';
        panel.style.cssText = `
            position: fixed; top: 20px; right: 20px; background: white;
            border: 1px solid #e5e7eb; border-radius: 12px; padding: 20px;
            box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1); z-index: 10001;
            width: 250px; font-family: sans-serif;
        `;
        
        panel.innerHTML = `
            <div style="display: flex; justify-content: space-between; align-items: center;">
                <h3 style="margin: 0; font-size: 14px;">Performance</h3>
                <button id="close-perf-panel" style="cursor: pointer;">×</button>
            </div>
            <p>Load: ${performanceData.loadTime}ms</p>
            <p>TTFB: ${performanceData.ttfb}ms</p>
        `;
        document.body.appendChild(panel);
        document.getElementById('close-perf-panel').onclick = () => panel.remove();
    }

    // Message listener
    chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
        if (request.action === 'toggleFontFinder') {
            isFontFinderActive ? deactivateFontFinder() : activateFontFinder();
            sendResponse({ active: isFontFinderActive });
        } else if (request.action === 'getFontFinderStatus') {
            sendResponse({ active: isFontFinderActive });
        } else if (request.action === 'toggleDarkMode') {
            sendResponse({ active: toggleDarkMode() });
        } else if (request.action === 'getDarkModeStatus') {
            sendResponse({ active: isDarkModeActive });
        } else if (request.action === 'runTechAnalysis') {
            sendResponse({ results: runTechnologyAnalysis() });
        } else if (request.action === 'runPerformanceAnalysis') {
            sendResponse({ results: runPerformanceAnalysis() });
        }
        return true;
    });
}
