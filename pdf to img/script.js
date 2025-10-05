// PDF.js worker configuration
pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

class PDFToImageConverter {
    constructor() {
        this.currentPDF = null;
        this.pdfFiles = []; // Array to store multiple PDF files
        this.convertedImages = [];
        this.pdfDocument = null;
        this.startTime = null;
        this.processingStats = {
            totalPages: 0,
            processedPages: 0,
            estimatedTimePerPage: 0,
            totalFiles: 0,
            processedFiles: 0
        };
        this.batchMode = false;
        this.isConverting = false;
        this.shouldCancel = false;
        this.canvases = []; // Track canvases for cleanup
        this.maxConcurrentPages = 3; // Limit concurrent processing
        this.initializeElements();
        this.attachEventListeners();
    }

    initializeElements() {
        // Upload elements
        this.uploadArea = document.getElementById('uploadArea');
        this.pdfInput = document.getElementById('pdfInput');
        this.browseBtn = document.getElementById('browseBtn');
        this.fileInfo = document.getElementById('fileInfo');
        this.fileName = document.getElementById('fileName');
        this.fileSize = document.getElementById('fileSize');
        this.removeBtn = document.getElementById('removeBtn');

        // Multiple files elements
        this.multipleFilesSection = document.getElementById('multipleFilesSection');
        this.fileCount = document.getElementById('fileCount');
        this.filesList = document.getElementById('filesList');
        this.clearAllBtn = document.getElementById('clearAllBtn');
        this.batchSummary = document.getElementById('batchSummary');
        this.totalPagesSpan = document.getElementById('totalPages');
        this.totalSizeSpan = document.getElementById('totalSize');
        this.estimatedImagesSpan = document.getElementById('estimatedImages');

        // Control elements
        this.controlsSection = document.getElementById('controlsSection');
        this.pdfPreview = document.getElementById('pdfPreview');
        this.pdfPages = document.getElementById('pdfPages');
        this.pdfSize = document.getElementById('pdfSize');
        this.pdfName = document.getElementById('pdfName');
        this.imageFormat = document.getElementById('imageFormat');
        this.imageQuality = document.getElementById('imageQuality');
        this.pageRange = document.getElementById('pageRange');
        this.customPages = document.getElementById('customPages');
        this.customRangeGroup = document.getElementById('customRangeGroup');
        this.compressionLevel = document.getElementById('compressionLevel');
        this.outputSize = document.getElementById('outputSize');
        this.convertBtn = document.getElementById('convertBtn');
        this.cancelBtn = document.getElementById('cancelBtn');
        this.estimatedTime = document.getElementById('estimatedTime');
        this.timeEstimate = document.getElementById('timeEstimate');

        // Progress elements
        this.progressSection = document.getElementById('progressSection');
        this.progressFill = document.getElementById('progressFill');
        this.progressText = document.getElementById('progressText');
        this.progressPercentage = document.getElementById('progressPercentage');
        this.currentPage = document.getElementById('currentPage');
        this.totalPages = document.getElementById('totalPages');
        this.elapsedTime = document.getElementById('elapsedTime');
        this.remainingTime = document.getElementById('remainingTime');
        this.currentPagePreview = document.getElementById('currentPagePreview');
        this.previewCanvas = document.getElementById('previewCanvas');

        // Results elements
        this.resultsSection = document.getElementById('resultsSection');
        this.imagesGrid = document.getElementById('imagesGrid');
        this.downloadZipBtn = document.getElementById('downloadZipBtn');
        this.newConversionBtn = document.getElementById('newConversionBtn');
    }

    attachEventListeners() {
        // File upload events
        this.browseBtn.addEventListener('click', () => this.pdfInput.click());
        this.uploadArea.addEventListener('click', () => this.pdfInput.click());
        this.pdfInput.addEventListener('change', (e) => this.handleFileSelect(e));
        
        // Drag and drop events
        this.uploadArea.addEventListener('dragover', (e) => this.handleDragOver(e));
        this.uploadArea.addEventListener('dragleave', (e) => this.handleDragLeave(e));
        this.uploadArea.addEventListener('drop', (e) => this.handleDrop(e));

        // Control events
        this.removeBtn.addEventListener('click', () => this.removeFile());
        this.clearAllBtn.addEventListener('click', () => this.clearAllFiles());
        this.convertBtn.addEventListener('click', () => this.startConversion());
        if (this.cancelBtn) {
            this.cancelBtn.addEventListener('click', () => this.cancelConversion());
        }
        this.downloadZipBtn.addEventListener('click', () => this.downloadAllAsZip());
        this.newConversionBtn.addEventListener('click', () => this.resetConverter());
        
        // Add keyboard navigation
        document.addEventListener('keydown', (e) => this.handleKeyboardShortcuts(e));

        // New control events
        this.pageRange.addEventListener('change', () => this.handlePageRangeChange());
        this.imageFormat.addEventListener('change', () => this.updateEstimatedTime());
        this.imageQuality.addEventListener('change', () => this.updateEstimatedTime());
        this.compressionLevel.addEventListener('change', () => this.handleCompressionChange());

        // Auto-optimization
        this.imageFormat.addEventListener('change', () => this.autoOptimizeSettings());
    }

    handleDragOver(e) {
        e.preventDefault();
        this.uploadArea.classList.add('dragover');
    }

    handleDragLeave(e) {
        e.preventDefault();
        this.uploadArea.classList.remove('dragover');
    }

    handleDrop(e) {
        e.preventDefault();
        this.uploadArea.classList.remove('dragover');
        
        const files = Array.from(e.dataTransfer.files);
        const pdfFiles = files.filter(file => file.type === 'application/pdf');
        const invalidFiles = files.length - pdfFiles.length;

        if (invalidFiles > 0) {
            this.showError(`${invalidFiles} invalid file(s) skipped. Only PDF files are supported.`);
        }

        if (pdfFiles.length === 0) {
            this.showError('Please drop valid PDF files.');
            return;
        }

        if (pdfFiles.length === 1) {
            this.processFile(pdfFiles[0]);
        } else {
            this.processMultipleFiles(pdfFiles);
        }
    }

