# AI Architecture Builder — ChatGPT Integrated (Polished)

This archive contains a full-stack scaffold with ChatGPT (OpenAI) integration:

- Backend: Node.js + Express + Sequelize + MySQL + OpenAI SDK
- Frontend: React (Vite) + Bootstrap + mermaid for diagrams
- Features: signup/login, AI builder using ChatGPT, saves results to history, renders use-case mermaid.

Quick start:
1. Start MySQL and create database `ai_arch_builder`.
2. Backend:
   - cd backend
   - npm install
   - copy .env.example to .env and set OPENAI_API_KEY and DB creds
   - npm run dev
3. Frontend:
   - cd frontend
   - npm install
   - npm run dev

API:
- POST /api/auth/signup { name,email,password }
- POST /api/auth/login { email,password }
- POST /api/builder/generate { title, prompt } (Auth header required)
- GET /api/builder/history (Auth header required)

Notes:
- If OPENAI_API_KEY is present the server will call ChatGPT to generate structured JSON.
- The ChatGPT prompt asks for JSON with keys: architecture, classDiagram, useCaseMermaid, detailedArchitecture.
