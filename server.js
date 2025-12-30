const express = require("express");
const cors = require("cors");
const multer = require("multer");
const path = require("path");
const fs = require("fs");

const app = express();
app.use(cors());
const jwt = require("jsonwebtoken");
// ---------- AUTH ----------




function isAuthorized(req, res, next) {

    const authHeader = req.headers.authorization;

    if (!authHeader) {
        return res.status(401).json({ message: "Token missing" });
    }

    // remove "Bearer "
    const token = authHeader.split(" ")[1];

    if (!token) {
        return res.status(401).json({ message: "Invalid token format" });
    }

    try {
        const decoded = jwt.verify(token, "my-secret-key");
        ;
        req.user = decoded;
        next();
    }
    catch (err) {
        console.log("JWT VERIFY ERROR:", err.message);
        return res.status(401).json({ message: "Invalid or expired token" });
    }

}

// ---------- UPLOAD FOLDER ----------
const uploadDir = path.join(__dirname, "uploads");
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir);

// ---------- STORAGE ----------
const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, uploadDir),

    filename: (req, file, cb) => {
        const uniqueName = Date.now() + "-" + file.originalname;
        cb(null, uniqueName);
    }
});

// ---------- EXTENSION VALIDATION ----------
const allowedExtensions = [".pdf", ".png", ".jpg", ".jpeg", ".csv"];

function fileFilter(req, file, cb) {
    const ext = path.extname(file.originalname).toLowerCase();

    if (!allowedExtensions.includes(ext)) {
        return cb(new Error("Invalid file type"), false);
    }

    cb(null, true);
}

// ---------- LIMIT 10MB ----------
const upload = multer({
    storage,
    fileFilter,
    limits: { fileSize: 10 * 1024 * 1024 } // 10 MB
});


// ---------- UPLOAD API ----------
app.post("/upload", isAuthorized, upload.single("file"), (req, res) => {

    const filePath = `/files/${req.file.filename}`;

    res.json({
        message: "File uploaded successfully",
        fileName: req.file.filename,
        link: `${req.protocol}://${req.get("host")}${filePath}`
    });
});

// ---------- FILE ACCESS API ----------
app.get("/files/:filename", (req, res) => {
    const filePath = path.join(uploadDir, req.params.filename);
    res.sendFile(filePath);
});


// ---------- SERVER ----------
app.listen(3000, () => {
    console.log("Server running on port 3000");
});