    handleFileSelect(e) {
        const files = Array.from(e.target.files);
        if (files.length === 0) return;

        // Filter PDF files
        const pdfFiles = files.filter(file => file.type === 'application/pdf');
        const invalidFiles = files.length - pdfFiles.length;

        if (invalidFiles > 0) {
            this.showError(`${invalidFiles} invalid file(s) skipped. Only PDF files are supported.`);
        }

        if (pdfFiles.length === 0) {
            this.showError('Please select valid PDF files.');
            return;
        }

        if (pdfFiles.length === 1) {
            // Single file mode
            this.processFile(pdfFiles[0]);
        } else {
            // Multiple files mode
            this.processMultipleFiles(pdfFiles);
        }
    }

    async processFile(file) {
        // Check file size (50MB limit)
        const maxSize = 50 * 1024 * 1024; // 50MB in bytes
        if (file.size > maxSize) {
            this.showError('File size exceeds 50MB limit. Please choose a smaller file.');
            return;
        }

        try {
            this.currentPDF = file;
            this.batchMode = false;
            this.showFileInfo(file);
            
            // Load PDF to get page count and other info
            const arrayBuffer = await this.readFileAsArrayBuffer(file);
            this.pdfDocument = await pdfjsLib.getDocument(arrayBuffer).promise;
            
            await this.showPdfPreview();
            this.controlsSection.style.display = 'block';
            this.autoOptimizeSettings();
            this.updateEstimatedTime();
            
        } catch (error) {
            console.error('Error processing PDF:', error);
            this.showError('Error loading PDF: ' + error.message);
        }
    }

    async processMultipleFiles(files) {
        this.batchMode = true;
        this.pdfFiles = [];
        
        // Hide single file info, show multiple files section
        this.fileInfo.style.display = 'none';
        this.uploadArea.style.display = 'none';
        this.multipleFilesSection.style.display = 'block';

        for (const file of files) {
            if (file.size > 50 * 1024 * 1024) {
                this.showError(`File "${file.name}" exceeds 50MB limit and was skipped.`);
                continue;
            }

            try {
                const arrayBuffer = await this.readFileAsArrayBuffer(file);
                const pdfDoc = await pdfjsLib.getDocument(arrayBuffer).promise;
                
                const fileData = {
                    file: file,
                    document: pdfDoc,
                    pages: pdfDoc.numPages,
                    size: file.size,
                    id: Date.now() + Math.random()
                };

                this.pdfFiles.push(fileData);
                this.addFileToList(fileData);
                
            } catch (error) {
                console.error(`Error loading ${file.name}:`, error);
                this.showError(`Error loading "${file.name}": ${error.message}`);
            }
        }

        this.updateBatchSummary();
        this.controlsSection.style.display = 'block';
        this.autoOptimizeSettings();
        this.updateEstimatedTime();
    }

    addFileToList(fileData) {
        const fileItem = document.createElement('div');
        fileItem.className = 'file-item';
        fileItem.dataset.id = fileData.id;

        fileItem.innerHTML = `
            <div class="file-item-header">
                <div class="file-item-name">${fileData.file.name}</div>
                <button class="file-item-remove" onclick="converter.removeFileFromBatch('${fileData.id}')">&times;</button>
            </div>
            <div class="file-item-details">
                <div class="file-item-detail">${fileData.pages} pages</div>
                <div class="file-item-detail">${this.formatFileSize(fileData.size)}</div>
            </div>
        `;

        this.filesList.appendChild(fileItem);
        this.fileCount.textContent = this.pdfFiles.length;
    }

    removeFileFromBatch(fileId) {
        this.pdfFiles = this.pdfFiles.filter(f => f.id !== fileId);
        const fileItem = document.querySelector(`[data-id="${fileId}"]`);
        if (fileItem) {
            fileItem.remove();
        }
        
        this.fileCount.textContent = this.pdfFiles.length;
        this.updateBatchSummary();

        if (this.pdfFiles.length === 0) {
            this.clearAllFiles();
        }
    }

    clearAllFiles() {
        this.pdfFiles = [];
        this.filesList.innerHTML = '';
        this.fileCount.textContent = '0';
        this.multipleFilesSection.style.display = 'none';
        this.controlsSection.style.display = 'none';
        this.uploadArea.style.display = 'block';
        this.batchMode = false;
    }

    updateBatchSummary() {
        const totalPages = this.pdfFiles.reduce((sum, file) => sum + file.pages, 0);
        const totalSize = this.pdfFiles.reduce((sum, file) => sum + file.size, 0);
        const selectedPages = this.batchMode ? totalPages : this.getSelectedPages().length;

        this.totalPagesSpan.textContent = `Total Pages: ${totalPages}`;
        this.totalSizeSpan.textContent = `Total Size: ${this.formatFileSize(totalSize)}`;
        this.estimatedImagesSpan.textContent = `Estimated Images: ${selectedPages}`;
    }

    autoOptimizeSettings() {
        if (this.compressionLevel.value !== 'auto') return;

        const format = this.imageFormat.value;
        const quality = parseFloat(this.imageQuality.value);
        let recommendedCompression = 'medium';

        // Auto-select compression based on format and quality
        if (format === 'png') {
            recommendedCompression = 'low'; // PNG is already efficient
        } else if (format === 'jpeg') {
            if (quality <= 1.5) {
                recommendedCompression = 'high'; // Lower quality can handle more compression
            } else if (quality >= 2.5) {
                recommendedCompression = 'low'; // Higher quality needs less compression
            } else {
                recommendedCompression = 'medium';
            }
        } else if (format === 'webp') {
            recommendedCompression = 'medium'; // WebP is naturally efficient
        }

        // Update UI to show auto-selected option
        const compressionText = this.compressionLevel.options[0];
        compressionText.textContent = `Auto (${recommendedCompression.charAt(0).toUpperCase() + recommendedCompression.slice(1)} Selected)`;
    }

    handleCompressionChange() {
        this.updateEstimatedTime();
        if (this.compressionLevel.value === 'auto') {
            this.autoOptimizeSettings();
        }
    }

