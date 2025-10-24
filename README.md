
# 🎭 AI Photobooth Service

This is a simple **AI Photobooth backend service** built using **Express.js** and **Replicate API**.  
It allows users to upload an image and generate an AI-stylized version based on a chosen model (e.g., `fofr/become-image`).

---

## 🚀 Base URL
```dotenv
http://localhost:3000
```
## 📦 API Endpoints

### 1. `POST /api/generate`

Generate a new AI-stylized photo from an uploaded image.

**Request Type:** `multipart/form-data`

| Key | Type | Example Value | Description |
|------|------|----------------|--------------|
| `image` | File | `test.jpg` | The source image file to process |
| `prompt` | Text | `make it look like a studio portrait while play a vr game` | Text prompt to describe how the AI should style the image |
| `model` | Text | `fofr/become-image` | The Replicate model to use (optional, defaults may vary) |

**Example Request (Postman):**

**Form Data:**
image: test.jpg
prompt: make it look like a studio portrait while play a vr game
model: fofr/become-image


---

### ✅ Example Response
```json
{
  "success": true,
  "url": "/uploads/out-1729874928123.png"
}
```

### Access Generated Image

Once the image is generated, you can view it via:
```dotenv
http://localhost:3000/uploads/out-1729874928123.png
```

Environment Variables
Create a .env file in your project root with the following:
```dotenv
REPLICATE_API_TOKEN=your_replicate_api_token
STORAGE_FOLDER=./uploads
PORT=3000
```

Run Locally

```bash
npm install
node server.js
```