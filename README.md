# 🌿 Nutryxa — Know What You Eat

Nutryxa is a full-stack MERN web application that analyzes packaged food products by scanning the ingredient list from a photo of the packaging. It extracts text using OCR, identifies ingredients, evaluates their health risk, and generates a health score with recommendations.

---

## 📁 Project Structure

```
nutryxa/
├── package.json               # Root dev scripts
├── README.md
│
├── backend/
│   ├── server.js              # Express app entry
│   ├── package.json
│   ├── .env.example
│   ├── controllers/           # (reserved for extraction)
│   ├── routes/
│   │   ├── uploadRoutes.js    # POST /api/upload-image
│   │   ├── ocrRoutes.js       # POST /api/extract-text
│   │   ├── analysisRoutes.js  # POST /api/analyze-food
│   │   └── scanRoutes.js      # GET/POST /api/scan-history
│   ├── models/
│   │   └── FoodScan.js        # MongoDB schema
│   ├── services/
│   │   ├── ocrService.js      # Tesseract.js OCR
│   │   └── analysisService.js # Ingredient parsing & scoring
│   ├── middleware/
│   │   └── upload.js          # Multer config
│   └── data/
│       └── ingredients.json   # 80+ ingredient risk database
│
└── frontend/
    ├── index.html
    ├── vite.config.js
    ├── tailwind.config.js
    └── src/
        ├── App.jsx
        ├── main.jsx
        ├── index.css
        ├── services/
        │   └── api.js         # Axios API calls
        ├── components/
        │   ├── Navbar.jsx
        │   ├── ImageUploader.jsx
        │   ├── CameraCapture.jsx
        │   ├── HealthScoreCard.jsx
        │   ├── IngredientTable.jsx
        │   └── RecommendationCard.jsx
        └── pages/
            ├── LandingPage.jsx
            ├── ScanProduct.jsx
            ├── OCRTextReview.jsx
            ├── ResultsDashboard.jsx
            └── ScanHistory.jsx
```

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** v18+ ([nodejs.org](https://nodejs.org))
- **MongoDB** running locally on port 27017, OR a [MongoDB Atlas](https://www.mongodb.com/atlas) connection string
- **npm** v8+

---

### 1. Clone & Install

```bash
# Clone the repo
git clone <your-repo-url>
cd nutryxa

# Install all dependencies at once
npm install
npm run install:all
```

Or install separately:
```bash
cd backend && npm install
cd ../frontend && npm install
```

---

### 2. Configure Environment

```bash
# Copy the example env file
cp backend/.env.example backend/.env
```

Edit `backend/.env`:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/nutryxa
NODE_ENV=development

# For frontend CORS (optional)
FRONTEND_URL=http://localhost:5173
```

**Using MongoDB Atlas?** Replace MONGODB_URI with your Atlas connection string:
```env
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/nutryxa?retryWrites=true&w=majority
```

---

### 3. Start Development Servers

**Option A — Run both with one command (from root):**
```bash
npm run dev
```

**Option B — Run separately:**
```bash
# Terminal 1: Backend
cd backend
npm run dev

# Terminal 2: Frontend
cd frontend
npm run dev
```

- **Frontend:** http://localhost:5173
- **Backend API:** http://localhost:5000
- **Health check:** http://localhost:5000/health

---

## 🔌 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/upload-image` | Upload food packaging image |
| `POST` | `/api/extract-text` | Run OCR on uploaded image |
| `POST` | `/api/analyze-food` | Parse + analyze ingredients |
| `POST` | `/api/save-scan` | Save scan result to MongoDB |
| `GET` | `/api/scan-history` | Retrieve all previous scans |
| `GET` | `/api/scan-history/:id` | Get specific scan |
| `DELETE` | `/api/scan-history/:id` | Delete a scan |

### Example Request — Analyze Food

```bash
curl -X POST http://localhost:5000/api/analyze-food \
  -H "Content-Type: application/json" \
  -d '{
    "productName": "Chocolate Biscuit",
    "extractedText": "Sugar, Palm Oil, Cocoa Powder, Salt, Emulsifier (E322), Sodium Benzoate"
  }'
```

### Example Response

```json
{
  "success": true,
  "productName": "Chocolate Biscuit",
  "healthScore": 45,
  "ingredients": ["Sugar", "Palm Oil", "Cocoa Powder", "Salt", "E322", "Sodium Benzoate"],
  "ingredientAnalysis": [
    { "name": "Sugar", "risk": "High", "reason": "Linked to obesity and diabetes" },
    { "name": "Palm Oil", "risk": "Moderate", "reason": "High saturated fat content" },
    { "name": "Cocoa Powder", "risk": "Safe", "reason": "Natural ingredient rich in antioxidants" },
    { "name": "Salt", "risk": "Moderate", "reason": "Excess sodium increases blood pressure" },
    { "name": "E322", "risk": "Safe", "reason": "Lecithin-based emulsifier, generally safe" },
    { "name": "Sodium Benzoate", "risk": "High", "reason": "May form carcinogenic benzene" }
  ],
  "recommendation": "This product contains concerning ingredients such as Sugar, Sodium Benzoate. Consume occasionally and in small portions."
}
```

---

## 🧠 How the Health Score Works

| Risk Level | Points Deducted |
|------------|----------------|
| High Risk | -20 per ingredient |
| Moderate Risk | -10 per ingredient |
| Safe | 0 |
| Unknown | -5 per ingredient |

Score starts at **100** and decreases. Minimum is **0**.

| Score Range | Rating |
|-------------|--------|
| 80 – 100 | Excellent 🥗 |
| 60 – 79 | Good ⚖️ |
| 40 – 59 | Fair ⚠️ |
| 20 – 39 | Poor 🔴 |
| 0 – 19 | Critical 🚫 |

---

## 🛠 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Tailwind CSS, React Router v6 |
| Backend | Node.js, Express.js |
| Database | MongoDB with Mongoose |
| OCR | Tesseract.js v5 |
| Image Upload | Multer |
| HTTP Client | Axios |
| Dev tooling | Vite, Nodemon, Concurrently |

---

## 📸 OCR Tips for Best Results

- Photograph the full ingredient list in good, even lighting
- Keep the camera parallel to the packaging (avoid angles)
- Make sure all text is in sharp focus
- Avoid glare or shadows on the text
- Higher resolution images produce better OCR accuracy
- After OCR, use the edit step to correct any misread characters

---

## 🌐 Production Build

```bash
# Build frontend
cd frontend && npm run build

# Serve backend (set NODE_ENV=production in .env)
cd backend && npm start
```

For production, serve the frontend `dist/` folder via nginx or a static host (Vercel, Netlify), and deploy the backend to Railway, Render, or a VPS.

---

## 📄 License

MIT — free to use, modify, and distribute.
