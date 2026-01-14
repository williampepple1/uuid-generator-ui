// ============================================
// UUID GENERATION FUNCTIONS
// ============================================

/**
 * Generate UUID v4 (Random-based)
 */
function generateUUIDv4() {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
        const r = Math.random() * 16 | 0;
        const v = c === 'x' ? r : (r & 0x3 | 0x8);
        return v.toString(16);
    });
}

/**
 * Generate UUID v1 (Time-based)
 */
function generateUUIDv1() {
    const timestamp = Date.now();
    const clockSeq = Math.floor(Math.random() * 0x4000);
    const node = Math.floor(Math.random() * 0xffffffffffff);
    
    // Convert timestamp to UUID format
    const timeLow = (timestamp & 0xffffffff).toString(16).padStart(8, '0');
    const timeMid = ((timestamp >> 32) & 0xffff).toString(16).padStart(4, '0');
    const timeHi = (((timestamp >> 48) & 0x0fff) | 0x1000).toString(16).padStart(4, '0');
    const clockSeqHi = ((clockSeq >> 8) | 0x80).toString(16).padStart(2, '0');
    const clockSeqLow = (clockSeq & 0xff).toString(16).padStart(2, '0');
    const nodeHex = node.toString(16).padStart(12, '0');
    
    return `${timeLow}-${timeMid}-${timeHi}-${clockSeqHi}${clockSeqLow}-${nodeHex}`;
}

/**
 * Generate UUID v7 (Timestamp-ordered)
 */
function generateUUIDv7() {
    const timestamp = Date.now();
    const randomBytes = new Uint8Array(10);
    crypto.getRandomValues(randomBytes);
    
    // Convert timestamp to hex (48 bits)
    const timestampHex = timestamp.toString(16).padStart(12, '0');
    
    // Version and variant bits
    const version = '7';
    const variant = ((randomBytes[0] & 0x3f) | 0x80).toString(16).padStart(2, '0');
    
    // Random bytes
    const rand1 = Array.from(randomBytes.slice(1, 3))
        .map(b => b.toString(16).padStart(2, '0'))
        .join('');
    const rand2 = Array.from(randomBytes.slice(3, 10))
        .map(b => b.toString(16).padStart(2, '0'))
        .join('');
    
    return `${timestampHex.slice(0, 8)}-${timestampHex.slice(8, 12)}-${version}${rand1.slice(0, 3)}-${variant}${rand1.slice(3, 4)}-${rand2}`;
}

/**
 * Format UUID based on selected format
 */
function formatUUID(uuid, format) {
    switch(format) {
        case 'no-hyphens':
            return uuid.replace(/-/g, '');
        case 'uppercase':
            return uuid.toUpperCase();
        case 'braces':
            return `{${uuid}}`;
        default:
            return uuid;
    }
}

// ============================================
// STATE MANAGEMENT
// ============================================

let currentVersion = 'v4';
let generatedUUIDs = [];

// ============================================
// DOM ELEMENTS
// ============================================

const uuidTypeButtons = document.querySelectorAll('.uuid-type-card');
const quantityInput = document.getElementById('quantity-input');
const decreaseBtn = document.getElementById('decrease-btn');
const increaseBtn = document.getElementById('increase-btn');
const formatSelect = document.getElementById('format-select');
const generateBtn = document.getElementById('generate-btn');
const resultsSection = document.getElementById('results-section');
const uuidList = document.getElementById('uuid-list');
const copyAllBtn = document.getElementById('copy-all-btn');
const downloadBtn = document.getElementById('download-btn');
const toast = document.getElementById('toast');
const toastMessage = document.getElementById('toast-message');

// ============================================
// EVENT LISTENERS
// ============================================

// UUID Type Selection
uuidTypeButtons.forEach(button => {
    button.addEventListener('click', () => {
        uuidTypeButtons.forEach(btn => btn.classList.remove('active'));
        button.classList.add('active');
        currentVersion = button.dataset.version;
    });
});

// Quantity Controls
decreaseBtn.addEventListener('click', () => {
    const currentValue = parseInt(quantityInput.value);
    if (currentValue > 1) {
        quantityInput.value = currentValue - 1;
    }
});

increaseBtn.addEventListener('click', () => {
    const currentValue = parseInt(quantityInput.value);
    if (currentValue < 1000) {
        quantityInput.value = currentValue + 1;
    }
});