    async showPdfPreview() {
        const pageCount = this.pdfDocument.numPages;
        
        this.pdfPages.textContent = `Pages: ${pageCount}`;
        this.pdfSize.textContent = `Size: ${this.formatFileSize(this.currentPDF.size)}`;
        this.pdfName.textContent = `Name: ${this.currentPDF.name}`;
        
        this.pdfPreview.style.display = 'block';
        this.processingStats.totalPages = pageCount;
    }

    handlePageRangeChange() {
        const isCustom = this.pageRange.value === 'custom';
        this.customRangeGroup.style.display = isCustom ? 'block' : 'none';
        this.updateEstimatedTime();
    }

    getSelectedPages() {
        if (!this.pdfDocument) return [];
        
        const totalPages = this.pdfDocument.numPages;
        const range = this.pageRange.value;
        
        switch (range) {
            case 'all':
                return Array.from({ length: totalPages }, (_, i) => i + 1);
            case 'first':
                return [1];
            case 'last':
                return [totalPages];
            case 'custom':
                return this.parseCustomRange(this.customPages.value, totalPages);
            default:
                return [];
        }
    }

    parseCustomRange(rangeStr, maxPage) {
        if (!rangeStr.trim()) {
            this.showError('Please enter a page range (e.g., "1-3, 5, 7-9")');
            return [];
        }
        
        const pages = new Set();
        const parts = rangeStr.split(',');
        const invalidParts = [];
        
        for (const part of parts) {
            const trimmed = part.trim();
            if (trimmed.includes('-')) {
                const [start, end] = trimmed.split('-').map(n => parseInt(n.trim()));
                if (!start || !end || isNaN(start) || isNaN(end)) {
                    invalidParts.push(part);
                    continue;
                }
                if (start > end) {
                    this.showError(`Invalid range "${part}": start page must be less than end page`);
                    continue;
                }
                if (start < 1 || end > maxPage) {
                    this.showError(`Range "${part}" is outside valid pages (1-${maxPage})`);
                    continue;
                }
                for (let i = start; i <= end; i++) {
                    pages.add(i);
                }
            } else {
                const pageNum = parseInt(trimmed);
                if (isNaN(pageNum)) {
                    invalidParts.push(part);
                    continue;
                }
                if (pageNum < 1 || pageNum > maxPage) {
                    this.showError(`Page ${pageNum} is outside valid range (1-${maxPage})`);
                    continue;
                }
                pages.add(pageNum);
            }
        }
        
        if (invalidParts.length > 0) {
            this.showError(`Invalid page numbers: ${invalidParts.join(', ')}`);
        }
        
        return Array.from(pages).sort((a, b) => a - b);
    }

    updateEstimatedTime() {
        let totalPages = 0;
        
        if (this.batchMode) {
            // Calculate total pages from all files
            for (const fileData of this.pdfFiles) {
                const pages = this.getBatchSelectedPages(fileData.pages);
                totalPages += pages.length;
            }
            this.updateBatchSummary();
        } else if (this.pdfDocument) {
            const selectedPages = this.getSelectedPages();
            totalPages = selectedPages.length;
        } else {
            return;
        }
        
        const quality = parseFloat(this.imageQuality.value);
        const format = this.imageFormat.value;
        const compression = this.compressionLevel.value;
        
        // Estimate time based on pages, quality, format, and compression
        let baseTimePerPage = 0.5; // Base 0.5 seconds per page
        baseTimePerPage *= quality; // Higher quality takes longer
        
        // Format adjustments
        if (format === 'png') baseTimePerPage *= 1.2; // PNG takes slightly longer
        if (format === 'webp') baseTimePerPage *= 0.8; // WebP is faster
        
        // Compression adjustments
        if (compression === 'none') baseTimePerPage *= 0.9; // No compression is faster
        if (compression === 'high' || compression === 'maximum') baseTimePerPage *= 1.1; // More compression takes longer
        
        // Batch processing overhead
        if (this.batchMode) {
            baseTimePerPage *= 1.1; // Slight overhead for batch processing
        }
        
        const totalTime = totalPages * baseTimePerPage;
        this.timeEstimate.textContent = this.formatTime(totalTime);
        this.estimatedTime.style.display = totalPages > 0 ? 'block' : 'none';
    }

    async startConversion() {
        if (this.isConverting) {
            this.showError('Conversion already in progress. Please wait or cancel current conversion.');
            return;
        }
        
        console.log('Starting conversion...');
        this.isConverting = true;
        this.shouldCancel = false;
        
        try {
            if (this.batchMode) {
                await this.convertMultiplePDFs();
            } else {
                await this.convertSinglePDF();
            }
        } finally {
            this.isConverting = false;
            this.shouldCancel = false;
        }
    }

    async convertSinglePDF() {
        if (!this.pdfDocument) {
            this.showError('No PDF loaded. Please upload a PDF file first.');
            return;
        }

        try {
            this.showProgress();
            this.convertBtn.disabled = true;
            this.convertedImages = [];
            this.cleanupCanvases(); // Clean up previous canvases
            this.startTime = Date.now();

            const selectedPages = this.getSelectedPages();
            if (selectedPages.length === 0) {
                this.showError('Please select valid pages to convert.');
                this.hideProgress();
                this.convertBtn.disabled = false;
                return;
            }

            const settings = this.getConversionSettings();
            this.processingStats.totalPages = selectedPages.length;
            this.processingStats.processedPages = 0;
            this.totalPages.textContent = selectedPages.length;

            await this.processPages(this.pdfDocument, selectedPages, this.currentPDF.name, settings);

            if (this.shouldCancel) {
                this.updateProgress(0, 'Conversion cancelled');
                this.cleanupCanvases();
                return;
            }

            this.updateProgress(100, 'Conversion complete!');
            setTimeout(() => {
                this.hideProgress();
                this.showResults();
            }, 1500);

        } catch (error) {
            console.error('Conversion error:', error);
            this.showError('Error converting PDF: ' + error.message);
            this.hideProgress();
            this.convertBtn.disabled = false;
        }
    }

