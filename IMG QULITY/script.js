// Image Quality Manager - Advanced JavaScript Implementation
class ImageQualityManager {
    constructor() {
        this.uploadedFiles = [];
        this.processedImages = [];
        this.selectedImages = new Set();
        this.isProcessing = false;
        this.viewMode = 'grid';
        this.currentRecommendation = null;
        
        // Presets configuration
        this.presets = {
            web: { quality: 75, targetSize: null, format: 'jpeg', resize: 'percentage', resizePercent: 85 },
            social: { quality: 80, targetSize: null, format: 'jpeg', resize: 'dimensions', width: 1080, height: 1080 },
            email: { quality: 60, targetSize: 200, format: 'jpeg', resize: 'percentage', resizePercent: 70 },
            print: { quality: 95, targetSize: null, format: 'original', resize: 'none' }
        };
        
        // Initialize the application
        this.init();
    }

    init() {
        this.bindEvents();
        this.setupDragAndDrop();
        this.setupControlHandlers();
    }

    bindEvents() {
        // File input and upload area events
        const fileInput = document.getElementById('fileInput');
        const uploadArea = document.getElementById('uploadArea');
        const browseLink = document.getElementById('browseLink');
        const uploadBtn = document.getElementById('uploadBtn');
        const pasteArea = document.getElementById('pasteArea');

        fileInput.addEventListener('change', (e) => this.handleFiles(e.target.files));
        browseLink.addEventListener('click', () => fileInput.click());
        uploadBtn.addEventListener('click', () => fileInput.click());
        
        // Clipboard paste functionality
        pasteArea.addEventListener('click', () => {
            this.showNotification('Press Ctrl+V to paste images from clipboard', 'info');
        });
        
        // Global paste event listener
        document.addEventListener('paste', (e) => this.handlePaste(e));

        // Control events
        document.getElementById('qualityRange').addEventListener('input', () => {
            this.updateQualityDisplay();
            this.updateImageStats();
            this.updatePreviewEstimates();
        });
        document.getElementById('resizeOption').addEventListener('change', () => {
            this.handleResizeOptionChange();
            this.updatePreviewEstimates();
        });
        document.getElementById('maintainRatio').addEventListener('change', () => {
            this.handleMaintainRatio();
            this.updatePreviewEstimates();
        });

        // Target size and resize inputs
        document.getElementById('targetSize').addEventListener('input', () => {
            this.updatePreviewEstimates();
        });
        document.getElementById('resizePercent').addEventListener('input', () => {
            this.updatePreviewEstimates();
        });
        document.getElementById('resizeWidth').addEventListener('input', () => {
            this.updatePreviewEstimates();
        });
        document.getElementById('resizeHeight').addEventListener('input', () => {
            this.updatePreviewEstimates();
        });

        // Button events
        document.getElementById('previewBtn').addEventListener('click', () => this.showPreview());
        document.getElementById('processBtn').addEventListener('click', () => this.processAllImages());
        document.getElementById('selectAllBtn').addEventListener('click', () => this.selectAllImages());
        document.getElementById('deselectAllBtn').addEventListener('click', () => this.deselectAllImages());
        document.getElementById('downloadZipBtn').addEventListener('click', () => this.downloadZip());
        document.getElementById('startOverBtn').addEventListener('click', () => this.startOver());

        // Preset events
        document.querySelectorAll('.preset-btn').forEach(btn => {
            btn.addEventListener('click', () => this.applyPreset(btn.dataset.preset));
        });

        // Recommendation events
        const applyRecommendationBtn = document.getElementById('applyRecommendation');
        if (applyRecommendationBtn) {
            applyRecommendationBtn.addEventListener('click', () => this.applyCurrentRecommendation());
        }

        // Resize input events
        document.getElementById('resizeWidth').addEventListener('input', this.handleDimensionChange);
        document.getElementById('resizeHeight').addEventListener('input', this.handleDimensionChange);
    }

