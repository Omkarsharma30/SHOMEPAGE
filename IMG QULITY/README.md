# Image Quality Manager

A powerful web application for bulk image compression, quality adjustment, and format conversion. Process up to 100 images simultaneously with advanced compression algorithms and download them as a convenient ZIP file.

## Features

### 🚀 Advanced Image Processing
- **Bulk Upload**: Upload up to 100 images at once
- **Drag & Drop**: Intuitive drag-and-drop interface
- **Multiple Formats**: Support for JPG, PNG, WebP, GIF
- **Quality Control**: Adjust compression quality from 10% to 100%
- **Target Size**: Set specific file size targets (e.g., 10-20 KB)
- **Format Conversion**: Convert between different image formats

### 📐 Resize Options
- **Percentage Scaling**: Resize by percentage (e.g., 50% of original)
- **Custom Dimensions**: Set specific width and height
- **Aspect Ratio**: Maintain original proportions automatically
- **Batch Processing**: Apply same settings to all images

### 💾 Export & Download
- **ZIP Archive**: Download all processed images in a single ZIP file
- **Automatic Naming**: Smart file naming with compression indicators
- **Progress Tracking**: Real-time processing progress
- **Statistics**: View compression ratios and size savings

### 🎨 User Experience
- **Responsive Design**: Works on desktop, tablet, and mobile
- **Real-time Preview**: See changes before processing
- **Batch Selection**: Select/deselect images for processing
- **Modern UI**: Clean, intuitive interface with smooth animations

## How to Use

### 1. Upload Images
- **Drag & Drop**: Simply drag your images onto the upload area
- **File Browser**: Click "browse files" to select images from your computer
- **Batch Upload**: Select multiple files at once (up to 100 images)
- **File Validation**: Automatic validation of image formats and sizes

### 2. Configure Settings

#### Quality Settings
- **Image Quality**: Use the slider to set compression quality (10-100%)
- **Target Size**: Enter a specific file size in KB (optional)
- **Output Format**: Choose to keep original format or convert to JPG/PNG/WebP

#### Resize Options
- **No Resize**: Keep original dimensions
- **By Percentage**: Scale images by percentage (e.g., 75% for smaller size)
- **By Dimensions**: Set exact width/height with optional aspect ratio lock

### 3. Preview & Select
- **Image Gallery**: Preview all uploaded images with details
- **Individual Selection**: Check/uncheck specific images to process
- **Bulk Selection**: Use "Select All" or "Deselect All" buttons
- **File Information**: View original size, dimensions, and file type

### 4. Process Images
- **Process All**: Click to start batch processing selected images
- **Progress Tracking**: Monitor processing progress with real-time updates
- **Quality Optimization**: Advanced algorithms find optimal compression settings

### 5. Download Results
- **Statistics View**: See total compression ratios and size savings
- **ZIP Download**: Get all processed images in a single ZIP file
- **Smart Naming**: Files are automatically renamed with "_compressed" suffix

## Technical Features

### Performance Optimizations
- **Client-side Processing**: All image processing happens in your browser
- **Memory Management**: Efficient handling of large image batches
- **Progressive Loading**: Images load and process progressively
- **Canvas Optimization**: Hardware-accelerated image processing

### Compression Algorithms
- **Quality-based Compression**: Standard quality percentage compression
- **Size-based Compression**: Binary search algorithm to hit target file sizes
- **Format Optimization**: Automatic format selection for best compression
- **Aspect Ratio Preservation**: Mathematical precision for resize operations

### Privacy & Security
- **No Server Upload**: Images never leave your device
- **Local Processing**: Complete privacy protection
- **No Data Collection**: No tracking or analytics
- **Offline Capable**: Works without internet after initial load

## Browser Compatibility

- **Chrome 80+**: Full support for all features
- **Firefox 75+**: Complete functionality
- **Safari 13+**: Full support on macOS and iOS
- **Edge 80+**: Complete compatibility

## File Size Limits

- **Individual Files**: Maximum 50MB per image
- **Total Upload**: Up to 100 images per session
- **Supported Formats**: JPG, JPEG, PNG, WebP, GIF
- **Output Quality**: 10% to 100% compression range

## Tips for Best Results

### For Maximum Compression
1. Use JPG format for photographs
2. Set quality between 60-80% for good balance
3. Use target size feature for specific requirements
4. Consider resizing large images before compression

### For Quality Preservation
1. Use PNG for images with transparency
2. Set quality above 90% for minimal loss
3. Use WebP format for modern browsers
4. Avoid multiple compression cycles

### For Batch Processing
1. Group similar images together
2. Use consistent settings across batches
3. Preview a few images before processing all
4. Save time with bulk selection tools

## Troubleshooting

### Common Issues
- **Large file uploads**: Reduce image size or use smaller batches
- **Processing slowdown**: Close other browser tabs for better performance
- **ZIP download issues**: Check browser download permissions
- **Quality concerns**: Experiment with different quality settings

### Performance Tips
- **Memory**: Close other applications for better performance
- **Browser**: Use latest browser version for best results
- **Files**: Optimize very large images separately first
- **Settings**: Use preview to test settings before batch processing

## Technology Stack

- **Frontend**: HTML5, CSS3, JavaScript (ES6+)
- **Image Processing**: HTML5 Canvas API
- **Compression**: Advanced canvas-based algorithms  
- **ZIP Creation**: JSZip library for archive generation
- **UI Framework**: Custom responsive design system
- **Icons**: Font Awesome for modern iconography

---

**Note**: This application runs entirely in your browser for maximum privacy and security. No images are uploaded to any server, and all processing happens locally on your device.