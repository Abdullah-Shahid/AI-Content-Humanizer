// DOM Elements
const inputText = document.getElementById('inputText');
const outputArea = document.getElementById('outputArea');
const humanizeForm = document.getElementById('humanizeForm');
const humanizeBtn = document.getElementById('humanizeBtn');
const clearInputBtn = document.getElementById('clearInput');
const copyBtn = document.getElementById('copyBtn');
const downloadBtn = document.getElementById('downloadBtn');
const charCount = document.getElementById('charCount');
const outputStats = document.getElementById('outputStats');
const humanStatus = document.getElementById('humanStatus');
const originalLength = document.getElementById('originalLength');
const humanizedLength = document.getElementById('humanizedLength');

// Toast elements
const successToast = document.getElementById('successToast');
const errorToast = document.getElementById('errorToast');

// Initialize Bootstrap toasts
const successToastInstance = new bootstrap.Toast(successToast);
const errorToastInstance = new bootstrap.Toast(errorToast);

// Global variables
let currentHumanizedText = '';

// Event Listeners
document.addEventListener('DOMContentLoaded', function() {
    initializeEventListeners();
    updateCharacterCount();
});

function initializeEventListeners() {
    // Input text area events
    inputText.addEventListener('input', handleInputChange);
    inputText.addEventListener('paste', handleInputChange);
    
    // Form submission
    humanizeForm.addEventListener('submit', handleFormSubmission);
    
    // Clear input button
    clearInputBtn.addEventListener('click', clearInput);
    
    // Copy button
    copyBtn.addEventListener('click', copyToClipboard);
    
    // Download button
    downloadBtn.addEventListener('click', downloadText);
    
    // Keyboard shortcuts
    document.addEventListener('keydown', handleKeyboardShortcuts);
}

function handleInputChange() {
    updateCharacterCount();
    validateInput();
}

function updateCharacterCount() {
    const currentLength = inputText.value.length;
    charCount.textContent = currentLength;
    
    // Update character count color based on limit
    if (currentLength > 4500) {
        charCount.style.color = '#ef4444'; // Red
    } else if (currentLength > 4000) {
        charCount.style.color = '#f59e0b'; // Orange
    } else {
        charCount.style.color = '#6b7280'; // Gray
    }
}

function validateInput() {
    const text = inputText.value.trim();
    const isValid = text.length > 0 && text.length <= 5000;
    
    humanizeBtn.disabled = !isValid;
    
    if (text.length > 5000) {
        showToast('error', 'Text exceeds the 5000 character limit.');
    }
}

async function handleFormSubmission(e) {
    e.preventDefault();
    
    const text = inputText.value.trim();
    if (!text) {
        showToast('error', 'Please enter some text to humanize.');
        return;
    }
    
    if (text.length > 5000) {
        showToast('error', 'Text is too long. Please limit to 5000 characters.');
        return;
    }
    
    try {
        setLoadingState(true);
        await humanizeText(text);
    } catch (error) {
        console.error('Error during humanization:', error);
        showToast('error', 'An error occurred while processing your text. Please try again.');
    } finally {
        setLoadingState(false);
    }
}

async function humanizeText(text) {
    const formData = new FormData();
    formData.append('input_text', text);
    
    const response = await fetch('/', {
        method: 'POST',
        body: formData
    });
    
    const data = await response.json();
    
    if (data.success) {
        displayHumanizedText(data.humanized_text);
        updateAdvancedStats(data);
        showToast('success', 'Text successfully humanized with NLP technology!');
    } else {
        throw new Error(data.error || 'Unknown error occurred');
    }
}

function displayHumanizedText(text) {
    currentHumanizedText = text;
    
    // Clear empty state
    outputArea.innerHTML = '';
    outputArea.classList.add('has-content');
    
    // Create content element
    const contentDiv = document.createElement('div');
    contentDiv.className = 'output-content fade-in';
    contentDiv.textContent = text;
    
    outputArea.appendChild(contentDiv);
    
    // Show action buttons
    copyBtn.classList.remove('d-none');
    downloadBtn.classList.remove('d-none');
    
    // Show human status indicator
    humanStatus.classList.remove('d-none');
    
    // Show analytics
    outputStats.classList.remove('d-none');
}

