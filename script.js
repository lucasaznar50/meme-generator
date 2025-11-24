// Global variables
let canvas = document.getElementById('memeCanvas');
let ctx = canvas.getContext('2d');
let imageUpload = document.getElementById('imageUpload');
let textContentInput = document.getElementById('textContent');
let addTextBtn = document.getElementById('addTextBtn');
let fontSizeSlider = document.getElementById('fontSize');
let fontSizeValue = document.getElementById('fontSizeValue');
let textColorPicker = document.getElementById('textColor');
let textColorValue = document.getElementById('textColorValue');
let borderColorPicker = document.getElementById('borderColor');
let borderColorValue = document.getElementById('borderColorValue');
let downloadBtn = document.getElementById('downloadBtn');
let textBoxContainer = document.getElementById('textBoxContainer');
let textBoxesList = document.getElementById('textBoxesList');
let canvasPlaceholder = document.getElementById('canvasPlaceholder');
let canvasContainer = document.getElementById('canvasContainer');
let templatesGrid = document.getElementById('templatesGrid');
let currentImage = null;
let textBoxes = [];
let textBoxIdCounter = 0;
let selectedTextBox = null;
let isDragging = false;

// Template images from assets folder
// Note: Filenames contain non-breaking space (\u202f) before AM/PM
// All PNG files in the assets folder are automatically included as templates
const templateImages = [
    'assets/Screenshot 2025-11-17 at 11.09.19\u202fPM.png',
    'assets/Screenshot 2025-11-21 at 12.01.18\u202fAM.png',
    'assets/Screenshot 2025-11-23 at 2.21.07\u202fPM.png',
    'assets/Screenshot 2025-11-23 at 2.21.38\u202fPM.png'
];

// Initialize
fontSizeSlider.addEventListener('input', updateFontSizeDisplay);
textColorPicker.addEventListener('input', updateTextColor);
textColorPicker.addEventListener('input', updateTextColorValue);
borderColorPicker.addEventListener('input', updateBorderColor);
borderColorPicker.addEventListener('input', updateBorderColorValue);
addTextBtn.addEventListener('click', addTextBox);
imageUpload.addEventListener('change', handleImageUpload);
downloadBtn.addEventListener('click', downloadMeme);

// Initialize color values
updateTextColorValue();
updateBorderColorValue();

// Load templates when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', loadTemplates);
} else {
    loadTemplates();
}

// Load templates
function loadTemplates() {
    if (!templatesGrid) {
        console.error('Templates grid not found');
        return;
    }
    
    console.log('Loading templates...', templateImages);
    
    templateImages.forEach((templatePath, index) => {
        const templateItem = document.createElement('div');
        templateItem.className = 'template-item';
        templateItem.setAttribute('data-template-index', index);
        
        // Add loading placeholder
        const placeholder = document.createElement('div');
        placeholder.className = 'template-loading';
        placeholder.textContent = 'Loading...';
        templateItem.appendChild(placeholder);
        
        const img = document.createElement('img');
        img.alt = `Template ${index + 1}`;
        img.style.display = 'none';
        
        // Store original path for click handler
        templateItem.dataset.originalPath = templatePath;
        
        // Create retry function with closure to track attempts
        let attempt = 0;
        const maxAttempts = 3;
        
        // Set up handlers once (not inside tryLoadImage)
        img.onload = function() {
            console.log(`✓ Template ${index + 1} loaded successfully: ${img.src}`);
            // Remove placeholder
            if (placeholder.parentNode) {
                placeholder.remove();
            }
            // Show image
            img.style.display = 'block';
            templateItem.classList.add('loaded');
        };
        
        const tryLoadImage = () => {
            let imageSrc;
            
            if (attempt === 0) {
                // First attempt: encode only the filename (handles all special chars including non-breaking spaces)
                const pathParts = templatePath.split('/');
                const dir = pathParts.slice(0, -1).join('/');
                const filename = pathParts[pathParts.length - 1];
                const encodedFilename = encodeURIComponent(filename);
                imageSrc = dir ? `${dir}/${encodedFilename}` : encodedFilename;
                console.log(`Template ${index + 1} - Attempt 1 (filename encoded): ${imageSrc}`);
            } else if (attempt === 1) {
                // Second attempt: replace non-breaking space (\u202f) and regular spaces
                imageSrc = templatePath.replace(/\u202f/g, '%E2%80%AF').replace(/ /g, '%20');
                console.log(`Template ${index + 1} - Attempt 2 (space encoded): ${imageSrc}`);
            } else if (attempt === 2) {
                // Third attempt: original path as-is
                imageSrc = templatePath;
                console.log(`Template ${index + 1} - Attempt 3 (original): ${imageSrc}`);
            }
            
            // Set the source to trigger load
            img.src = imageSrc;
        };
        
        img.onerror = function() {
            console.error(`Template ${index + 1} - Load failed (attempt ${attempt}): ${img.src}`);
            // Try next method
            attempt++;
            if (attempt < maxAttempts) {
                setTimeout(() => {
                    tryLoadImage();
                }, 50);
            } else {
                // All attempts failed
                console.error(`Template ${index + 1} - All attempts failed: ${templatePath}`);
                placeholder.className = 'template-error';
                placeholder.textContent = 'Failed to load';
                templateItem.style.borderColor = '#ef4444';
            }
        };
        
        // Append img to templateItem
        templateItem.appendChild(img);
        
        // Start loading
        tryLoadImage();
        
        templateItem.addEventListener('click', () => {
            const originalPath = templateItem.dataset.originalPath;
            loadTemplateImage(originalPath);
        });
        
        templatesGrid.appendChild(templateItem);
    });
    
    console.log('Total template items added:', templatesGrid.children.length);
}

