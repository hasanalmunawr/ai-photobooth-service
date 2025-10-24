import express from "express";
import multer from "multer";
import fs from "fs";
import path from "path";
import Replicate from "replicate";
import dotenv from "dotenv";
dotenv.config();

const router = express.Router();
const UPLOAD_DIR = process.env.STORAGE_FOLDER || "./uploads";
if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, UPLOAD_DIR),
    filename: (req, file, cb) => {
        const unique = Date.now() + "-" + Math.round(Math.random()*1e9);
        cb(null, `${unique}-${file.originalname}`);
    }
});
const upload = multer({ storage, limits: { fileSize: 8 * 1024 * 1024 } }); // 8MB

// init replicate client
const replicate = new Replicate({ auth: process.env.REPLICATE_API_TOKEN });

/**
 * POST /api/generate
 * form-data:
 *  - image: file
 *  - prompt (optional): string
 *  - model (optional): model name on replicate (default: "fofr/become-image" or other)
 */
router.post("/", upload.single("image"), async (req, res) => {
    try {
        if (!req.file) return res.status(400).json({ error: "No image uploaded" });

        const { prompt = "Make a stylized portrait", model = "fofr/become-image" } = req.body;
        const inputImagePath = path.resolve(req.file.path);

        // Replicate expects a URL or base64 (we'll use file => read as base64 data URL)
        const fileBuffer = fs.readFileSync(inputImagePath);
        const b64 = `data:image/${path.extname(req.file.originalname).slice(1)};base64,${fileBuffer.toString('base64')}`;

        // Run model on replicate (this example uses the high-level client)
        // Some models expect { image: <url or base64>, prompt: "...", ... }
        const output = await replicate.run(
            "stability-ai/stable-diffusion:ac732df83cea7fff18b8472768c88ad041fa750ff7682a21affe81863cbe77e4",
            {
                input: {
                    image: b64,
                    prompt
                }
            }
        );

        // 'output' often is an array of URLs or single URL depending on model
        // Save the first output to local disk (download)
        const resultUrl = Array.isArray(output) ? output[0] : output;
        // download the image to local file to serve later
        const resultRes = await fetch(resultUrl);
        const arrayBuffer = await resultRes.arrayBuffer();
        const resultBuffer = Buffer.from(arrayBuffer);
        const outFilename = path.join(UPLOAD_DIR, `out-${Date.now()}.png`);
        fs.writeFileSync(outFilename, resultBuffer);

        // return path to frontend
        const publicUrl = `/uploads/${path.basename(outFilename)}`;
        res.json({ success: true, url: publicUrl });
    } catch (err) {
        console.error("generate error:", err);
        res.status(500).json({ error: err.message || "Failed to generate" });
    }
});

export default router;