function updateAdvancedStats(data) {
    // Update basic stats
    if (originalLength) {
        animateNumber(originalLength, data.original_length || 0);
    }
    if (humanizedLength) {
        animateNumber(humanizedLength, data.humanized_length || 0);
    }
    
    // Update human status with actual score
    if (humanStatus) {
        const humanScore = data.human_score || 95;
        const humanElement = humanStatus.querySelector('.status-percentage');
        if (humanElement) {
            humanElement.textContent = `${humanScore}%`;
        }
        
        // Update status indicator color based on score
        const statusIndicator = humanStatus.querySelector('.status-indicator');
        if (statusIndicator) {
            statusIndicator.className = 'status-indicator human-detected';
            statusIndicator.innerHTML = `<i class="fas fa-user-check me-1"></i>${humanScore}% Human`;
        }
    }
    
    // Update analytics panel with detailed metrics
    updateAnalyticsPanel({
        humanScore: data.human_score || 95,
        aiScore: data.ai_score || 5,
        readingEase: data.reading_ease || 70,
        casualExpressions: data.casual_expressions || 0,
        contractions: data.contractions || 0,
        sentenceVariety: data.sentence_variety || 3
    });
}

function updateAnalyticsPanel(metrics) {
    // This function updates the detailed analytics panel
    const analyticsPanel = document.querySelector('.analytics-panel');
    if (analyticsPanel) {
        const metricsHtml = `
            <div class="metric-grid">
                <div class="metric-item">
                    <div class="metric-icon">
                        <i class="fas fa-user-check"></i>
                    </div>
                    <div class="metric-content">
                        <div class="metric-value">${metrics.humanScore}%</div>
                        <div class="metric-label">Human Score</div>
                    </div>
                </div>
                <div class="metric-item">
                    <div class="metric-icon">
                        <i class="fas fa-robot"></i>
                    </div>
                    <div class="metric-content">
                        <div class="metric-value">${metrics.aiScore}%</div>
                        <div class="metric-label">AI Detection</div>
                    </div>
                </div>
                <div class="metric-item">
                    <div class="metric-icon">
                        <i class="fas fa-book-open"></i>
                    </div>
                    <div class="metric-content">
                        <div class="metric-value">${metrics.readingEase}</div>
                        <div class="metric-label">Reading Ease</div>
                    </div>
                </div>
                <div class="metric-item">
                    <div class="metric-icon">
                        <i class="fas fa-comments"></i>
                    </div>
                    <div class="metric-content">
                        <div class="metric-value">${metrics.casualExpressions}</div>
                        <div class="metric-label">Casual Expressions</div>
                    </div>
                </div>
            </div>
        `;
        analyticsPanel.innerHTML = metricsHtml;
    }
}

function animateNumber(element, targetValue) {
    const startValue = 0;
    const duration = 1000;
    const steps = 60;
    const increment = targetValue / steps;
    let currentValue = startValue;
    
    const timer = setInterval(() => {
        currentValue += increment;
        element.textContent = Math.round(currentValue);
        
        if (currentValue >= targetValue) {
            element.textContent = targetValue;
            clearInterval(timer);
        }
    }, duration / steps);
}

function clearInput() {
    inputText.value = '';
    updateCharacterCount();
    resetOutput();
    inputText.focus();
}

function resetOutput() {
    outputArea.classList.remove('has-content');
    outputArea.innerHTML = `
        <div class="empty-state">
            <div class="empty-icon">
                <i class="fas fa-magic"></i>
            </div>
            <h4>Ready to Transform</h4>
            <p>Your humanized content will appear here. The text will be completely undetectable by AI detection tools while maintaining all original meaning.</p>
            <div class="empty-features">
                <div class="feature-item">
                    <i class="fas fa-shield-check"></i>
                    <span>0% AI Detection</span>
                </div>
                <div class="feature-item">
                    <i class="fas fa-brain"></i>
                    <span>Natural Language</span>
                </div>
                <div class="feature-item">
                    <i class="fas fa-copy"></i>
                    <span>Easy Copy</span>
                </div>
            </div>
        </div>
    `;
    
    copyBtn.classList.add('d-none');
    downloadBtn.classList.add('d-none');
    humanStatus.classList.add('d-none');
    outputStats.classList.add('d-none');
    currentHumanizedText = '';
}