// Load template image
function loadTemplateImage(imagePath) {
    const img = new Image();
    let attempt = 0;
    
    const tryLoadImage = () => {
        let imageSrc;
        
        if (attempt === 0) {
            // First attempt: encode only the filename (handles all special chars including non-breaking spaces)
            const pathParts = imagePath.split('/');
            const dir = pathParts.slice(0, -1).join('/');
            const filename = pathParts[pathParts.length - 1];
            const encodedFilename = encodeURIComponent(filename);
            imageSrc = dir ? `${dir}/${encodedFilename}` : encodedFilename;
            console.log(`Loading template - Attempt 1 (filename encoded): ${imageSrc}`);
        } else if (attempt === 1) {
            // Second attempt: replace non-breaking space (\u202f) and regular spaces
            imageSrc = imagePath.replace(/\u202f/g, '%E2%80%AF').replace(/ /g, '%20');
            console.log(`Loading template - Attempt 2 (space encoded): ${imageSrc}`);
        } else if (attempt === 2) {
            // Third attempt: original path as-is
            imageSrc = imagePath;
            console.log(`Loading template - Attempt 3 (original): ${imageSrc}`);
        } else {
            console.error('Failed to load template image after all attempts:', imagePath);
            alert('Failed to load template image. Please check the browser console for details.');
            return;
        }
        
        attempt++;
        img.src = imageSrc;
    };
    
    img.onload = function() {
        currentImage = img;
        // Set canvas size to match image
        canvas.width = img.width;
        canvas.height = img.height;
        
        // Adjust container size
        const maxWidth = Math.min(img.width, 800);
        const scale = maxWidth / img.width;
        const displayWidth = maxWidth;
        const displayHeight = img.height * scale;
        
        canvas.style.width = displayWidth + 'px';
        canvas.style.height = displayHeight + 'px';
        
        // Match text container to canvas display size
        textBoxContainer.style.width = displayWidth + 'px';
        textBoxContainer.style.height = displayHeight + 'px';
        
        // Hide placeholder and show canvas
        if (canvasPlaceholder) canvasPlaceholder.classList.add('hidden');
        if (canvasContainer) canvasContainer.classList.remove('hidden');
        
        // Clear existing text boxes
        textBoxes.forEach(tb => tb.element.remove());
        textBoxes = [];
        selectedTextBox = null;
        updateTextBoxesList();
        
        // Draw image
        drawImageToCanvas();
    };
    
    img.onerror = function() {
        console.log('Template load failed, trying next method...');
        tryLoadImage();
    };
    
    // Start loading
    tryLoadImage();
}

// Handle image upload
function handleImageUpload(event) {
    const file = event.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = function(e) {
        const img = new Image();
        img.onload = function() {
            currentImage = img;
            // Set canvas size to match image
            canvas.width = img.width;
            canvas.height = img.height;
            
            // Adjust container size
            const maxWidth = Math.min(img.width, 800);
            const scale = maxWidth / img.width;
            const displayWidth = maxWidth;
            const displayHeight = img.height * scale;
            
            canvas.style.width = displayWidth + 'px';
            canvas.style.height = displayHeight + 'px';
            
            // Match text container to canvas display size
            textBoxContainer.style.width = displayWidth + 'px';
            textBoxContainer.style.height = displayHeight + 'px';
            
            // Hide placeholder and show canvas
            if (canvasPlaceholder) canvasPlaceholder.classList.add('hidden');
            if (canvasContainer) canvasContainer.classList.remove('hidden');
            
            // Clear existing text boxes
            textBoxes.forEach(tb => tb.element.remove());
            textBoxes = [];
            selectedTextBox = null;
            updateTextBoxesList();
            
            // Draw image
            drawImageToCanvas();
        };
        img.src = e.target.result;
    };
    reader.readAsDataURL(file);
}