    async convertMultiplePDFs() {
        if (this.pdfFiles.length === 0) {
            this.showError('No PDF files loaded. Please upload PDF files first.');
            return;
        }

        try {
            this.showProgress();
            this.convertBtn.disabled = true;
            this.convertedImages = [];
            this.cleanupCanvases();
            this.startTime = Date.now();

            const settings = this.getConversionSettings();
            let totalPagesToProcess = 0;
            
            // Calculate total pages across all files
            for (const fileData of this.pdfFiles) {
                const pages = this.getBatchSelectedPages(fileData.pages);
                totalPagesToProcess += pages.length;
            }

            this.processingStats.totalPages = totalPagesToProcess;
            this.processingStats.processedPages = 0;
            this.processingStats.totalFiles = this.pdfFiles.length;
            this.processingStats.processedFiles = 0;
            this.totalPages.textContent = totalPagesToProcess;

            // Process files with chunked processing for better memory management
            const chunkSize = Math.min(this.maxConcurrentPages, 3);
            
            for (let fileIndex = 0; fileIndex < this.pdfFiles.length; fileIndex++) {
                if (this.shouldCancel) {
                    this.cleanupCanvases();
                    return;
                }
                
                const fileData = this.pdfFiles[fileIndex];
                const selectedPages = this.getBatchSelectedPages(fileData.pages);
                
                this.updateProgress(
                    (this.processingStats.processedPages / totalPagesToProcess) * 100,
                    `Processing ${fileData.file.name}... (${fileIndex + 1}/${this.pdfFiles.length})`
                );

                // Process pages in chunks for better memory management
                await this.processPagesChunked(fileData.document, selectedPages, fileData.file.name, settings, chunkSize);
                
                this.processingStats.processedFiles++;
                
                // Force garbage collection hint
                if (window.gc) {
                    window.gc();
                }
            }

            if (this.shouldCancel) {
                this.updateProgress(0, 'Conversion cancelled');
                this.cleanupCanvases();
                return;
            }

            this.updateProgress(100, `Converted ${this.pdfFiles.length} PDF files successfully!`);
            setTimeout(() => {
                this.hideProgress();
                this.showResults();
            }, 1500);

        } catch (error) {
            console.error('Batch conversion error:', error);
            this.showError('Error during batch conversion: ' + error.message);
            this.hideProgress();
            this.convertBtn.disabled = false;
        }
    }

    async processPages(pdfDoc, selectedPages, fileName, settings) {
        for (let i = 0; i < selectedPages.length; i++) {
            if (this.shouldCancel) {
                this.cleanupCanvases();
                return;
            }
            
            const pageNum = selectedPages[i];
            const globalProgress = (this.processingStats.processedPages / this.processingStats.totalPages) * 100;
            
            this.updateProgress(globalProgress, `Processing ${fileName} - Page ${pageNum}...`);
            this.currentPage.textContent = this.processingStats.processedPages + 1;

            try {
                const page = await pdfDoc.getPage(pageNum);
                let viewport = page.getViewport({ scale: settings.scale });

                // Apply size constraints if needed
                if (settings.maxWidth && viewport.width > settings.maxWidth) {
                    const newScale = (settings.maxWidth / viewport.width) * settings.scale;
                    viewport = page.getViewport({ scale: newScale });
                }

                // Create canvas
                const canvas = document.createElement('canvas');
                const context = canvas.getContext('2d');
                canvas.height = viewport.height;
                canvas.width = viewport.width;
                
                // Track canvas for cleanup
                this.canvases.push(canvas);

                // Set high-quality rendering
                context.imageSmoothingEnabled = true;
                context.imageSmoothingQuality = 'high';

                // Render page to canvas
                await page.render({
                    canvasContext: context,
                    viewport: viewport
                }).promise;

                // Check for cancellation after render
                if (this.shouldCancel) {
                    this.cleanupCanvases();
                    return;
                }

                // Show preview of current page
                this.showCurrentPagePreview(canvas);

                // Convert to image with compression
                const imageData = await this.canvasToImage(canvas, settings.format, settings.compression);
                this.convertedImages.push({
                    pageNum: pageNum,
                    originalPageNum: this.processingStats.processedPages + 1,
                    dataURL: imageData,
                    canvas: canvas,
                    format: settings.format,
                    width: canvas.width,
                    height: canvas.height,
                    fileName: fileName
                });

                this.processingStats.processedPages++;
                this.updateTimeEstimates();

                // Clean up page object to free memory
                page.cleanup && page.cleanup();
                
                // Small delay to prevent UI blocking and allow cancellation
                await new Promise(resolve => setTimeout(resolve, 10));
                
            } catch (error) {
                console.error(`Error processing page ${pageNum}:`, error);
                this.showError(`Failed to process page ${pageNum}: ${error.message}`);
                // Continue with next page instead of failing completely
            }
        }
    }

    getConversionSettings() {
        const scale = parseFloat(this.imageQuality.value);
        const format = this.imageFormat.value;
        let compression = this.compressionLevel.value;
        const maxWidth = this.outputSize.value === 'original' ? null : parseInt(this.outputSize.value);

        // Handle auto compression
        if (compression === 'auto') {
            if (format === 'png') {
                compression = 'low';
            } else if (format === 'jpeg') {
                compression = scale <= 1.5 ? 'high' : scale >= 2.5 ? 'low' : 'medium';
            } else if (format === 'webp') {
                compression = 'medium';
            }
        }

        return { scale, format, compression, maxWidth };
    }

    getBatchSelectedPages(totalPages) {
        const range = this.pageRange.value;
        
        switch (range) {
            case 'all':
                return Array.from({ length: totalPages }, (_, i) => i + 1);
            case 'first':
                return [1];
            case 'last':
                return [totalPages];
            case 'custom':
                return this.parseCustomRange(this.customPages.value, totalPages);
            default:
                return Array.from({ length: totalPages }, (_, i) => i + 1);
        }
    }