    setupDragAndDrop() {
        const uploadArea = document.getElementById('uploadArea');

        ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
            uploadArea.addEventListener(eventName, this.preventDefaults, false);
            document.body.addEventListener(eventName, this.preventDefaults, false);
        });

        ['dragenter', 'dragover'].forEach(eventName => {
            uploadArea.addEventListener(eventName, () => uploadArea.classList.add('dragover'), false);
        });

        ['dragleave', 'drop'].forEach(eventName => {
            uploadArea.addEventListener(eventName, () => uploadArea.classList.remove('dragover'), false);
        });

        uploadArea.addEventListener('drop', (e) => {
            const files = e.dataTransfer.files;
            this.handleFiles(files);
        }, false);
    }

    setupControlHandlers() {
        // Real-time quality preview updates
        document.getElementById('qualityRange').addEventListener('input', () => {
            if (this.uploadedFiles.length > 0) {
                this.debounce(this.updatePreviewQuality.bind(this), 300)();
            }
        });
    }

    preventDefaults(e) {
        e.preventDefault();
        e.stopPropagation();
    }

    async handleFiles(files) {
        if (!files || files.length === 0) return;

        const validFiles = Array.from(files).filter(file => {
            const isValidType = file.type.startsWith('image/');
            const isValidSize = file.size <= 50 * 1024 * 1024; // 50MB max per file
            return isValidType && isValidSize;
        });

        const invalidFiles = Array.from(files).length - validFiles.length;
        
        if (validFiles.length === 0) {
            this.showNotification('Please select valid image files (max 50MB each)', 'error');
            return;
        }

        if (invalidFiles > 0) {
            this.showNotification(`${invalidFiles} files skipped (invalid format or too large)`, 'warning');
        }

        if (this.uploadedFiles.length + validFiles.length > 100) {
            this.showNotification('Maximum 100 images allowed. Please select fewer files.', 'error');
            return;
        }

        this.showUploadProgress();

        try {
            for (let i = 0; i < validFiles.length; i++) {
                const file = validFiles[i];
                document.getElementById('currentUploadFile').textContent = file.name;
                this.updateUploadProgress(i + 1, validFiles.length);
                
                await this.processFileForPreview(file);
                await this.delay(50); // Small delay for smoother progress
            }

            this.hideUploadProgress();
            this.updateImageCount();
            this.updateImageStats();
            this.generateRecommendation();
            this.showControls();
            this.showPreview();
            
            this.showNotification(`Successfully loaded ${validFiles.length} images!`, 'success');
        } catch (error) {
            console.error('Error processing files:', error);
            this.showNotification('Error processing some files. Please try again.', 'error');
            this.hideUploadProgress();
        }
    }

    async handlePaste(e) {
        const items = e.clipboardData?.items;
        if (!items) return;

        const imageFiles = [];
        for (let i = 0; i < items.length; i++) {
            const item = items[i];
            if (item.type.startsWith('image/')) {
                const file = item.getAsFile();
                if (file) {
                    // Create a more descriptive name for pasted images
                    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
                    const newFile = new File([file], `pasted-image-${timestamp}.${item.type.split('/')[1]}`, {
                        type: item.type
                    });
                    imageFiles.push(newFile);
                }
            }
        }

        if (imageFiles.length > 0) {
            e.preventDefault();
            this.showNotification(`Pasted ${imageFiles.length} image(s) from clipboard!`, 'success');
            await this.handleFiles(imageFiles);
        }
    }

    showUploadProgress() {
        document.getElementById('uploadProgress').style.display = 'flex';
        const uploadArea = document.getElementById('uploadArea');
        uploadArea.style.position = 'relative';
    }

    hideUploadProgress() {
        document.getElementById('uploadProgress').style.display = 'none';
    }

    updateUploadProgress(current, total) {
        const percentage = Math.round((current / total) * 100);
        document.getElementById('uploadProgressFill').style.width = percentage + '%';
        document.getElementById('uploadProgressText').textContent = percentage + '%';
    }

    async processFileForPreview(file) {
        return new Promise((resolve) => {
            const reader = new FileReader();
            reader.onload = (e) => {
                const img = new Image();
                img.onload = () => {
                    const imageData = {
                        id: Date.now() + Math.random(),
                        file: file,
                        name: file.name,
                        size: file.size,
                        type: file.type,
                        width: img.width,
                        height: img.height,
                        dataUrl: e.target.result,
                        selected: true
                    };
                    
                    this.uploadedFiles.push(imageData);
                    this.selectedImages.add(imageData.id);
                    resolve(imageData);
                };
                img.src = e.target.result;
            };
            reader.readAsDataURL(file);
        });
    }

    updateQualityDisplay() {
        const qualityRange = document.getElementById('qualityRange');
        const qualityValue = document.getElementById('qualityValue');
        qualityValue.textContent = qualityRange.value + '%';
    }

    handleResizeOptionChange() {
        const resizeOption = document.getElementById('resizeOption');
        const resizeInputs = document.getElementById('resizeInputs');
        const resizePercentage = document.getElementById('resizePercentage');
        const resizeDimensions = document.getElementById('resizeDimensions');

        resizeInputs.style.display = resizeOption.value !== 'none' ? 'block' : 'none';
        resizePercentage.style.display = resizeOption.value === 'percentage' ? 'block' : 'none';
        resizeDimensions.style.display = resizeOption.value === 'dimensions' ? 'block' : 'none';
    }

    handleMaintainRatio() {
        const maintainRatio = document.getElementById('maintainRatio');
        const widthInput = document.getElementById('resizeWidth');
        const heightInput = document.getElementById('resizeHeight');

        if (maintainRatio.checked && this.uploadedFiles.length > 0) {
            // Use the first selected image's aspect ratio
            const firstImage = this.uploadedFiles[0];
            const aspectRatio = firstImage.width / firstImage.height;
            
            if (widthInput.value) {
                heightInput.value = Math.round(widthInput.value / aspectRatio);
            } else if (heightInput.value) {
                widthInput.value = Math.round(heightInput.value * aspectRatio);
            }
        }
    }

    handleDimensionChange(e) {
        const maintainRatio = document.getElementById('maintainRatio');
        if (!maintainRatio.checked || this.uploadedFiles.length === 0) return;

        const widthInput = document.getElementById('resizeWidth');
        const heightInput = document.getElementById('resizeHeight');
        const firstImage = this.uploadedFiles[0];
        const aspectRatio = firstImage.width / firstImage.height;

        if (e.target.id === 'resizeWidth') {
            heightInput.value = Math.round(e.target.value / aspectRatio);
        } else if (e.target.id === 'resizeHeight') {
            widthInput.value = Math.round(e.target.value * aspectRatio);
        }
    }

    updateImageCount() {
        const imageCountElement = document.getElementById('imageCount');
        imageCountElement.textContent = this.uploadedFiles.length;
    }

    showControls() {
        document.getElementById('controlsSection').style.display = 'block';
    }

    showPreview() {
        const previewSection = document.getElementById('previewSection');
        const previewGrid = document.getElementById('previewGrid');
        
        previewGrid.innerHTML = '';
        
        this.uploadedFiles.forEach(imageData => {
            const previewItem = this.createPreviewItem(imageData);
            previewGrid.appendChild(previewItem);
        });

        this.updateSelectedCount();
        previewSection.style.display = 'block';
        previewSection.scrollIntoView({ behavior: 'smooth' });
    }

    createPreviewItem(imageData) {
        const div = document.createElement('div');
        div.className = `preview-item ${imageData.selected ? 'selected' : ''}`;
        div.dataset.id = imageData.id;

        // Extract original filename without any compression suffixes
        const originalName = imageData.name.replace(/_compressed\.(jpg|jpeg|png|webp|gif)$/i, '.$1')
                                          .replace(/_optimized\.(jpg|jpeg|png|webp|gif)$/i, '.$1')
                                          .replace(/_resized\.(jpg|jpeg|png|webp|gif)$/i, '.$1');

        const estimatedSaving = this.estimateCompression(imageData);

        div.innerHTML = `
            <div class="preview-checkbox">
                <input type="checkbox" ${imageData.selected ? 'checked' : ''} 
                       onchange="imageManager.toggleImageSelection(${imageData.id})">
            </div>
            <img src="${imageData.dataUrl}" alt="${originalName}" class="preview-image">
            <div class="preview-info">
                <div class="preview-name" title="${originalName}">${originalName}</div>
                <div class="preview-details">
                    <div class="preview-size">
                        <span class="size-badge">
                            <i class="fas fa-weight-hanging"></i>
                            ${this.formatFileSize(imageData.size)}
                        </span>
                        <span class="dimension-badge">
                            <i class="fas fa-expand-arrows-alt"></i>
                            ${imageData.width} × ${imageData.height}
                        </span>
                    </div>
                    <div class="preview-estimate">
                        <span class="savings-badge">
                            <i class="fas fa-arrow-down"></i>
                            ~${estimatedSaving}% smaller
                        </span>
                        <span class="final-size-badge">
                            <i class="fas fa-file-archive"></i>
                            ${this.estimateFinalSize(imageData)}
                        </span>
                    </div>
                </div>
            </div>
        `;

        return div;
    }

    toggleImageSelection(imageId) {
        const imageData = this.uploadedFiles.find(img => img.id === imageId);
        if (imageData) {
            imageData.selected = !imageData.selected;
            
            if (imageData.selected) {
                this.selectedImages.add(imageId);
            } else {
                this.selectedImages.delete(imageId);
            }

            const previewItem = document.querySelector(`[data-id="${imageId}"]`);
            previewItem.classList.toggle('selected', imageData.selected);
            
            this.updateSelectedCount();
        }
    }

    selectAllImages() {
        this.uploadedFiles.forEach(imageData => {
            imageData.selected = true;
            this.selectedImages.add(imageData.id);
        });
        this.refreshPreviewSelection();
    }

    deselectAllImages() {
        this.uploadedFiles.forEach(imageData => {
            imageData.selected = false;
        });
        this.selectedImages.clear();
        this.refreshPreviewSelection();
    }

    refreshPreviewSelection() {
        this.uploadedFiles.forEach(imageData => {
            const previewItem = document.querySelector(`[data-id="${imageData.id}"]`);
            const checkbox = previewItem.querySelector('input[type="checkbox"]');
            previewItem.classList.toggle('selected', imageData.selected);
            checkbox.checked = imageData.selected;
        });
        this.updateSelectedCount();
    }

    updateSelectedCount() {
        const selectedCountElement = document.getElementById('selectedCount');
        selectedCountElement.textContent = this.selectedImages.size;
    }

    async processAllImages() {
        const selectedFiles = this.uploadedFiles.filter(img => img.selected);
        
        if (selectedFiles.length === 0) {
            this.showNotification('Please select at least one image to process', 'error');
            return;
        }

        this.isProcessing = true;
        this.showProcessingSection();
        this.processedImages = [];

        const settings = this.getProcessingSettings();
        let processed = 0;

        for (const imageData of selectedFiles) {
            try {
                document.getElementById('currentImageName').textContent = imageData.name;
                
                const processedImage = await this.processImage(imageData, settings);
                this.processedImages.push(processedImage);
                
                processed++;
                this.updateProgress(processed, selectedFiles.length);
                
                // Small delay to prevent UI blocking
                await this.delay(50);
                
            } catch (error) {
                console.error('Error processing image:', imageData.name, error);
            }
        }

        this.isProcessing = false;
        this.showResults();
    }

    getProcessingSettings() {
        return {
            quality: parseInt(document.getElementById('qualityRange').value),
            targetSize: parseInt(document.getElementById('targetSize').value) || null,
            format: document.getElementById('formatSelect').value,
            resizeOption: document.getElementById('resizeOption').value,
            resizePercent: parseInt(document.getElementById('resizePercent').value) || 100,
            resizeWidth: parseInt(document.getElementById('resizeWidth').value) || null,
            resizeHeight: parseInt(document.getElementById('resizeHeight').value) || null,
            maintainRatio: document.getElementById('maintainRatio').checked
        };
    }

    async processImage(imageData, settings) {
        return new Promise((resolve) => {
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            const img = new Image();

            img.onload = () => {
                // Calculate new dimensions
                let newWidth = img.width;
                let newHeight = img.height;

                if (settings.resizeOption === 'percentage') {
                    const scale = settings.resizePercent / 100;
                    newWidth = Math.round(img.width * scale);
                    newHeight = Math.round(img.height * scale);
                } else if (settings.resizeOption === 'dimensions') {
                    if (settings.resizeWidth && settings.resizeHeight) {
                        newWidth = settings.resizeWidth;
                        newHeight = settings.resizeHeight;
                    } else if (settings.resizeWidth && settings.maintainRatio) {
                        const aspectRatio = img.height / img.width;
                        newWidth = settings.resizeWidth;
                        newHeight = Math.round(settings.resizeWidth * aspectRatio);
                    } else if (settings.resizeHeight && settings.maintainRatio) {
                        const aspectRatio = img.width / img.height;
                        newHeight = settings.resizeHeight;
                        newWidth = Math.round(settings.resizeHeight * aspectRatio);
                    }
                }

                canvas.width = newWidth;
                canvas.height = newHeight;

                // Apply image smoothing for better quality
                ctx.imageSmoothingEnabled = true;
                ctx.imageSmoothingQuality = 'high';

                // Draw the image
                ctx.drawImage(img, 0, 0, newWidth, newHeight);

                // Determine output format
                let outputFormat = imageData.type;
                if (settings.format !== 'original') {
                    outputFormat = `image/${settings.format}`;
                }

                // Convert to blob with quality settings
                let quality = settings.quality / 100;
                let dataUrl;

                if (settings.targetSize) {
                    // Use binary search to find optimal quality for target size
                    dataUrl = this.findOptimalQuality(canvas, outputFormat, settings.targetSize);
                } else {
                    dataUrl = canvas.toDataURL(outputFormat, quality);
                }

                const blob = this.dataURLtoBlob(dataUrl);
                
                resolve({
                    originalData: imageData,
                    processedBlob: blob,
                    processedDataUrl: dataUrl,
                    originalSize: imageData.size,
                    processedSize: blob.size,
                    compressionRatio: ((imageData.size - blob.size) / imageData.size * 100).toFixed(1),
                    newDimensions: { width: newWidth, height: newHeight },
                    outputFormat: outputFormat
                });
            };

            img.src = imageData.dataUrl;
        });
    }

    findOptimalQuality(canvas, format, targetSizeKB) {
        const targetSize = targetSizeKB * 1024; // Convert to bytes
        let minQuality = 0.1;
        let maxQuality = 1.0;
        let bestDataUrl = canvas.toDataURL(format, maxQuality);

        // Binary search for optimal quality
        for (let i = 0; i < 10; i++) {
            const midQuality = (minQuality + maxQuality) / 2;
            const dataUrl = canvas.toDataURL(format, midQuality);
            const blob = this.dataURLtoBlob(dataUrl);

            if (blob.size <= targetSize) {
                bestDataUrl = dataUrl;
                minQuality = midQuality;
            } else {
                maxQuality = midQuality;
            }

            if (Math.abs(blob.size - targetSize) < targetSize * 0.05) {
                break; // Within 5% of target
            }
        }

        return bestDataUrl;
    }

    dataURLtoBlob(dataUrl) {
        const arr = dataUrl.split(',');
        const mime = arr[0].match(/:(.*?);/)[1];
        const bstr = atob(arr[1]);
        let n = bstr.length;
        const u8arr = new Uint8Array(n);
        
        while (n--) {
            u8arr[n] = bstr.charCodeAt(n);
        }
        
        return new Blob([u8arr], { type: mime });
    }

    showProcessingSection() {
        document.getElementById('processingSection').style.display = 'block';
        document.getElementById('processingSection').scrollIntoView({ behavior: 'smooth' });
    }

    updateProgress(processed, total) {
        const percentage = Math.round((processed / total) * 100);
        document.getElementById('progressFill').style.width = percentage + '%';
        document.getElementById('progressText').textContent = percentage + '%';
    }

    showResults() {
        document.getElementById('processingSection').style.display = 'none';
        
        // Calculate statistics
        const totalOriginalSize = this.processedImages.reduce((sum, img) => sum + img.originalSize, 0);
        const totalProcessedSize = this.processedImages.reduce((sum, img) => sum + img.processedSize, 0);
        const overallCompression = ((totalOriginalSize - totalProcessedSize) / totalOriginalSize * 100).toFixed(1);

        // Update results display
        document.getElementById('processedCount').textContent = this.processedImages.length;
        document.getElementById('compressionRatio').textContent = overallCompression + '%';
        document.getElementById('finalSize').textContent = this.formatFileSize(totalProcessedSize);

        document.getElementById('resultsSection').style.display = 'block';
        document.getElementById('resultsSection').scrollIntoView({ behavior: 'smooth' });
    }

    async downloadZip() {
        if (this.processedImages.length === 0) return;

        this.showLoadingOverlay('Creating ZIP file...');

        const zip = new JSZip();
        const timestamp = new Date().toISOString().slice(0, 19).replace(/:/g, '-');
        
        this.processedImages.forEach((processedImage, index) => {
            const originalName = processedImage.originalData.name;
            const extension = this.getFileExtension(processedImage.outputFormat);
            const nameWithoutExt = originalName.substring(0, originalName.lastIndexOf('.'));
            
            // Use original name with new extension if format changed, otherwise keep original name
            const originalExt = originalName.substring(originalName.lastIndexOf('.') + 1).toLowerCase();
            const newExt = extension.toLowerCase();
            const fileName = originalExt === newExt ? originalName : `${nameWithoutExt}.${extension}`;
            
            zip.file(fileName, processedImage.processedBlob);
        });

        try {
            const content = await zip.generateAsync({ type: 'blob' });
            const url = URL.createObjectURL(content);
            const a = document.createElement('a');
            a.href = url;
            a.download = `compressed_images_${timestamp}.zip`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
        } catch (error) {
            console.error('Error creating ZIP file:', error);
            this.showNotification('Error creating ZIP file. Please try again.', 'error');
        } finally {
            this.hideLoadingOverlay();
        }
    }

    getFileExtension(mimeType) {
        const extensions = {
            'image/jpeg': 'jpg',
            'image/png': 'png',
            'image/webp': 'webp',
            'image/gif': 'gif'
        };
        return extensions[mimeType] || 'jpg';
    }

    startOver() {
        this.uploadedFiles = [];
        this.processedImages = [];
        this.selectedImages.clear();
        this.isProcessing = false;

        // Hide all sections except upload
        document.getElementById('controlsSection').style.display = 'none';
        document.getElementById('previewSection').style.display = 'none';
        document.getElementById('processingSection').style.display = 'none';
        document.getElementById('resultsSection').style.display = 'none';

        // Reset form controls
        document.getElementById('fileInput').value = '';
        document.getElementById('qualityRange').value = 80;
        document.getElementById('targetSize').value = '';
        document.getElementById('formatSelect').value = 'original';
        document.getElementById('resizeOption').value = 'none';
        
        this.updateQualityDisplay();
        this.handleResizeOptionChange();

        // Scroll to top
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    formatFileSize(bytes) {
        if (bytes === 0) return '0 B';
        const k = 1024;
        const sizes = ['B', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
    }

    showLoadingOverlay(message) {
        const overlay = document.getElementById('loadingOverlay');
        const messageElement = overlay.querySelector('p');
        messageElement.textContent = message;
        overlay.style.display = 'flex';
    }

    hideLoadingOverlay() {
        document.getElementById('loadingOverlay').style.display = 'none';
    }

    showNotification(message, type = 'info') {
        // Create a simple notification system
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.textContent = message;
        
        let backgroundColor;
        switch(type) {
            case 'error':
                backgroundColor = '#e53e3e';
                break;
            case 'warning':
                backgroundColor = '#f59e0b';
                break;
            case 'success':
                backgroundColor = '#38a169';
                break;
            default:
                backgroundColor = '#3182ce';
        }
        
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 15px 20px;
            background: ${backgroundColor};
            color: white;
            border-radius: 12px;
            font-weight: 600;
            z-index: 1001;
            box-shadow: 0 8px 25px rgba(0,0,0,0.15);
            transform: translateX(400px);
            transition: transform 0.3s ease;
            max-width: 350px;
            word-wrap: break-word;
        `;

        document.body.appendChild(notification);

        // Animate in
        setTimeout(() => {
            notification.style.transform = 'translateX(0)';
        }, 10);

        // Remove after delay
        setTimeout(() => {
            notification.style.transform = 'translateX(400px)';
            setTimeout(() => {
                if (document.body.contains(notification)) {
                    document.body.removeChild(notification);
                }
            }, 300);
        }, 4000);
    }

    debounce(func, wait) {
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

    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    updatePreviewQuality() {
        // This could be implemented to show real-time quality preview
        // For performance reasons, we'll skip this in this implementation
        console.log('Quality preview update requested');
    }

    // New methods for enhanced functionality

    applyPreset(presetType) {
        const preset = this.presets[presetType];
        if (!preset) return;

        // Update UI with preset values
        document.getElementById('qualityRange').value = preset.quality;
        document.getElementById('targetSize').value = preset.targetSize || '';
        document.getElementById('formatSelect').value = preset.format;
        document.getElementById('resizeOption').value = preset.resize;

        if (preset.resize === 'percentage') {
            document.getElementById('resizePercent').value = preset.resizePercent || 100;
        } else if (preset.resize === 'dimensions' && preset.width) {
            document.getElementById('resizeWidth').value = preset.width;
            document.getElementById('resizeHeight').value = preset.height || preset.width;
        }

        // Update UI display
        this.updateQualityDisplay();
        this.handleResizeOptionChange();
        this.updatePreviewEstimates();

        // Update preset button states
        document.querySelectorAll('.preset-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`[data-preset="${presetType}"]`).classList.add('active');

        this.showNotification(`Applied ${presetType} preset settings`, 'success');
    }

    generateRecommendation() {
        if (this.uploadedFiles.length === 0) return;

        const totalSize = this.uploadedFiles.reduce((sum, img) => sum + img.size, 0);
        const averageSize = totalSize / this.uploadedFiles.length;
        const hasLargeImages = this.uploadedFiles.some(img => img.size > 2 * 1024 * 1024); // 2MB
        const hasHighRes = this.uploadedFiles.some(img => img.width > 2000 || img.height > 2000);

        let recommendation = '';
        let recommendedPreset = '';

        if (averageSize > 5 * 1024 * 1024) { // > 5MB average
            recommendation = 'Your images are quite large. Consider using Email Friendly preset for maximum compression.';
            recommendedPreset = 'email';
        } else if (hasHighRes && hasLargeImages) {
            recommendation = 'High resolution images detected. Web Images preset will optimize them perfectly for online use.';
            recommendedPreset = 'web';
        } else if (this.uploadedFiles.some(img => img.width === img.height)) {
            recommendation = 'Square images detected! Social Media preset is perfect for Instagram and Facebook.';
            recommendedPreset = 'social';
        } else if (averageSize > 1024 * 1024 && !hasHighRes) {
            recommendation = 'Medium-sized images. Web Images preset will give you the best balance of quality and size.';
            recommendedPreset = 'web';
        } else {
            recommendation = 'Your images look good for web use. Try the Web Images preset for optimal results.';
            recommendedPreset = 'web';
        }

        this.currentRecommendation = recommendedPreset;
        document.getElementById('recommendationText').textContent = recommendation;
        document.getElementById('recommendationsSection').style.display = 'block';
    }

    applyCurrentRecommendation() {
        if (this.currentRecommendation) {
            this.applyPreset(this.currentRecommendation);
        }
    }

    updateImageStats() {
        const totalSize = this.uploadedFiles.reduce((sum, img) => sum + img.size, 0);
        const currentQuality = parseInt(document.getElementById('qualityRange').value);
        
        // Calculate total estimated final size
        let totalEstimatedSize = 0;
        this.uploadedFiles.forEach(imageData => {
            const finalSizeString = this.estimateFinalSize(imageData);
            // Parse the size back to bytes for calculation
            const finalSizeBytes = this.parseSizeString(finalSizeString);
            totalEstimatedSize += finalSizeBytes;
        });
        
        const actualSavings = totalSize > 0 ? Math.round(((totalSize - totalEstimatedSize) / totalSize) * 100) : 0;

        document.getElementById('totalImages').textContent = this.uploadedFiles.length;
        document.getElementById('totalSize').textContent = this.formatFileSize(totalSize);
        document.getElementById('estimatedSavings').textContent = Math.max(0, actualSavings) + '%';
        
        // Update estimated final size in stats if element exists
        const finalSizeElement = document.getElementById('estimatedFinalSize');
        if (finalSizeElement) {
            finalSizeElement.textContent = this.formatFileSize(totalEstimatedSize);
        }
    }

    parseSizeString(sizeString) {
        const units = { 'B': 1, 'KB': 1024, 'MB': 1024 * 1024, 'GB': 1024 * 1024 * 1024 };
        const match = sizeString.match(/^([\d.]+)\s*([A-Z]+)$/);
        if (match) {
            const value = parseFloat(match[1]);
            const unit = match[2];
            return Math.round(value * (units[unit] || 1));
        }
        return 0;
    }

    estimateCompression(imageData) {
        const currentQuality = parseInt(document.getElementById('qualityRange').value) || 80;
        const targetSize = parseInt(document.getElementById('targetSize').value);
        
        if (targetSize) {
            const targetSizeBytes = targetSize * 1024;
            const compressionRatio = Math.min(95, Math.max(10, 
                ((imageData.size - targetSizeBytes) / imageData.size) * 100
            ));
            return Math.round(compressionRatio);
        } else {
            // Estimate based on quality
            const baseCompression = (100 - currentQuality) * 0.8;
            return Math.round(Math.min(90, Math.max(5, baseCompression + 15)));
        }
    }

    estimateFinalSize(imageData) {
        const currentQuality = parseInt(document.getElementById('qualityRange').value) || 80;
        const targetSize = parseInt(document.getElementById('targetSize').value);
        const resizeOption = document.getElementById('resizeOption').value;
        const resizePercent = parseInt(document.getElementById('resizePercent').value) || 100;
        const resizeWidth = parseInt(document.getElementById('resizeWidth').value);
        const resizeHeight = parseInt(document.getElementById('resizeHeight').value);
        
        let estimatedSize = imageData.size;
        
        // Apply resize reduction first
        if (resizeOption === 'percentage' && resizePercent !== 100) {
            const sizeReduction = (resizePercent / 100) ** 2; // Area reduction
            estimatedSize = estimatedSize * sizeReduction;
        } else if (resizeOption === 'dimensions' && resizeWidth && resizeHeight) {
            const originalArea = imageData.width * imageData.height;
            const newArea = resizeWidth * resizeHeight;
            const sizeReduction = newArea / originalArea;
            estimatedSize = estimatedSize * sizeReduction;
        }
        
        // Apply compression
        if (targetSize) {
            estimatedSize = Math.min(estimatedSize, targetSize * 1024);
        } else {
            // Quality-based compression estimation
            const compressionFactor = this.getCompressionFactor(currentQuality);
            estimatedSize = estimatedSize * compressionFactor;
        }
        
        return this.formatFileSize(Math.round(estimatedSize));
    }

    getCompressionFactor(quality) {
        // Compression factors based on quality (empirically determined)
        if (quality >= 95) return 0.85;
        if (quality >= 90) return 0.70;
        if (quality >= 80) return 0.55;
        if (quality >= 70) return 0.45;
        if (quality >= 60) return 0.35;
        if (quality >= 50) return 0.28;
        if (quality >= 40) return 0.22;
        if (quality >= 30) return 0.18;
        if (quality >= 20) return 0.15;
        return 0.12;
    }

    setViewMode(mode) {
        this.viewMode = mode;
        const previewGrid = document.getElementById('previewGrid');
        
        if (mode === 'list') {
            previewGrid.style.gridTemplateColumns = '1fr';
            document.getElementById('listViewBtn').classList.add('active');
            document.getElementById('gridViewBtn').classList.remove('active');
        } else {
            previewGrid.style.gridTemplateColumns = 'repeat(auto-fill, minmax(250px, 1fr))';
            document.getElementById('gridViewBtn').classList.add('active');
            document.getElementById('listViewBtn').classList.remove('active');
        }
    }

    updatePreviewEstimates() {
        // Update all preview items with new estimates
        this.uploadedFiles.forEach(imageData => {
            const previewItem = document.querySelector(`[data-id="${imageData.id}"]`);
            if (previewItem) {
                const savingsBadge = previewItem.querySelector('.savings-badge');
                const finalSizeBadge = previewItem.querySelector('.final-size-badge');
                
                if (savingsBadge && finalSizeBadge) {
                    const estimatedSaving = this.estimateCompression(imageData);
                    const finalSize = this.estimateFinalSize(imageData);
                    
                    savingsBadge.innerHTML = `
                        <i class="fas fa-arrow-down"></i>
                        ~${estimatedSaving}% smaller
                    `;
                    
                    finalSizeBadge.innerHTML = `
                        <i class="fas fa-file-archive"></i>
                        ${finalSize}
                    `;
                }
            }
        });
        
        // Also update the image stats
        this.updateImageStats();
    }

    // Enhanced file naming for downloads
    getProcessedFileName(originalName, settings) {
        const nameWithoutExt = originalName.substring(0, originalName.lastIndexOf('.'));
        const extension = this.getFileExtension(settings.outputFormat || 'image/jpeg');
        
        // Keep original name, just change extension if needed
        return `${nameWithoutExt}.${extension}`;
    }
}

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.imageManager = new ImageQualityManager();
    
    // Initialize quality display
    imageManager.updateQualityDisplay();
    
    // Setup resize option change handler
    imageManager.handleResizeOptionChange();
});

// Export for global access
window.ImageQualityManager = ImageQualityManager;