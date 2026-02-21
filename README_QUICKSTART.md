# VectorShift-style No-Code AI – Quick Start

## Setup

### Backend (Python)

```bash
cd backend-20260221T182355Z-1-001/backend
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

### Frontend (React)

```bash
cd frontend-20260221T182355Z-1-001/frontend
npm install
npm start
```

The frontend will run on http://localhost:3000 and proxy API calls to the backend at http://localhost:8000.

## Usage

1. **Add an Agent node**  
   Open the VectorShift tab in the left sidebar and drag the **Agent** node onto the canvas.

2. **Configure the Agent**  
   Click the Agent node to open the config panel on the right:
   - **API Key**: Enter your OpenAI (or compatible) API key
   - **Base URL** (optional): Custom endpoint, e.g. `https://api.openai.com/v1` or a proxy
   - **Validate API Key**: Click to check your API key
   - **Prompt / Instructions**: Enter the system prompt or instructions for the agent

3. **Run**  
   - Use **Run Agent** in the config panel to run the selected node, or  
   - Use the green **Run** button in the header to run the whole workflow

## Backend API

- `POST /api/validate` – Validate API key for a provider  
- `POST /api/run` – Run a single agent with a prompt  
- `POST /api/workflow/run` – Run the full workflow (all agent nodes)

## Environment

- `REACT_APP_API_URL` – Backend base URL (leave empty to use proxy)
- Backend listens on port 8000 by default