quantityInput.addEventListener('input', (e) => {
    let value = parseInt(e.target.value);
    if (isNaN(value) || value < 1) {
        e.target.value = 1;
    } else if (value > 1000) {
        e.target.value = 1000;
    }
});

// Generate Button
generateBtn.addEventListener('click', generateUUIDs);

// Copy All Button
copyAllBtn.addEventListener('click', () => {
    const allUUIDs = generatedUUIDs.join('\n');
    copyToClipboard(allUUIDs, 'All UUIDs copied to clipboard!');
});

// Download Button
downloadBtn.addEventListener('click', downloadUUIDs);

// ============================================
// MAIN FUNCTIONS
// ============================================

/**
 * Generate UUIDs based on current settings
 */
function generateUUIDs() {
    const quantity = parseInt(quantityInput.value);
    const format = formatSelect.value;
    
    // Add generating animation
    generateBtn.classList.add('generating');
    
    // Clear previous results
    generatedUUIDs = [];
    uuidList.innerHTML = '';
    
    // Generate UUIDs
    setTimeout(() => {
        for (let i = 0; i < quantity; i++) {
            let uuid;
            
            switch(currentVersion) {
                case 'v1':
                    uuid = generateUUIDv1();
                    break;
                case 'v7':
                    uuid = generateUUIDv7();
                    break;
                default:
                    uuid = generateUUIDv4();
            }
            
            const formattedUUID = formatUUID(uuid, format);
            generatedUUIDs.push(formattedUUID);
            
            // Add to DOM with staggered animation
            setTimeout(() => {
                addUUIDToList(formattedUUID, i);
            }, i * 30);
        }
        
        // Show results section
        resultsSection.style.display = 'block';
        
        // Remove generating animation
        generateBtn.classList.remove('generating');
        
        // Scroll to results
        setTimeout(() => {
            resultsSection.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }, quantity * 30 + 100);
    }, 300);
}

/**
 * Add UUID to the list
 */
function addUUIDToList(uuid, index) {
    const uuidItem = document.createElement('div');
    uuidItem.className = 'uuid-item';
    uuidItem.style.animationDelay = `${index * 0.02}s`;
    
    const uuidText = document.createElement('span');
    uuidText.className = 'uuid-text';
    uuidText.textContent = uuid;
    
    const copyBtn = document.createElement('button');
    copyBtn.className = 'copy-btn';
    copyBtn.textContent = 'Copy';
    copyBtn.setAttribute('aria-label', `Copy UUID ${uuid}`);
    
    copyBtn.addEventListener('click', () => {
        copyToClipboard(uuid, 'UUID copied to clipboard!');
        copyBtn.classList.add('copied');
        copyBtn.textContent = 'Copied!';
        
        setTimeout(() => {
            copyBtn.classList.remove('copied');
            copyBtn.textContent = 'Copy';
        }, 2000);
    });
    
    uuidItem.appendChild(uuidText);
    uuidItem.appendChild(copyBtn);
    uuidList.appendChild(uuidItem);
}

/**
 * Copy text to clipboard
 */
function copyToClipboard(text, message) {
    navigator.clipboard.writeText(text).then(() => {
        showToast(message);
    }).catch(err => {
        console.error('Failed to copy:', err);
        showToast('Failed to copy to clipboard');
    });
}

/**
 * Show toast notification
 */
function showToast(message) {
    toastMessage.textContent = message;
    toast.classList.add('show');
    
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

/**
 * Download UUIDs as text file
 */
function downloadUUIDs() {
    const content = generatedUUIDs.join('\n');
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    
    const a = document.createElement('a');
    a.href = url;
    a.download = `uuids-${currentVersion}-${Date.now()}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    showToast('UUIDs downloaded successfully!');
}

// ============================================
// KEYBOARD SHORTCUTS
// ============================================

document.addEventListener('keydown', (e) => {
    // Ctrl/Cmd + Enter to generate
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        generateUUIDs();
    }
    
    // Ctrl/Cmd + C to copy all (when results are visible)
    if ((e.ctrlKey || e.metaKey) && e.key === 'c' && resultsSection.style.display === 'block') {
        if (!window.getSelection().toString()) {
            e.preventDefault();
            copyAllBtn.click();
        }
    }
});

// ============================================
// INITIALIZATION
// ============================================

// Generate one UUID on page load for demo
window.addEventListener('load', () => {
    setTimeout(() => {
        generateUUIDs();
    }, 500);
});
