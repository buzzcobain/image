# Media Power-Tool Engine 🚀

A premium, localized web suite for advanced video processing, featuring high-fidelity Base64 conversion and intelligent video rotation.

## 🌟 Key Features

### 1. Base64 to Video Converter
- **Multi-Level Upscaling**: Boost your videos from Standard up to **8K Cinematic (8x)**.
- **Interactive Comparison**: Side-by-side "Before/After" slider to verify quality enhancements in real-time.
- **Sync Playback**: Play both original and upscaled versions in perfect synchronization.

### 2. Video Rotator
- **Dual Handling**: Upload new files or process existing videos from the server's storage.
- **Precision Rotation**: Rotate by 90°, 180°, or 270° using high-quality FFmpeg filters.
- **Instant Preview**: Auto-generates a preview and download link after processing.

---

## 🛠️ Project Structure

- `server.js`: Comprehensive Express backend with FFmpeg and Multer integration.
- `public/`: Modern Glassmorphism frontend.
  - `index.html` & `script.js`: The Converter Suite.
  - `rotator.html` & `rotator.js`: The Rotator Tool.
  - `style.css`: Unified premium design system.
- `saved_videos/`: Local storage for all output files.
- `uploads/`: Temporary staging area for uploaded videos.
- `temp/`: Working directory for FFmpeg processing.

---

## 🚀 How to Start

### Prerequisites
1.  **Node.js** installed.
2.  **FFmpeg** installed and accessible in your system PATH (Required for upscaling and rotation).

### Setup
1.  Initialize dependencies:
    ```bash
    npm install
    ```
2.  Start the engine:
    ```bash
    node server.js
    ```
3.  Access the suite at: **`http://localhost:3000`**

---

## 🔒 Security & Privacy
- **100% Local**: No videos are sent to external cloud services. Everything is processed on your machine.
- **Direct Storage**: Files are saved directly into the `saved_videos` directory for immediate access.

---

## 📝 Usage Notes
- The default upload/base64 limit is **100MB**.
- Ensure you have sufficient disk space for 8K upscaling as file sizes can grow significantly.