    async processPagesChunked(pdfDoc, selectedPages, fileName, settings, chunkSize = 3) {
        // Process pages in chunks to manage memory usage
        for (let i = 0; i < selectedPages.length; i += chunkSize) {
            if (this.shouldCancel) {
                return;
            }
            
            const chunk = selectedPages.slice(i, i + chunkSize);
            const promises = chunk.map(async (pageNum) => {
                try {
                    return await this.processPageSafely(pdfDoc, pageNum, fileName, settings);
                } catch (error) {
                    console.error(`Error processing page ${pageNum}:`, error);
                    this.showError(`Failed to process page ${pageNum}: ${error.message}`);
                    return null;
                }
            });
            
            const results = await Promise.allSettled(promises);
            
            results.forEach((result, index) => {
                if (result.status === 'fulfilled' && result.value) {
                    this.convertedImages.push(result.value);
                }
                this.processingStats.processedPages++;
            });
            
            this.updateTimeEstimates();
            
            // Clean up memory between chunks
            if (i % (chunkSize * 2) === 0) {
                await new Promise(resolve => setTimeout(resolve, 50));
            }
        }
    }

    async processPageSafely(pdfDoc, pageNum, fileName, settings) {
        if (this.shouldCancel) {
            return null;
        }
        
        const globalProgress = (this.processingStats.processedPages / this.processingStats.totalPages) * 100;
        this.updateProgress(globalProgress, `Processing ${fileName} - Page ${pageNum}...`);
        this.currentPage.textContent = this.processingStats.processedPages + 1;

        const page = await pdfDoc.getPage(pageNum);
        let viewport = page.getViewport({ scale: settings.scale });

        // Apply size constraints if needed
        if (settings.maxWidth && viewport.width > settings.maxWidth) {
            const newScale = (settings.maxWidth / viewport.width) * settings.scale;
            viewport = page.getViewport({ scale: newScale });
        }

        // Create canvas
        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d');
        canvas.height = viewport.height;
        canvas.width = viewport.width;
        
        // Track canvas for cleanup
        this.canvases.push(canvas);

        // Set high-quality rendering
        context.imageSmoothingEnabled = true;
        context.imageSmoothingQuality = 'high';

        // Render page to canvas
        await page.render({
            canvasContext: context,
            viewport: viewport
        }).promise;

        if (this.shouldCancel) {
            return null;
        }

        // Show preview of current page
        this.showCurrentPagePreview(canvas);

        // Convert to image with compression
        const imageData = await this.canvasToImage(canvas, settings.format, settings.compression);
        
        // Clean up page object to free memory
        page.cleanup && page.cleanup();
        
        return {
            pageNum: pageNum,
            originalPageNum: this.processingStats.processedPages + 1,
            dataURL: imageData,
            canvas: canvas,
            format: settings.format,
            width: canvas.width,
            height: canvas.height,
            fileName: fileName
        };
    }

    showCurrentPagePreview(canvas) {
        const ctx = this.previewCanvas.getContext('2d');
        const previewWidth = 200;
        const previewHeight = 250;
        
        // Calculate scale to fit preview
        const scaleX = previewWidth / canvas.width;
        const scaleY = previewHeight / canvas.height;
        const scale = Math.min(scaleX, scaleY);
        
        const drawWidth = canvas.width * scale;
        const drawHeight = canvas.height * scale;
        const offsetX = (previewWidth - drawWidth) / 2;
        const offsetY = (previewHeight - drawHeight) / 2;
        
        ctx.clearRect(0, 0, previewWidth, previewHeight);
        ctx.drawImage(canvas, offsetX, offsetY, drawWidth, drawHeight);
        
        this.currentPagePreview.style.display = 'block';
    }

    updateTimeEstimates() {
        const elapsed = (Date.now() - this.startTime) / 1000;
        const processedPages = this.processingStats.processedPages;
        const totalPages = this.processingStats.totalPages;
        const remainingPages = totalPages - processedPages;
        
        this.elapsedTime.textContent = this.formatTime(elapsed);
        
        if (processedPages > 0) {
            const timePerPage = elapsed / processedPages;
            this.processingStats.estimatedTimePerPage = timePerPage;
            const estimatedRemaining = timePerPage * remainingPages;
            this.remainingTime.textContent = this.formatTime(estimatedRemaining);
            
            // Calculate processing speed
            const pagesPerSecond = processedPages / elapsed;
            const speedText = pagesPerSecond < 1 
                ? `${(elapsed / processedPages).toFixed(1)}s/page`
                : `${pagesPerSecond.toFixed(1)} pages/s`;
            
            // Update speed indicator if element exists
            const speedElement = document.getElementById('processingSpeed');
            if (speedElement) {
                speedElement.textContent = speedText;
            }
        } else {
            this.remainingTime.textContent = '-';
        }
    }

