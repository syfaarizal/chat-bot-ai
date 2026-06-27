# AI Assistant API

A RESTful API for a personal AI assistant, built with Express.js and Gemini 2.5 Flash. It handles general Q&A, concept explanations, summarization, brainstorming, scheduling/to-do generation, and multimodal analysis of images, documents, and audio.

## Features

- General question answering and concept explanation
- Text summarization
- Idea generation / brainstorming
- Schedule and to-do list generation
- Image analysis and description
- Document reading, summarization, and Q&A (PDF, DOC, DOCX, TXT, CSV)
- Audio transcription and summarization

## Tech Stack

- Node.js (ES Modules)
- Express.js
- [`@google/genai`](https://www.npmjs.com/package/@google/genai) — Gemini API SDK
- Multer — multipart/form-data file uploads
- dotenv — environment configuration
- Vanilla HTML/CSS/JavaScript frontend (no frameworks)

## Project Structure

```text
ai-assistant-api/
├── controllers/
│   └── chatbotController.js   # Request handling, validation, response shaping
├── routes/
│   └── chatbotRoutes.js       # Route definitions, multer config, file filters
├── services/
│   └── geminiService.js       # Gemini API integration + system instruction
├── public/                    # Frontend (served as static files by Express)
│   ├── index.html
│   ├── css/
│   │   └── style.css
│   ├── js/
│   │   ├── api.js             # Fetch calls to the backend
│   │   └── app.js             # UI logic, view switching, event handling
│   └── assets/
├── uploads/                   # Temporary storage for uploaded files
├── .env
├── .gitignore
├── index.js                   # App entry point
└── package.json
```

## Getting Started

### Prerequisites

- Node.js ≥ 18
- A Gemini API key ([Google AI Studio](https://aistudio.google.com/apikey))

### Installation

```bash
git clone https://github.com/syfaarizal/chat-bot-ai
cd ai-assistant-api
npm install
```

### Configuration

Create a `.env` file in the project root:

```env
GEMINI_API_KEY=YOUR_API_KEY
PORT=3000
```

| Variable         | Description                  |
|------------------|-------------------------------|
| `GEMINI_API_KEY` | Gemini API key                |
| `PORT`           | Server port (default: 3000)   |

### Run

```bash
node index.js
```

```text
🚀 AI Assistant API is running on http://localhost:3000
```

Open `http://localhost:3000` in a browser to use the web UI. The API endpoints below remain available directly (e.g. for Postman/cURL) regardless of the frontend.

## API Reference

Base URL: `http://localhost:3000`

| Method | Endpoint                  | Description                                  |
|--------|----------------------------|-----------------------------------------------|
| POST   | `/generate-text`           | Text-based prompt → text response             |
| POST   | `/generate-from-image`     | Image upload → description/analysis           |
| POST   | `/generate-from-document`  | Document upload → summary/Q&A                 |
| POST   | `/generate-from-audio`     | Audio upload → transcription/summary          |

All responses follow the shape:

```json
{
  "success": true,
  "message": "string",
  "data": { }
}
```

Errors follow:

```json
{
  "success": false,
  "message": "string",
  "error": "string (optional)"
}
```

---

### `POST /generate-text`

`Content-Type: application/json`

| Field    | Type   | Required | Description           |
|----------|--------|----------|------------------------|
| `prompt` | string | yes      | The user's instruction |

**Request**

```json
{
  "prompt": "Create a 7-day React study schedule"
}
```

**Response — 200**

```json
{
  "success": true,
  "message": "Text response generated successfully.",
  "data": {
    "prompt": "Create a 7-day React study schedule",
    "response": "Day 1: ..."
  }
}
```

**Response — 400** (missing/invalid prompt)

```json
{
  "success": false,
  "message": "The \"prompt\" field is required and must be a string."
}
```

---

### `POST /generate-from-image`

`Content-Type: multipart/form-data`

| Field    | Type | Required | Description                              |
|----------|------|----------|--------------------------------------------|
| `image`  | file | yes      | Image file (JPEG, PNG, WebP, etc.)         |
| `prompt` | text | no       | Additional instruction, e.g. "Find object X" |

**Response — 200**

```json
{
  "success": true,
  "message": "Image analyzed successfully.",
  "data": {
    "fileName": "cat.jpg",
    "response": "The image shows an orange cat sitting on a sofa..."
  }
}
```

---

### `POST /generate-from-document`

`Content-Type: multipart/form-data`

| Field      | Type | Required | Description                                  |
|------------|------|----------|------------------------------------------------|
| `document` | file | yes      | PDF, DOC, DOCX, TXT, or CSV                     |
| `prompt`   | text | no       | Specific question, e.g. "What's the conclusion?" |

**Response — 200**

```json
{
  "success": true,
  "message": "Document analyzed successfully.",
  "data": {
    "fileName": "financial-report.pdf",
    "response": "This document covers Q1 financial results..."
  }
}
```

---

### `POST /generate-from-audio`

`Content-Type: multipart/form-data`

| Field    | Type | Required | Description                  |
|----------|------|----------|--------------------------------|
| `audio`  | file | yes      | mp3, wav, m4a, etc.            |
| `prompt` | text | no       | Additional instruction         |

**Response — 200**

```json
{
  "success": true,
  "message": "Audio analyzed successfully.",
  "data": {
    "fileName": "meeting-recording.mp3",
    "response": "Transcript: \"Good morning everyone...\"\n\nSummary: The meeting covered..."
  }
}
```

## Error Handling

| Status | Meaning                                                        |
|--------|------------------------------------------------------------------|
| 200    | Success                                                           |
| 400    | Invalid request (missing prompt, missing file, unsupported format) |
| 404    | Route not found                                                   |
| 500    | Internal server error / Gemini API failure                        |

File upload constraints, enforced via Multer:

| Endpoint                  | Field      | Accepted types                         | Max size |
|----------------------------|------------|------------------------------------------|----------|
| `/generate-from-image`     | `image`    | any `image/*`                            | 10 MB    |
| `/generate-from-document`  | `document` | PDF, DOC, DOCX, TXT, CSV                  | 20 MB    |
| `/generate-from-audio`     | `audio`    | any `audio/*`                            | 25 MB    |

## Testing

**cURL**

```bash
curl -X POST http://localhost:3000/generate-text \
  -H "Content-Type: application/json" \
  -d '{"prompt": "Explain closures in JavaScript"}'

curl -X POST http://localhost:3000/generate-from-image \
  -F "image=@./sample.jpg"

curl -X POST http://localhost:3000/generate-from-document \
  -F "document=@./report.pdf" \
  -F "prompt=Summarize this in 3 key points"

curl -X POST http://localhost:3000/generate-from-audio \
  -F "audio=@./recording.mp3"
```

**Postman**

1. Set the method/URL per the table above.
2. For `/generate-text`, use `Body → raw → JSON`.
3. For file endpoints, use `Body → form-data`, set the relevant field (`image` / `document` / `audio`) to type **File**, and optionally add a `prompt` text field.

## Implementation Notes

- Model used: `gemini-2.5-flash`.
- A global `SYSTEM_INSTRUCTION` is defined in `services/geminiService.js` and applied to every Gemini request (text, image, document, audio). It keeps the assistant friendly, professional, structured, focused on helping with learning/brainstorming/summaries/code explanations, and instructed not to fabricate answers it isn't sure about.
- Uploaded files are sent to Gemini as base64-encoded inline data and deleted from `uploads/` immediately after processing (on success or failure).
- Default instructions sent to Gemini for image/document/audio analysis (when no `prompt` is provided) are written in Indonesian, matching the target audience for this API. Adjust the defaults in `services/geminiService.js` if a different default language is needed.
- Validation is layered: required fields are checked in controllers, file type/size constraints are enforced at the Multer level in `routes/chatbotRoutes.js`.
- The frontend in `public/` is served via `express.static()`. The health check that used to live at `GET /` was moved to `GET /api/health` so it doesn't shadow `public/index.html`. No existing `/generate-*` endpoint was changed.

## License

ISC
