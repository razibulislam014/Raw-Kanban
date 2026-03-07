document.addEventListener('DOMContentLoaded', () => {
    const pickColorBtn = document.getElementById('pickColorBtn');
    const colorDisplay = document.getElementById('colorDisplay');
    const colorHex = document.getElementById('colorHex');
    const colorHistory = document.getElementById('colorHistory');
    const colorDetails = document.querySelector('.color-details');
    const formatSelect = document.getElementById('formatSelect');
    const hintText = document.getElementById('hintText');
    const copyHint = document.querySelector('.copy-hint');
    
    let currentFormat = 'hex';
    let currentColorHex = '#FFFFFF';

    // Load history and format from local storage
    chrome.storage.local.get(['savedColors', 'colorFormat'], (result) => {
        const colors = result.savedColors || [];
        
        if (result.colorFormat) {
            currentFormat = result.colorFormat;
            formatSelect.value = currentFormat;
        }

        if (colors.length > 0) {
            currentColorHex = colors[0];
            updateDisplay(colors[0]);
            colors.forEach(addHistoryItem);
        }
    });

    formatSelect.addEventListener('change', (e) => {
        currentFormat = e.target.value;
        chrome.storage.local.set({ colorFormat: currentFormat });
        if (currentColorHex !== '#FFFFFF') {
            updateDisplay(currentColorHex);
        }
    });

    pickColorBtn.addEventListener('click', async () => {
        try {
            if (!window.EyeDropper) {
                alert('Your browser does not support the EyeDropper API. Please try a newer Chrome version.');
                return;
            }
            
            const eyeDropper = new EyeDropper();
            const result = await eyeDropper.open();
            
            if (result && result.sRGBHex) {
                const color = result.sRGBHex;
                currentColorHex = color;
                updateDisplay(color);
                saveColor(color);
            }
        } catch (e) {
            console.log("EyeDropper closed or failed:", e);
        }
    });

    // Color conversion utilities
    function hexToRgb(hex) {
        // Expand shorthand form (e.g. "03F") to full form (e.g. "0033FF")
        var shorthandRegex = /^#?([a-f\d])([a-f\d])([a-f\d])$/i;
        hex = hex.replace(shorthandRegex, function(m, r, g, b) {
            return r + r + g + g + b + b;
        });

        var result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
        return result ? {
            r: parseInt(result[1], 16),
            g: parseInt(result[2], 16),
            b: parseInt(result[3], 16)
        } : null;
    }

    function hexToHsl(hex) {
        let rgb = hexToRgb(hex);
        if (!rgb) return null;
        
        let r = rgb.r / 255;
        let g = rgb.g / 255;
        let b = rgb.b / 255;
        
        let max = Math.max(r, g, b), min = Math.min(r, g, b);
        let h, s, l = (max + min) / 2;

        if (max == min) {
            h = s = 0; // achromatic
        } else {
            let d = max - min;
            s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
            switch (max) {
                case r: h = (g - b) / d + (g < b ? 6 : 0); break;
                case g: h = (b - r) / d + 2; break;
                case b: h = (r - g) / d + 4; break;
            }
            h /= 6;
        }

        return {
            h: Math.round(h * 360),
            s: Math.round(s * 100),
            l: Math.round(l * 100)
        };
    }

    function formatColor(hex) {
        if (currentFormat === 'hex') {
            return hex.toUpperCase();
        } else if (currentFormat === 'rgb') {
            const rgb = hexToRgb(hex);
            return `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`;
        } else if (currentFormat === 'hsl') {
            const hsl = hexToHsl(hex);
            return `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`;
        }
        return hex;
    }

    function updateDisplay(color) {
        colorDisplay.style.backgroundColor = color;
        colorHex.textContent = formatColor(color);
        if (hintText) hintText.style.display = 'none';
        
        // Remove the grid background so color is pure solid
        colorDisplay.style.backgroundImage = 'none';
    }

    function saveColor(color) {
        chrome.storage.local.get(['savedColors'], (result) => {
            let colors = result.savedColors || [];
            // Remove the color if it already exists to put it at the front
            colors = colors.filter(c => c !== color);
            colors.unshift(color);
            // Keep only latest 18 colors for a nice grid
            colors = colors.slice(0, 18);
            chrome.storage.local.set({ savedColors: colors });
            
            // Re-render history
            colorHistory.innerHTML = '';
            colors.forEach(addHistoryItem);
        });
    }

    function addHistoryItem(color) {
        const li = document.createElement('li');
        li.style.backgroundColor = color;
        li.title = color;
        
        li.addEventListener('click', () => {
            currentColorHex = color;
            updateDisplay(color);
            copyToClipboard(formatColor(color));
        });
        
        colorHistory.appendChild(li);
    }

    function copyToClipboard(text) {
        navigator.clipboard.writeText(text).then(() => {
            copyHint.textContent = 'Copied!';
            copyHint.style.color = '#10b981'; // green for success
            
            setTimeout(() => {
                copyHint.textContent = 'Click to copy';
                copyHint.style.color = 'var(--text-secondary)';
            }, 1500);
        });
    }

    // Click on info area to copy
    colorDetails.addEventListener('click', () => {
        if (colorHex.textContent !== '#FFFFFF' && (!hintText || hintText.style.display === 'none')) {
            copyToClipboard(colorHex.textContent);
        }
    });
});
