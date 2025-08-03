// DOM Elements
const inputText = document.getElementById('inputText');
const outputArea = document.getElementById('outputArea');
const humanizeForm = document.getElementById('humanizeForm');
const humanizeBtn = document.getElementById('humanizeBtn');
const clearInputBtn = document.getElementById('clearInput');
const copyBtn = document.getElementById('copyBtn');
const charCount = document.getElementById('charCount');
const outputStats = document.getElementById('outputStats');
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
        updateStats(data.original_length, data.humanized_length);
        showToast('success', 'Text successfully humanized!');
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
    
    // Show copy button
    copyBtn.classList.remove('d-none');
    
    // Show stats
    outputStats.classList.remove('d-none');
}

function updateStats(originalChars, humanizedChars) {
    // Calculate word counts (approximate)
    const originalWords = Math.round(originalChars / 5);
    const humanizedWords = Math.round(humanizedChars / 5);
    
    // Animate numbers
    animateNumber(originalLength, originalWords);
    animateNumber(humanizedLength, humanizedWords);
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
                <i class="fas fa-file-alt"></i>
            </div>
            <h4>Ready to Humanize</h4>
            <p>Enter your AI-generated text on the left and click "Humanize Content" to see the natural, human-like version appear here.</p>
        </div>
    `;
    
    copyBtn.classList.add('d-none');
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
