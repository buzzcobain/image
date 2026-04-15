const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const fs = require('fs-extra');
const path = require('path');
const ffmpeg = require('fluent-ffmpeg');
const multer = require('multer');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json({ limit: '100mb' }));
app.use(express.static('public'));
app.use('/videos', express.static(path.join(__dirname, 'saved_videos')));

// Ensure directories existence
const outputDir = path.join(__dirname, 'saved_videos');
const tempDir = path.join(__dirname, 'temp');
const uploadDir = path.join(__dirname, 'uploads');
fs.ensureDirSync(outputDir);
fs.ensureDirSync(tempDir);
fs.ensureDirSync(uploadDir);

// Multer setup for uploads
const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, uploadDir),
    filename: (req, file, cb) => cb(null, `${Date.now()}_${file.originalname}`)
});
const upload = multer({ storage });

// API: List saved videos
app.get('/list-videos', async (req, res) => {
    try {
        const files = await fs.readdir(outputDir);
        // Only return mp4 files
        const videos = files.filter(f => f.toLowerCase().endsWith('.mp4'));
        res.json({ videos });
    } catch (error) {
        res.status(500).json({ error: 'Failed to list videos' });
    }
});

// API: Convert Base64 to Video
app.post('/convert', async (req, res) => {
    try {
        const { base64, fileName, upscale, multiplier } = req.body;

        if (!base64) {
            return res.status(400).json({ error: 'No base64 data provided' });
        }

        const base64Data = base64.replace(/^data:video\/\w+;base64,/, "");
        const buffer = Buffer.from(base64Data, 'base64');

        const timestamp = Date.now();
        const baseName = fileName ? fileName.replace(/\.[^/.]+$/, "") : `video_${timestamp}`;
        
        const originalFileName = `original_${baseName}.mp4`;
        const upscaledFileName = `upscaled_${baseName}.mp4`;
        
        const originalPath = path.join(outputDir, originalFileName);
        const upscaledPath = path.join(outputDir, upscaledFileName);

        await fs.writeFile(originalPath, buffer);

        if (upscale) {
            const factor = multiplier || 2;
            const crf = factor >= 8 ? 14 : 16;
            const level = factor >= 8 ? '6.2' : '4.1';

            ffmpeg(originalPath)
                .videoFilters([
                    `scale=iw*${factor}:-1:flags=lanczos`,
                    'unsharp=5:5:1.0:5:5:0.0'
                ])
                .videoCodec('libx264')
                .outputOptions([
                    `-crf ${crf}`,
                    '-preset slow',
                    '-profile:v high',
                    `-level:v ${level}`,
                    '-pix_fmt yuv420p'
                ])
                .save(upscaledPath)
                .on('end', () => {
                    res.json({ 
                        success: true, 
                        message: 'Upscale complete', 
                        original: `/videos/${originalFileName}`,
                        upscaled: `/videos/${upscaledFileName}`,
                        isUpscaled: true
                    });
                })
                .on('error', (err) => {
                    res.json({ 
                        success: true, 
                        message: 'Upscale failed', 
                        original: `/videos/${originalFileName}`,
                        isUpscaled: false
                    });
                });
        } else {
            res.json({ 
                success: true, 
                message: 'Original video saved', 
                original: `/videos/${originalFileName}`,
                isUpscaled: false
            });
        }
    } catch (error) {
        res.status(500).json({ error: 'Process failed' });
    }
});

// API: Rotate Video
app.post('/rotate', upload.single('video'), async (req, res) => {
    try {
        const { rotation, serverFile } = req.body;
        let inputPath;

        if (req.file) {
            inputPath = req.file.path;
        } else if (serverFile) {
            inputPath = path.join(outputDir, serverFile);
        } else {
            return res.status(400).json({ error: 'No video provided' });
        }

        const outName = `rotated_${rotation}_${path.basename(inputPath)}`;
        const outPath = path.join(outputDir, outName);

        // Rotation logic
        let filter = '';
        if (rotation === '90') filter = 'transpose=1';
        else if (rotation === '180') filter = 'transpose=1,transpose=1';
        else if (rotation === '270') filter = 'transpose=2';

        ffmpeg(inputPath)
            .videoFilters(filter)
            .save(outPath)
            .on('end', async () => {
                if (req.file) await fs.remove(inputPath);
                res.json({ 
                    success: true, 
                    message: 'Rotation complete', 
                    path: `/videos/${outName}`,
                    fileName: outName
                });
            })
            .on('error', (err) => {
                res.status(500).json({ error: 'Rotation failed' });
            });

    } catch (error) {
        res.status(500).json({ error: 'Server error' });
    }
});

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
    console.log('Routes initialized: /convert, /rotate, /list-videos');
});