// Draw image to canvas
function drawImageToCanvas() {
    if (!currentImage) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(currentImage, 0, 0, canvas.width, canvas.height);
}

// Update font size display
function updateFontSizeDisplay() {
    fontSizeValue.textContent = fontSizeSlider.value;
    if (selectedTextBox) {
        updateTextBoxFontSize(selectedTextBox, parseInt(fontSizeSlider.value));
        updateTextBoxesList();
    }
}

// Update text color
function updateTextColor() {
    if (selectedTextBox) {
        updateTextBoxColor(selectedTextBox, textColorPicker.value);
        updateTextBoxesList();
    }
}

// Update text color value display
function updateTextColorValue() {
    if (textColorValue) {
        textColorValue.textContent = textColorPicker.value.toUpperCase();
    }
}

// Update border color
function updateBorderColor() {
    if (selectedTextBox) {
        updateTextBoxBorderColor(selectedTextBox, borderColorPicker.value);
        updateTextBoxesList();
    }
}

// Update border color value display
function updateBorderColorValue() {
    if (borderColorValue) {
        borderColorValue.textContent = borderColorPicker.value.toUpperCase();
    }
}

// Add new text box
function addTextBox() {
    if (!currentImage) {
        const uploadArea = document.querySelector('.upload-area');
        uploadArea.style.animation = 'shake 0.5s';
        setTimeout(() => {
            uploadArea.style.animation = '';
        }, 500);
        return;
    }
    
    const textContent = textContentInput.value.trim();
    if (!textContent) {
        textContentInput.focus();
        return;
    }
    
    textBoxIdCounter++;
    const textBoxId = 'textBox-' + textBoxIdCounter;
    
    // Create text box element
    const textBox = document.createElement('div');
    textBox.id = textBoxId;
    textBox.className = 'text-box';
    
    const input = document.createElement('input');
    input.type = 'text';
    input.value = textContent;
    input.style.fontSize = fontSizeSlider.value + 'px';
    input.style.color = textColorPicker.value;
    
    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'delete-btn';
    deleteBtn.textContent = '×';
    deleteBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        removeTextBox(textBoxId);
    });
    
    textBox.appendChild(input);
    textBox.appendChild(deleteBtn);
    
    // Position in center of canvas container
    const containerWidth = parseFloat(textBoxContainer.style.width) || textBoxContainer.offsetWidth;
    const containerHeight = parseFloat(textBoxContainer.style.height) || textBoxContainer.offsetHeight;
    
    const centerX = (containerWidth / 2) - 50;
    const centerY = (containerHeight / 2) - 15;
    
    textBox.style.left = centerX + 'px';
    textBox.style.top = centerY + 'px';
    
    textBoxContainer.appendChild(textBox);
    
    // Store text box data
    const textBoxData = {
        id: textBoxId,
        element: textBox,
        input: input,
        x: centerX,
        y: centerY,
        fontSize: parseInt(fontSizeSlider.value),
        color: textColorPicker.value,
        borderColor: borderColorPicker.value,
        text: textContent
    };
    
    // Update text shadow with border color
    updateTextBoxBorderColor(textBoxData, borderColorPicker.value);
    
    textBoxes.push(textBoxData);
    selectedTextBox = textBoxData;
    
    // Make draggable
    makeDraggable(textBox, textBoxData);
    
    // Focus input
    input.focus();
    
    // Update text on input
    input.addEventListener('input', () => {
        textBoxData.text = input.value;
        updateTextBoxesList();
    });
    
    // Select text box on click
    textBox.addEventListener('click', (e) => {
        if (e.target !== deleteBtn) {
            selectTextBox(textBoxData);
        }
    });
    
    // Clear text input
    textContentInput.value = '';
    
    // Update text boxes list
    updateTextBoxesList();
}

// Update text box border color (text shadow)
function updateTextBoxBorderColor(textBoxData, borderColor) {
    textBoxData.borderColor = borderColor;
    const rgb = hexToRgb(borderColor);
    const shadowColor = `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`;
    
    textBoxData.input.style.textShadow = `
        -3px -3px 0 ${shadowColor},
        3px -3px 0 ${shadowColor},
        -3px 3px 0 ${shadowColor},
        3px 3px 0 ${shadowColor},
        -3px 0 0 ${shadowColor},
        3px 0 0 ${shadowColor},
        0 -3px 0 ${shadowColor},
        0 3px 0 ${shadowColor},
        -2px -2px 0 ${shadowColor},
        2px -2px 0 ${shadowColor},
        -2px 2px 0 ${shadowColor},
        2px 2px 0 ${shadowColor}
    `;
}