async function copyToClipboard() {
    if (!currentHumanizedText) {
        showToast('error', 'No content to copy.');
        return;
    }
    
    try {
        await navigator.clipboard.writeText(currentHumanizedText);
        
        // Add success animation
        copyBtn.classList.add('copy-success');
        setTimeout(() => copyBtn.classList.remove('copy-success'), 300);
        
        // Update button text temporarily
        const originalHTML = copyBtn.innerHTML;
        copyBtn.innerHTML = '<i class="fas fa-check me-1"></i>Copied!';
        
        setTimeout(() => {
            copyBtn.innerHTML = originalHTML;
        }, 2000);
        
        showToast('success', 'Content copied to clipboard!');
    } catch (error) {
        console.error('Failed to copy text:', error);
        
        // Fallback for older browsers
        fallbackCopyToClipboard(currentHumanizedText);
    }
}

function fallbackCopyToClipboard(text) {
    const textArea = document.createElement('textarea');
    textArea.value = text;
    textArea.style.position = 'fixed';
    textArea.style.opacity = '0';
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();
    
    try {
        document.execCommand('copy');
        showToast('success', 'Content copied to clipboard!');
    } catch (error) {
        showToast('error', 'Failed to copy content. Please copy manually.');
    }
    
    document.body.removeChild(textArea);
}

function downloadText() {
    if (!currentHumanizedText) {
        showToast('error', 'No content to download.');
        return;
    }
    
    try {
        const blob = new Blob([currentHumanizedText], { type: 'text/plain' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        const timestamp = new Date().toISOString().slice(0, 19).replace(/:/g, '-');
        
        a.href = url;
        a.download = `humanized-content-${timestamp}.txt`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
        
        showToast('success', 'Content downloaded successfully!');
    } catch (error) {
        console.error('Failed to download text:', error);
        showToast('error', 'Failed to download content. Please try copying manually.');
    }
}

function setLoadingState(isLoading) {
    if (isLoading) {
        humanizeBtn.disabled = true;
        humanizeBtn.querySelector('.btn-text').style.display = 'none';
        humanizeBtn.querySelector('.btn-loading').classList.remove('d-none');
        
        // Add loading overlay to output area
        if (!outputArea.querySelector('.loading-overlay')) {
            const loadingOverlay = document.createElement('div');
            loadingOverlay.className = 'loading-overlay';
            loadingOverlay.innerHTML = `
                <div class="text-center">
                    <div class="loading-spinner mb-3"></div>
                    <div class="text-muted">Humanizing your content...</div>
                </div>
            `;
            outputArea.appendChild(loadingOverlay);
        }
    } else {
        humanizeBtn.disabled = false;
        humanizeBtn.querySelector('.btn-text').style.display = 'inline';
        humanizeBtn.querySelector('.btn-loading').classList.add('d-none');
        
        // Remove loading overlay
        const loadingOverlay = outputArea.querySelector('.loading-overlay');
        if (loadingOverlay) {
            loadingOverlay.remove();
        }
    }
}

function handleKeyboardShortcuts(e) {
    // Ctrl/Cmd + Enter to submit
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        if (!humanizeBtn.disabled) {
            humanizeForm.dispatchEvent(new Event('submit'));
        }
    }
    
    // Ctrl/Cmd + K to clear input
    if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        clearInput();
    }
    
    // Ctrl/Cmd + C to copy (when output area is focused)
    if ((e.ctrlKey || e.metaKey) && e.key === 'c' && currentHumanizedText && document.activeElement === outputArea) {
        e.preventDefault();
        copyToClipboard();
    }
}

function showToast(type, message) {
    const toast = type === 'success' ? successToast : errorToast;
    const toastInstance = type === 'success' ? successToastInstance : errorToastInstance;
    
    toast.querySelector('.toast-body').textContent = message;
    toastInstance.show();
}

// Utility Functions
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Performance optimizations
const debouncedUpdateCharCount = debounce(updateCharacterCount, 100);
inputText.addEventListener('input', debouncedUpdateCharCount);

// Auto-save functionality (optional)
function autoSaveInput() {
    localStorage.setItem('humanizer_input', inputText.value);
}

function loadSavedInput() {
    const savedInput = localStorage.getItem('humanizer_input');
    if (savedInput && !inputText.value) {
        inputText.value = savedInput;
        updateCharacterCount();
    }
}

// Initialize auto-save
inputText.addEventListener('input', debounce(autoSaveInput, 1000));
document.addEventListener('DOMContentLoaded', loadSavedInput);

// Page visibility API for better performance
document.addEventListener('visibilitychange', function() {
    if (document.hidden) {
        // Page is hidden, pause any unnecessary operations
        console.log('Page hidden - pausing operations');
    } else {
        // Page is visible, resume operations
        console.log('Page visible - resuming operations');
    }
});