    readFileAsArrayBuffer(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result);
            reader.onerror = reject;
            reader.readAsArrayBuffer(file);
        });
    }

    async canvasToImage(canvas, format, compression = 'medium') {
        let mimeType, quality;
        
        switch (format) {
            case 'png':
                mimeType = 'image/png';
                quality = undefined; // PNG doesn't use quality parameter
                break;
            case 'jpeg':
                mimeType = 'image/jpeg';
                break;
            case 'webp':
                mimeType = 'image/webp';
                break;
            default:
                mimeType = 'image/png';
        }
        
        // Set quality based on compression level (for JPEG and WebP)
        if (format !== 'png') {
            switch (compression) {
                case 'none': quality = 1.0; break;
                case 'low': quality = 0.95; break;
                case 'medium': quality = 0.85; break;
                case 'high': quality = 0.75; break;
                case 'maximum': quality = 0.60; break;
                default: quality = 0.85;
            }
        }
        
        return canvas.toDataURL(mimeType, quality);
    }

    showProgress() {
        this.progressSection.style.display = 'block';
        this.controlsSection.style.display = 'none';
        
        // Update UI to show cancel button if available
        if (this.cancelBtn) {
            this.cancelBtn.style.display = 'inline-block';
        }
        this.convertBtn.style.display = 'none';
    }

    updateProgress(percent, text) {
        this.progressFill.style.width = percent + '%';
        this.progressText.textContent = text;
        this.progressPercentage.textContent = Math.round(percent) + '%';
        
        // Animate percentage position
        const fillWidth = this.progressFill.offsetWidth;
        const containerWidth = this.progressFill.parentElement.offsetWidth;
        const percentageWidth = this.progressPercentage.offsetWidth;
        const maxRight = Math.max(0, fillWidth - percentageWidth / 2);
        
        this.progressPercentage.style.right = `${containerWidth - maxRight}px`;
    }

    hideProgress() {
        this.progressSection.style.display = 'none';
        this.convertBtn.disabled = false;
        
        // Restore original button display
        if (this.cancelBtn) {
            this.cancelBtn.style.display = 'none';
        }
        this.convertBtn.style.display = 'inline-block';
    }

    showResults() {
        this.resultsSection.style.display = 'block';
        this.displayImages();
    }

    hideResults() {
        this.resultsSection.style.display = 'none';
        this.imagesGrid.innerHTML = '';
    }

    displayImages() {
        this.imagesGrid.innerHTML = '';
        
        this.convertedImages.forEach((imageData, index) => {
            const imageItem = document.createElement('div');
            imageItem.className = 'image-item';
            
            // Create image element with lazy loading effect
            const img = document.createElement('img');
            img.src = imageData.dataURL;
            img.className = 'image-preview';
            img.alt = `Page ${imageData.pageNum}`;
            img.loading = 'lazy';
            
            // Add load animation
            img.style.opacity = '0';
            img.onload = () => {
                img.style.transition = 'opacity 0.3s ease';
                img.style.opacity = '1';
            };
            
            // Create info section
            const imageInfo = document.createElement('div');
            imageInfo.className = 'image-info';
            
            const pageNumber = document.createElement('span');
            pageNumber.className = 'page-number';
            const pageText = this.batchMode 
                ? `${imageData.fileName} - Page ${imageData.pageNum}`
                : `Page ${imageData.pageNum}`;
            pageNumber.textContent = pageText;
            
            const imageSize = document.createElement('span');
            imageSize.className = 'image-size';
            imageSize.textContent = `${imageData.width} × ${imageData.height}px`;
            
            // Add file size estimate
            const fileSizeEstimate = this.estimateFileSize(imageData.dataURL);
            const fileSize = document.createElement('span');
            fileSize.className = 'file-size';
            fileSize.textContent = fileSizeEstimate;
            
            imageInfo.appendChild(pageNumber);
            imageInfo.appendChild(imageSize);
            imageInfo.appendChild(fileSize);
            
            // Create action buttons
            const actionButtons = document.createElement('div');
            actionButtons.className = 'action-buttons';
            
            const downloadBtn = document.createElement('button');
            downloadBtn.className = 'download-single-btn';
            downloadBtn.innerHTML = `📥 Download ${imageData.format.toUpperCase()}`;
            downloadBtn.addEventListener('click', () => this.downloadSingleImage(imageData, index));
            
            const previewBtn = document.createElement('button');
            previewBtn.className = 'preview-btn';
            previewBtn.innerHTML = '🔍 Full Size';
            previewBtn.addEventListener('click', () => this.showFullSizePreview(imageData));
            
            actionButtons.appendChild(downloadBtn);
            actionButtons.appendChild(previewBtn);
            
            // Assemble image item
            imageItem.appendChild(img);
            imageItem.appendChild(imageInfo);
            imageItem.appendChild(actionButtons);
            
            this.imagesGrid.appendChild(imageItem);
            
            // Add entrance animation
            setTimeout(() => {
                imageItem.style.transform = 'translateY(0)';
                imageItem.style.opacity = '1';
            }, index * 100);
        });
    }

    estimateFileSize(dataURL) {
        // Rough estimate based on base64 length
        const base64Length = dataURL.split(',')[1].length;
        const bytes = (base64Length * 3) / 4;
        return this.formatFileSize(bytes);
    }

    showFullSizePreview(imageData) {
        // Create modal for full-size preview
        const modal = document.createElement('div');
        modal.className = 'image-modal';
        modal.innerHTML = `
            <div class="modal-backdrop" onclick="this.parentElement.remove()">
                <div class="modal-content" onclick="event.stopPropagation()">
                    <div class="modal-header">
                        <h3>Page ${imageData.pageNum} - Full Size Preview</h3>
                        <button class="modal-close" onclick="this.closest('.image-modal').remove()">×</button>
                    </div>
                    <div class="modal-body">
                        <img src="${imageData.dataURL}" alt="Page ${imageData.pageNum}" style="max-width: 100%; height: auto;" />
                    </div>
                    <div class="modal-footer">
                        <span>${imageData.width} × ${imageData.height}px</span>
                        <button onclick="this.closest('.image-modal').remove()" class="modal-btn">Close</button>
                    </div>
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
        
        // Add modal styles if not already present
        if (!document.getElementById('modal-styles')) {
            const modalStyles = document.createElement('style');
            modalStyles.id = 'modal-styles';
            modalStyles.textContent = `
                .image-modal {
                    position: fixed;
                    top: 0;
                    left: 0;
                    width: 100%;
                    height: 100%;
                    z-index: 10000;
                    background: rgba(0, 0, 0, 0.8);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    padding: 20px;
                    backdrop-filter: blur(5px);
                }
                .modal-content {
                    background: white;
                    border-radius: 16px;
                    max-width: 90vw;
                    max-height: 90vh;
                    overflow: auto;
                    box-shadow: 0 25px 50px rgba(0, 0, 0, 0.3);
                }
                .modal-header {
                    padding: 20px 30px;
                    border-bottom: 1px solid #e2e8f0;
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                }
                .modal-close {
                    background: none;
                    border: none;
                    font-size: 24px;
                    cursor: pointer;
                    color: #718096;
                    padding: 5px;
                    border-radius: 50%;
                    width: 35px;
                    height: 35px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                }
                .modal-close:hover {
                    background: #f7fafc;
                    color: #2d3748;
                }
                .modal-body {
                    padding: 30px;
                    text-align: center;
                }
                .modal-footer {
                    padding: 20px 30px;
                    border-top: 1px solid #e2e8f0;
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                }
                .modal-btn {
                    background: #667eea;
                    color: white;
                    border: none;
                    padding: 10px 20px;
                    border-radius: 8px;
                    cursor: pointer;
                    font-weight: 600;
                }
            `;
            document.head.appendChild(modalStyles);
        }
    }

    showFileInfo(file) {
        this.fileName.textContent = file.name;
        this.fileSize.textContent = this.formatFileSize(file.size);
        this.fileInfo.style.display = 'flex';
        this.uploadArea.style.display = 'none';
    }

    removeFile() {
        this.currentPDF = null;
        this.pdfInput.value = '';
        this.fileInfo.style.display = 'none';
        this.controlsSection.style.display = 'none';
        this.uploadArea.style.display = 'block';
        this.hideResults();
    }

    formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }

    downloadSingleImage(imageData, index) {
        const extension = imageData.format === 'png' ? 'png' : imageData.format === 'webp' ? 'webp' : 'jpg';
        const filename = `${this.getBaseFileName()}_IMG_page_${imageData.pageNum}.${extension}`;
        this.downloadDataURL(imageData.dataURL, filename);
    }

    async downloadAllAsZip() {
        if (this.convertedImages.length === 0) return;

        try {
            this.downloadZipBtn.disabled = true;
            this.downloadZipBtn.innerHTML = '<div class="loading"></div>Creating ZIP...';

            const zip = new JSZip();
            const extension = this.convertedImages[0].format === 'png' ? 'png' : 
                             this.convertedImages[0].format === 'webp' ? 'webp' : 'jpg';
            
            // Add each image to zip
            this.convertedImages.forEach((imageData) => {
                const filename = this.batchMode 
                    ? `${imageData.fileName.replace('.pdf', '')}_IMG_page_${imageData.pageNum}.${extension}`
                    : `IMG_page_${imageData.pageNum}.${extension}`;
                const base64Data = imageData.dataURL.split(',')[1];
                zip.file(filename, base64Data, { base64: true });
            });

            // Generate zip file
            const zipBlob = await zip.generateAsync({ type: 'blob' });
            const zipFilename = this.batchMode 
                ? `batch_converted_IMG.zip`
                : `${this.getBaseFileName()}_IMG.zip`;
            
            // Download zip
            const url = URL.createObjectURL(zipBlob);
            const a = document.createElement('a');
            a.href = url;
            a.download = zipFilename;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);

        } catch (error) {
            console.error('Zip creation error:', error);
            this.showError('Error creating ZIP file: ' + error.message);
        } finally {
            this.downloadZipBtn.disabled = false;
            this.downloadZipBtn.innerHTML = '📦 Download All as ZIP';
        }
    }

    downloadDataURL(dataURL, filename) {
        const a = document.createElement('a');
        a.href = dataURL;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
    }

    getBaseFileName() {
        if (!this.currentPDF) return 'IMG';
        return this.currentPDF.name.replace('.pdf', '').replace(/[^a-zA-Z0-9]/g, '_');
    }

    formatTime(seconds) {
        if (seconds < 60) {
            return `${Math.round(seconds)}s`;
        } else if (seconds < 3600) {
            const minutes = Math.floor(seconds / 60);
            const remainingSeconds = Math.round(seconds % 60);
            return `${minutes}m ${remainingSeconds}s`;
        } else {
            const hours = Math.floor(seconds / 3600);
            const minutes = Math.floor((seconds % 3600) / 60);
            return `${hours}h ${minutes}m`;
        }
    }

    resetConverter() {
        this.removeFile();
        this.clearAllFiles();
        this.convertedImages = [];
        this.pdfDocument = null;
        this.batchMode = false;
        this.hideResults();
        this.hideProgress();
        this.pdfPreview.style.display = 'none';
        this.estimatedTime.style.display = 'none';
        this.currentPagePreview.style.display = 'none';
        this.pageRange.value = 'all';
        this.customRangeGroup.style.display = 'none';
        this.customPages.value = '';
        this.compressionLevel.value = 'auto';
        this.autoOptimizeSettings();
    }

    cancelConversion() {
        if (!this.isConverting) {
            this.showError('No conversion in progress to cancel.');
            return;
        }
        
        this.shouldCancel = true;
        this.updateProgress(0, 'Cancelling conversion...');
        
        setTimeout(() => {
            this.hideProgress();
            this.cleanupCanvases();
            this.convertedImages = [];
            this.showError('Conversion cancelled by user.');
        }, 500);
    }

    cleanupCanvases() {
        // Clean up canvas references to free memory
        this.canvases.forEach(canvas => {
            if (canvas && canvas.getContext) {
                const ctx = canvas.getContext('2d');
                ctx.clearRect(0, 0, canvas.width, canvas.height);
            }
        });
        this.canvases = [];
    }

    handleKeyboardShortcuts(e) {
        // Only handle shortcuts when not in input fields
        if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') {
            return;
        }

        switch (e.key) {
            case 'Escape':
                if (this.isConverting) {
                    this.cancelConversion();
                } else {
                    // Close any open modals
                    const modal = document.querySelector('.image-modal');
                    if (modal) {
                        modal.remove();
                    }
                }
                break;
            case 'Enter':
                if (e.ctrlKey || e.metaKey) {
                    // Ctrl+Enter or Cmd+Enter to start conversion
                    if (!this.isConverting && (this.currentPDF || this.pdfFiles.length > 0)) {
                        this.startConversion();
                    }
                }
                break;
            case 'r':
                if (e.ctrlKey || e.metaKey) {
                    e.preventDefault();
                    // Ctrl+R or Cmd+R to reset
                    this.resetConverter();
                }
                break;
            case 'd':
                if (e.ctrlKey || e.metaKey) {
                    e.preventDefault();
                    // Ctrl+D or Cmd+D to download ZIP
                    if (this.convertedImages.length > 0) {
                        this.downloadAllAsZip();
                    }
                }
                break;
        }
    }

    showError(message) {
        // Create and show error notification with better styling
        const errorDiv = document.createElement('div');
        errorDiv.className = 'error-notification';
        errorDiv.setAttribute('role', 'alert');
        errorDiv.setAttribute('aria-live', 'polite');
        errorDiv.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: #fed7d7;
            color: #c53030;
            padding: 15px 20px;
            border-radius: 8px;
            border: 1px solid #feb2b2;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
            z-index: 1000;
            max-width: 400px;
            font-weight: 500;
            animation: slideIn 0.3s ease-out;
        `;
        
        // Add close button
        const closeBtn = document.createElement('button');
        closeBtn.innerHTML = '×';
        closeBtn.style.cssText = `
            position: absolute;
            top: 5px;
            right: 10px;
            background: none;
            border: none;
            font-size: 18px;
            cursor: pointer;
            color: #c53030;
            padding: 0;
            width: 20px;
            height: 20px;
            display: flex;
            align-items: center;
            justify-content: center;
        `;
        
        const messageSpan = document.createElement('span');
        messageSpan.textContent = message;
        messageSpan.style.paddingRight = '25px';
        
        errorDiv.appendChild(messageSpan);
        errorDiv.appendChild(closeBtn);
        
        document.body.appendChild(errorDiv);
        
        // Add CSS animation if not already present
        if (!document.getElementById('error-animations')) {
            const style = document.createElement('style');
            style.id = 'error-animations';
            style.textContent = `
                @keyframes slideIn {
                    from { transform: translateX(100%); opacity: 0; }
                    to { transform: translateX(0); opacity: 1; }
                }
                @keyframes slideOut {
                    from { transform: translateX(0); opacity: 1; }
                    to { transform: translateX(100%); opacity: 0; }
                }
            `;
            document.head.appendChild(style);
        }
        
        const removeError = () => {
            if (errorDiv.parentNode) {
                errorDiv.style.animation = 'slideOut 0.3s ease-out';
                setTimeout(() => {
                    if (errorDiv.parentNode) {
                        errorDiv.parentNode.removeChild(errorDiv);
                    }
                }, 300);
            }
        };
        
        // Auto remove after 5 seconds
        setTimeout(removeError, 5000);
        
        // Allow manual close
        closeBtn.addEventListener('click', removeError);
        errorDiv.addEventListener('click', (e) => {
            if (e.target === errorDiv) removeError();
        });
    }
}

