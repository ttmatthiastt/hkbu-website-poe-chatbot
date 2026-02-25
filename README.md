# University Website + Poe Chatbot

Academic Project  
A full-stack website with an integrated Poe-powered chatbot.  
The chatbot is able to provide information about and relevant to Hong Kong Baptist University (HKBU).

------------------------------------------------------------
PROJECT OVERVIEW
------------------------------------------------------------

This project combines a frontend user interface with a Node.js/Express backend API.  
It integrates a Poe chatbot and includes live news scraping from the official HKBU website.

The system is designed for learning purposes and demonstrates:

- API integration
- Backend routing
- Web scraping
- Simple keyword-based knowledge retrieval
- Frontend-backend communication
- Environment variable handling
- CORS configuration

------------------------------------------------------------
FEATURES
------------------------------------------------------------

1. Poe-Powered Chatbot Endpoint
   - Endpoint: POST /ask
   - Uses the "buddybu" Poe bot
   - API key is loaded securely from a .env file (POE_API_KEY)
   - Returns chatbot-generated responses to frontend

2. Live HKBU “What’s New” News Fetching
   - Endpoint: GET /hkbu-news?limit=5
   - Scrapes HKBU’s public “What’s New” page
   - Parses HTML using Cheerio
   - Returns latest news titles + absolute URLs as JSON
   - Fetches news in real time when requested

3. Chat Shortcuts
   Special handling for common queries such as:
   - "latest HKBU news"
   - "what’s new"
   - "Facilities"
   - "Campus Map"
   - and other predefined shortcuts

4. Simple Keyword-Based “RAG” / Knowledge Base
   - Provides structured answers for common topics:
     - Faculties
     - Accommodation
     - Student Affairs
     - Facilities
   - Returns official HKBU links
   - Uses keyword matching logic in backend

5. Frontend Integration Ready
   - CORS enabled using cors()
   - JSON request parsing enabled using express.json()
   - Designed for easy frontend-backend communication

------------------------------------------------------------
REPOSITORY STRUCTURE
------------------------------------------------------------

frontend/   → User interface (static files)
backend/    → Express API server

------------------------------------------------------------
PREREQUISITES
------------------------------------------------------------

- Node.js installed
- npm installed

------------------------------------------------------------
DEMO
------------------------------------------------------------

Screenshots included in the /screenshots folder:

- screenshots/home.png          → Homepage
- screenshots/demo.png          → Chatbot demo
- screenshots/language.png      → Multiple language support
- screenshots/night.png         → Night mode
- screenshots/news_fetching.png          → News fetching feature

------------------------------------------------------------
LIVE HKBU NEWS (REAL-TIME FETCHING)
------------------------------------------------------------

The backend includes a live “latest news” feature that fetches the newest items from HKBU’s public “What’s New” page at request time.

HTML parsing is handled via Cheerio.

------------------------------------------------------------
SETUP INSTRUCTIONS
------------------------------------------------------------

Backend (API Server):

cd backend
npm install
node server.js

Frontend (Static Files):

Option A – VS Code Live Server
1. Open the project folder in VS Code
2. Right-click frontend/index.html
3. Select “Open with Live Server” (or click “Go Live”)

Option B – Python Simple HTTP Server

cd frontend
python -m http.server 8000

Then open the following in your browser:
http://localhost:8000

------------------------------------------------------------
ENVIRONMENT VARIABLES
------------------------------------------------------------

Create a .env file inside the backend folder:

POE_API_KEY=your_api_key_here


------------------------------------------------------------
NOTES
------------------------------------------------------------

- It is not an official university system.
- All HKBU content belongs to Hong Kong Baptist University.
