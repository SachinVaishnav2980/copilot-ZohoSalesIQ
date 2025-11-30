# Deployment Guide

## Environment Variables Setup

This project uses environment variables to store sensitive information like API keys. **NEVER commit `.env` files to git!**

### Backend Setup

1. Navigate to the `backend` directory
2. Copy the example file:
   ```bash
   cp .env.example .env
   ```
3. Open `.env` and fill in your actual API keys:
   ```env
   PORT=8000
   NODE_ENV=production
   
   # At least one LLM API key is required
   OPENAI_API_KEY=sk-...
   GEMINI_API_KEY=...
   GROQ_API_KEY=...
   DEEPSEEK_API_KEY=...
   
   # Optional: Supabase
   SUPABASE_URL=...
   SUPABASE_SERVICE_KEY=...
   ```

### Frontend Setup

1. Navigate to the `frontend/support-ui` directory
2. Copy the example file:
   ```bash
   cp .env.example .env
   ```
3. Open `.env` and set your backend API URL:
   ```env
   REACT_APP_API_URL=http://localhost:8000
   # For production: https://your-api-domain.com
   ```

## Deployment Platforms

### Vercel / Netlify (Frontend)

1. Set environment variables in your platform's dashboard:
   - `REACT_APP_API_URL` = Your backend API URL

2. Build command: `npm run build`
3. Publish directory: `build`

### Railway / Render / Heroku (Backend)

1. Set environment variables in your platform's dashboard:
   - `PORT` (usually auto-set)
   - `NODE_ENV=production`
   - `OPENAI_API_KEY`
   - `GEMINI_API_KEY`
   - `GROQ_API_KEY`
   - `DEEPSEEK_API_KEY`
   - `SUPABASE_URL` (if using)
   - `SUPABASE_SERVICE_KEY` (if using)

2. Build command: `npm install`
3. Start command: `npm start` or `node src/server.js`

## Getting API Keys

- **OpenAI**: https://platform.openai.com/api-keys
- **Google Gemini**: https://makersuite.google.com/app/apikey
- **Groq**: https://console.groq.com/keys
- **DeepSeek**: https://platform.deepseek.com/api_keys

## Important Notes

- ✅ `.env` files are already in `.gitignore` - they won't be committed
- ✅ Use `.env.example` files as templates
- ✅ Set environment variables in your deployment platform's dashboard
- ❌ Never commit actual API keys to git
- ❌ Never share your `.env` files

## Verification

After deployment, verify:
1. Backend health check: `GET /health`
2. Frontend can connect to backend API
3. Chat functionality works with at least one LLM provider

