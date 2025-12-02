const express = require('express');
const multer = require('multer');
const path = require('path');

const app = express();

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, './uploads/');
    },
    filename: (req, file, cb) => {
        const safeFilename = path.basename(file.originalname);
        const timestamp = Date.now(); 
        cb(null, `${timestamp}-${safeFilename}`);
    }
});

// configuration to enforce the .txt file restriction and size limit
const upload = multer({ 
    storage,
    fileFilter: (req, file, cb) => {
        const allowedTypes = ['text/plain']
        if (!allowedTypes.includes(file.mimetype)) {
            return cb(new Error('Invalid file type'), false);
        }
        cb(null, true);
    },
    limits: { fileSize: 500 * 1024 } // Limit file size to 500 KB
 });

app.post('/upload', upload.single('file'), (req, res) => {
    if (!req.file) {
        return res.status(400).json({ message: 'No file uploaded' });
    }
    res.json({ message: 'File uploaded successfully!', filename: req.file.filename });
});

// Global error handler to catch Multer-specific errors
app.use((err, req, res, next) => {
    if (err instanceof multer.MulterError) {
        return res.status(400).json({ error: err.message });
    }
    res.status(500).json({ error: err.message });
});

app.listen(3000, () => console.log('Server running on port 3000'));