// Global converter instance for onclick handlers
let converter;

// Support Modal Management
class SupportModalManager {
    constructor() {
        this.initializeModals();
    }

    initializeModals() {
        // Add event listeners for support links
        document.querySelectorAll('.support-link').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const modalId = link.getAttribute('data-modal');
                this.openModal(modalId);
            });
        });

        // Add event listeners for modal close buttons and overlays
        document.querySelectorAll('.modal-close, .modal-overlay').forEach(element => {
            element.addEventListener('click', (e) => {
                e.preventDefault();
                this.closeAllModals();
            });
        });

        // Close modals on Escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.closeAllModals();
            }
        });

        // Prevent modal content clicks from closing modal
        document.querySelectorAll('.modal-content').forEach(content => {
            content.addEventListener('click', (e) => {
                e.stopPropagation();
            });
        });

        // Chat button functionality
        const chatBtn = document.querySelector('.chat-btn');
        if (chatBtn) {
            chatBtn.addEventListener('click', () => {
                this.showNotification('Live chat feature coming soon! Please use email support for now.', 'info');
            });
        }
    }

    openModal(modalId) {
        const modal = document.getElementById(modalId + 'Modal');
        if (modal) {
            this.closeAllModals(); // Close any open modals first
            modal.classList.add('active');
            document.body.style.overflow = 'hidden'; // Prevent background scrolling
            
            // Add smooth animation
            setTimeout(() => {
                modal.querySelector('.modal-content').style.transform = 'translateY(0) scale(1)';
            }, 10);
        }
    }

    closeAllModals() {
        document.querySelectorAll('.support-modal').forEach(modal => {
            modal.classList.remove('active');
        });
        document.body.style.overflow = ''; // Restore scrolling
    }

    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <div class="notification-content">
                <span class="notification-icon">${type === 'info' ? 'ℹ️' : '✅'}</span>
                <span class="notification-message">${message}</span>
                <button class="notification-close">&times;</button>
            </div>
        `;

        // Add notification styles if not already present
        if (!document.getElementById('notification-styles')) {
            const style = document.createElement('style');
            style.id = 'notification-styles';
            style.textContent = `
                .notification {
                    position: fixed;
                    top: 20px;
                    right: 20px;
                    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                    color: white;
                    padding: 0;
                    border-radius: 12px;
                    box-shadow: 0 8px 32px rgba(0, 0, 0, 0.15);
                    z-index: 10001;
                    max-width: 400px;
                    animation: slideInRight 0.3s ease-out;
                    overflow: hidden;
                }
                .notification-content {
                    padding: 15px 20px;
                    display: flex;
                    align-items: center;
                    gap: 12px;
                }
                .notification-icon {
                    font-size: 1.2rem;
                }
                .notification-message {
                    flex: 1;
                    font-size: 0.9rem;
                    line-height: 1.4;
                }
                .notification-close {
                    background: none;
                    border: none;
                    color: white;
                    font-size: 1.2rem;
                    cursor: pointer;
                    padding: 2px;
                    border-radius: 50%;
                    width: 24px;
                    height: 24px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    transition: background 0.2s ease;
                }
                .notification-close:hover {
                    background: rgba(255, 255, 255, 0.2);
                }
                @keyframes slideInRight {
                    from { transform: translateX(100%); opacity: 0; }
                    to { transform: translateX(0); opacity: 1; }
                }
                @keyframes slideOutRight {
                    from { transform: translateX(0); opacity: 1; }
                    to { transform: translateX(100%); opacity: 0; }
                }
            `;
            document.head.appendChild(style);
        }

        document.body.appendChild(notification);

        // Auto-remove and manual close functionality
        const removeNotification = () => {
            notification.style.animation = 'slideOutRight 0.3s ease-out';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        };

        notification.querySelector('.notification-close').addEventListener('click', removeNotification);
        setTimeout(removeNotification, 5000);
    }
}

// Global instances
let converter;
let supportModals;

// Initialize everything when the page loads
document.addEventListener('DOMContentLoaded', () => {
    converter = new PDFToImageConverter();
    supportModals = new SupportModalManager();
    console.log('PDF to Image Converter and Support System initialized successfully!');
});