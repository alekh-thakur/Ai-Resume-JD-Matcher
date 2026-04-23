# 🚀 AI Resume ↔ Job Description Matcher

An AI-powered web application that analyzes a candidate's resume against a job description and provides a match score, missing skills, and actionable suggestions.

---

## 📌 Features

* 📄 Upload resume (PDF support)
* 🧠 AI-based resume vs job description analysis
* 📊 Match score (ATS-style)
* ❌ Missing skills detection
* 💡 Improvement suggestions
* ⚡ Fast and responsive UI (built with React + Tailwind)

---

## Tech Stack

### Frontend

* React.js
* Tailwind CSS

### Backend

* Node.js
* Express.js
* GEMINI API

---

## 📂 Project Structure

```
MiniProject/
│
├── client/        # React frontend
│   ├── src/
│   └── package.json
│
├── server/        # Express backend
│   ├── server.js
│   ├── .env
│   └── package.json
│
└── README.md
```



## ⚙️ Setup Instructions


### 2️⃣ Setup Backend

```
cd server
npm install
```

Create a `.env` file inside `server/`:

```
GEMINI_API_KEY=your_api_key_here
```

Start backend:

```
node server.js
```

---

###  Setup Frontend

```
cd client
npm install
npm start
```

Add proxy in `client/package.json`:

```
"proxy": "http://localhost:5000"
```

---

## How It Works

1. User uploads resume (PDF)
2. Text is extracted from the file
3. User enters Job Description
4. Frontend sends data to backend (`/analyze`)
5. Backend calls OpenAI API
6. AI returns:

   * Match Score
   * Missing Skills
   * Suggestions
7. Results displayed on UI



## Security Note

* API key is stored securely in backend `.env`
* Never expose API keys in frontend


## Future Improvements

* Drag & drop resume upload
* Better ATS scoring algorithm
* Highlight missing keywords visually
* User authentication & dashboard
* Deployment (Vercel + Render)



## Author

Alekh 


## If you like this project

Give it a ⭐ on GitHub and feel free to contribute!