// Convert hex to RGB
function hexToRgb(hex) {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16)
    } : { r: 0, g: 0, b: 0 };
}

// Make text box draggable
function makeDraggable(element, textBoxData) {
    let startX, startY, initialX, initialY;
    
    element.addEventListener('mousedown', (e) => {
        if (e.target.tagName === 'INPUT') {
            e.preventDefault();
        }
        if (e.target.classList.contains('delete-btn')) {
            return;
        }
        
        isDragging = true;
        element.classList.add('dragging');
        selectedTextBox = textBoxData;
        selectTextBox(textBoxData);
        
        const rect = element.getBoundingClientRect();
        startX = e.clientX;
        startY = e.clientY;
        initialX = rect.left;
        initialY = rect.top;
        
        e.preventDefault();
    });
    
    document.addEventListener('mousemove', (e) => {
        if (!isDragging || selectedTextBox !== textBoxData) return;
        
        const deltaX = e.clientX - startX;
        const deltaY = e.clientY - startY;
        
        const newX = initialX + deltaX;
        const newY = initialY + deltaY;
        
        const containerRect = textBoxContainer.getBoundingClientRect();
        const maxX = containerRect.width - element.offsetWidth;
        const maxY = containerRect.height - element.offsetHeight;
        
        const clampedX = Math.max(0, Math.min(newX, maxX));
        const clampedY = Math.max(0, Math.min(newY, maxY));
        
        element.style.left = clampedX + 'px';
        element.style.top = clampedY + 'px';
        
        textBoxData.x = clampedX;
        textBoxData.y = clampedY;
    });
    
    document.addEventListener('mouseup', () => {
        if (isDragging && selectedTextBox === textBoxData) {
            isDragging = false;
            element.classList.remove('dragging');
        }
    });
    
    // Touch support
    element.addEventListener('touchstart', (e) => {
        if (e.target.tagName === 'INPUT') {
            e.preventDefault();
        }
        if (e.target.classList.contains('delete-btn')) {
            return;
        }
        
        isDragging = true;
        element.classList.add('dragging');
        selectedTextBox = textBoxData;
        selectTextBox(textBoxData);
        
        const touch = e.touches[0];
        const rect = element.getBoundingClientRect();
        startX = touch.clientX;
        startY = touch.clientY;
        initialX = rect.left;
        initialY = rect.top;
        
        e.preventDefault();
    });
    
    document.addEventListener('touchmove', (e) => {
        if (!isDragging || selectedTextBox !== textBoxData) return;
        
        const touch = e.touches[0];
        const deltaX = touch.clientX - startX;
        const deltaY = touch.clientY - startY;
        
        const newX = initialX + deltaX;
        const newY = initialY + deltaY;
        
        const containerRect = textBoxContainer.getBoundingClientRect();
        const maxX = containerRect.width - element.offsetWidth;
        const maxY = containerRect.height - element.offsetHeight;
        
        const clampedX = Math.max(0, Math.min(newX, maxX));
        const clampedY = Math.max(0, Math.min(newY, maxY));
        
        element.style.left = clampedX + 'px';
        element.style.top = clampedY + 'px';
        
        textBoxData.x = clampedX;
        textBoxData.y = clampedY;
        
        e.preventDefault();
    });
    
    document.addEventListener('touchend', () => {
        if (isDragging && selectedTextBox === textBoxData) {
            isDragging = false;
            element.classList.remove('dragging');
        }
    });
}

// Select text box
function selectTextBox(textBoxData) {
    selectedTextBox = textBoxData;
    fontSizeSlider.value = textBoxData.fontSize;
    fontSizeValue.textContent = textBoxData.fontSize;
    textColorPicker.value = textBoxData.color || '#FFFFFF';
    borderColorPicker.value = textBoxData.borderColor || '#000000';
    updateTextColorValue();
    updateBorderColorValue();
    
    // Update visual selection
    textBoxes.forEach(tb => {
        tb.element.classList.remove('selected');
    });
    textBoxData.element.classList.add('selected');
    updateTextBoxesList();
}

// Update text box font size
function updateTextBoxFontSize(textBoxData, size) {
    textBoxData.fontSize = size;
    textBoxData.input.style.fontSize = size + 'px';
}

