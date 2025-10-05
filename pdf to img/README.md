# PDF to Image Converter

A modern, client-side web application that converts PDF files to high-quality images. All processing happens in your browser - no files are uploaded to any server, ensuring complete privacy and security.

## Features

### 🔄 **PDF to Image Conversion**
- Convert any PDF file to PNG or JPEG images
- Support for multi-page PDFs
- High-quality rendering with customizable DPI settings
- Process all pages at once

### 📁 **File Management**
- Drag and drop PDF files
- File size validation (up to 50MB)
- Individual image downloads
- Download all images as a ZIP file

### 🎨 **Customization Options**
- **Image Format**: Choose between PNG (high quality) or JPEG (smaller size)
- **Quality Settings**: 
  - Low (72 DPI)
  - Medium (108 DPI) 
  - High (144 DPI) - Default
  - Ultra (216 DPI)

### 💻 **User Experience**
- Clean, modern interface
- Real-time progress tracking
- Responsive design for all devices
- Error handling and user feedback
- No registration or login required

## How to Use

1. **Upload PDF**: 
   - Click "Browse Files" or drag and drop your PDF into the upload area
   - Maximum file size: 50MB

2. **Choose Settings**:
   - Select your preferred image format (PNG or JPEG)
   - Choose the quality/resolution level

3. **Convert**:
   - Click "Convert to Images" 
   - Watch the progress bar as each page is processed

4. **Download**:
   - Download individual images by clicking on each image's download button
   - Or download all images at once as a ZIP file

## Technical Details

### Technologies Used
- **HTML5**: Modern semantic markup
- **CSS3**: Responsive design with Flexbox/Grid
- **JavaScript (ES6+)**: Modern JavaScript features
- **PDF.js**: Mozilla's PDF rendering library
- **JSZip**: Client-side ZIP file creation

### Browser Support
- Chrome 80+
- Firefox 75+
- Safari 13+
- Edge 80+

### Security & Privacy
- **100% Client-Side**: All processing happens in your browser
- **No Server Uploads**: Files never leave your device
- **No Data Storage**: No files or data are stored anywhere
- **HTTPS Ready**: Can be served over secure connections

## Installation & Setup

### Option 1: Direct Use
Simply open `index.html` in any modern web browser. No server required!

### Option 2: Local Server (Recommended)
For the best experience, serve the files through a local web server:

```bash
# Using Python 3
python -m http.server 8000

# Using Node.js (with live-server)
npx live-server

# Using PHP
php -S localhost:8000
```

Then open `http://localhost:8000` in your browser.

## File Structure

```
pdf-to-img/
├── index.html          # Main HTML file
├── styles.css          # CSS styling
├── script.js           # JavaScript functionality
└── README.md           # This file
```

## Features in Detail

### Drag & Drop Support
- Visual feedback during drag operations
- Automatic file type validation
- Smooth animations and transitions

### Progress Tracking
- Real-time progress bar
- Page-by-page conversion status
- Estimated completion time

### Image Quality Options
- **Low (72 DPI)**: Fast conversion, smaller file sizes
- **Medium (108 DPI)**: Balanced quality and speed
- **High (144 DPI)**: Recommended for most use cases
- **Ultra (216 DPI)**: Maximum quality for professional use

### Error Handling
- File size validation
- File type verification
- Network error recovery
- User-friendly error messages

## Browser Compatibility

The application uses modern web APIs and requires:
- Canvas 2D Context
- File API
- Blob/ArrayBuffer support
- ES6+ JavaScript features

## Performance Notes

- **Memory Usage**: Large PDFs with many pages may use significant browser memory
- **Processing Time**: Higher DPI settings will take longer to process
- **File Size Limits**: 50MB maximum PDF size to prevent browser crashes
- **Recommended**: Close other browser tabs when processing large files

## Troubleshooting

### Common Issues

**PDF won't load:**
- Ensure the file is a valid PDF
- Check file size is under 50MB
- Try refreshing the page

**Conversion is slow:**
- Lower the quality setting
- Close other browser tabs
- Ensure sufficient available memory

**Download issues:**
- Check browser's download settings
- Ensure popup blockers aren't interfering
- Try downloading individual images instead of ZIP

### Error Messages

- **"Please select a valid PDF file"**: File type is not PDF
- **"File size exceeds 50MB limit"**: Choose a smaller file
- **"Error converting PDF"**: File may be corrupted or password-protected

## Contributing

This is a standalone web application. To contribute:

1. Fork the repository
2. Make your changes
3. Test in multiple browsers
4. Submit a pull request

## License

This project is open source and available under the MIT License.

## Credits

- **PDF.js**: Mozilla's PDF rendering engine
- **JSZip**: Stuk's JavaScript ZIP library
- **Icons**: System emoji and Unicode characters

---

**Note**: This application runs entirely in your browser. No files are uploaded to any server, ensuring your documents remain completely private and secure.