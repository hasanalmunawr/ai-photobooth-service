import express from 'express'
import dotenv from 'dotenv'
import helmet from "helmet";
import rateLimit from 'express-rate-limit'
import cors from 'cors'
import generateRouter from './routes/generate.js'

dotenv.config()
const app = express()

app.use(helmet())
app.use(cors());
app.use(express.json({limit: "10mb"}));


// rate limit (simple)
const limiter = rateLimit({
    windowMs: 60 * 1000, // 1 minute
    max: 30 // adjust based on your plan
});
app.use(limiter);

// routes
app.use("/api/generate", generateRouter);

// serve uploaded/generated images
app.use("/uploads", express.static(process.env.STORAGE_FOLDER || "./uploads"));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server listening on ${PORT}`));

// import express from "express";
// import cors from "cors";
// import dotenv from "dotenv";
// import fetch from "node-fetch";
//
// dotenv.config();
//
// const app = express();
// app.use(cors());
// app.use(express.json({ limit: "10mb" }));
//
// app.post("/api/generate-image", async (req, res) => {
//     const { prompt } = req.body;
//
//     if (!prompt) {
//         return res.status(400).json({ error: "Prompt is required" });
//     }
//
//     try {
//         const response = await fetch(
//             "https://router.huggingface.co/hf-inference/v1/models/stabilityai/stable-diffusion-2",
//             {
//                 method: "POST",
//                 headers: {
//                     Authorization: `Bearer ${process.env.HUGGINGFACE_TOKEN}`,
//                     "Content-Type": "application/json",
//                 },
//                 body: JSON.stringify({ inputs: prompt }),
//             }
//         );
//
//         if (!response.ok) {
//             const err = await response.text();
//             return res.status(response.status).json({ error: err });
//         }
//
//         // Convert image buffer to base64
//         const arrayBuffer = await response.arrayBuffer();
//         const base64Image = Buffer.from(arrayBuffer).toString("base64");
//
//         res.json({
//             success: true,
//             model: "stabilityai/stable-diffusion-2",
//             image: `data:image/png;base64,${base64Image}`,
//         });
//     } catch (error) {
//         console.error(error);
//         res.status(500).json({ error: error.message });
//     }
// });
//
// app.listen(process.env.PORT || 5000, () =>
//     console.log(`🚀 Server running on port ${process.env.PORT || 5000}`)
// );