// Update text box color
function updateTextBoxColor(textBoxData, color) {
    textBoxData.color = color;
    textBoxData.input.style.color = color;
}

// Update text boxes list
function updateTextBoxesList() {
    if (!textBoxesList) return;
    
    if (textBoxes.length === 0) {
        textBoxesList.innerHTML = '<p class="empty-message">No text boxes added yet</p>';
        return;
    }
    
    textBoxesList.innerHTML = '';
    textBoxes.forEach((tb, index) => {
        const item = document.createElement('div');
        item.className = `text-box-item ${tb === selectedTextBox ? 'selected' : ''}`;
        item.innerHTML = `
            <span class="text-box-item-text">${tb.text || 'Empty text'}</span>
            <button class="text-box-item-remove" data-id="${tb.id}">×</button>
        `;
        
        item.addEventListener('click', (e) => {
            if (!e.target.classList.contains('text-box-item-remove')) {
                selectTextBox(tb);
            }
        });
        
        const removeBtn = item.querySelector('.text-box-item-remove');
        removeBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            removeTextBox(tb.id);
        });
        
        textBoxesList.appendChild(item);
    });
}

// Remove text box
function removeTextBox(textBoxId) {
    const index = textBoxes.findIndex(tb => tb.id === textBoxId);
    if (index !== -1) {
        textBoxes[index].element.remove();
        textBoxes.splice(index, 1);
        if (selectedTextBox && selectedTextBox.id === textBoxId) {
            selectedTextBox = null;
        }
        updateTextBoxesList();
    }
}

// Download meme
function downloadMeme() {
    if (!currentImage) {
        const uploadArea = document.querySelector('.upload-area');
        uploadArea.style.animation = 'shake 0.5s';
        setTimeout(() => {
            uploadArea.style.animation = '';
        }, 500);
        return;
    }
    
    if (textBoxes.length === 0) {
        return;
    }
    
    // Create a temporary canvas for rendering
    const tempCanvas = document.createElement('canvas');
    tempCanvas.width = canvas.width;
    tempCanvas.height = canvas.height;
    const tempCtx = tempCanvas.getContext('2d');
    
    // Draw image
    tempCtx.drawImage(currentImage, 0, 0, tempCanvas.width, tempCanvas.height);
    
    // Draw all text boxes
    textBoxes.forEach(textBoxData => {
        if (!textBoxData.text) return;
        
        // Calculate scale factors
        const canvasDisplayWidth = parseFloat(canvas.style.width) || canvas.width;
        const canvasDisplayHeight = parseFloat(canvas.style.height) || canvas.height;
        const scaleX = canvas.width / canvasDisplayWidth;
        const scaleY = canvas.height / canvasDisplayHeight;
        
        // Calculate position on canvas (textBoxData.x and y are relative to container)
        const x = textBoxData.x * scaleX;
        const y = textBoxData.y * scaleY;
        const fontSize = textBoxData.fontSize * scaleX;
        
        // Set font
        tempCtx.font = `bold ${fontSize}px Impact, "Arial Black", sans-serif`;
        tempCtx.textAlign = 'left';
        tempCtx.textBaseline = 'top';
        
        // Measure text to center it properly
        const metrics = tempCtx.measureText(textBoxData.text);
        const textWidth = metrics.width;
        const textHeight = fontSize;
        
        // Calculate centered position
        const centerX = x + (textBoxData.element.offsetWidth / 2);
        const centerY = y + (textBoxData.element.offsetHeight / 2);
        const textX = centerX - (textWidth / 2);
        const textY = centerY - (textHeight / 2);
        
        // Draw text with border color stroke and text color fill
        tempCtx.strokeStyle = textBoxData.borderColor || '#000000';
        tempCtx.lineWidth = Math.max(4, fontSize / 10);
        tempCtx.lineJoin = 'round';
        tempCtx.miterLimit = 2;
        tempCtx.fillStyle = textBoxData.color || '#FFFFFF';
        
        // Draw stroke (border) - multiple strokes for thicker border
        tempCtx.strokeText(textBoxData.text, textX, textY);
        tempCtx.strokeText(textBoxData.text, textX, textY);
        tempCtx.strokeText(textBoxData.text, textX, textY);
        
        // Draw fill (text)
        tempCtx.fillText(textBoxData.text, textX, textY);
    });
    
    // Convert to blob and download
    tempCanvas.toBlob(function(blob) {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'meme.png';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }, 'image/png');
}

// Update text box positions when window resizes
window.addEventListener('resize', () => {
    // Recalculate positions if needed
});
