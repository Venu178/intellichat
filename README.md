# IntelliChat

IntelliChat is a responsive React workspace for conversations with Google Gemini. It includes searchable local chat history, Markdown rendering, code copying, prompt suggestions and light and dark themes.
🌐 **Live Demo:** [Open IntelliChat](https://venu178.github.io/intellichat/)

## Run locally

Install Node.js 20 or newer. In the project directory run

```powershell
npm install
Copy-Item .env.example .env
```

Get a Gemini API key from [Google AI Studio](https://aistudio.google.com/apikey), then set `GEMINI_API_KEY` in `.env`. Leave `GEMINI_MODEL` blank to select an available text model automatically, or enter a model ID available to your account.

```powershell
npm run dev
```

Open the Vite address printed in the terminal. The local server runs on port 3001 by default. If you change `PORT`, update the proxy target in `vite.config.js` to match.

## How it works

- `ChatContext.jsx` uses React state and effects to manage conversations and persist preferences in LocalStorage.
- `App.jsx` renders the sidebar, messages, composer and settings. React Router handles the settings route.
- `chatService.js` sends conversation history to the local server. `server/chat.js` uses the Google Gen AI SDK to request a response.
- Markdown is rendered with React Markdown and GitHub Flavored Markdown. The key stays on the server.

## Production build

```powershell
npm run build
npm start
```

The server serves `dist` and the API from the same origin. Deploy to a Node hosting service and configure `GEMINI_API_KEY` as an environment variable. GitHub Pages alone cannot run the backend. For public deployment, add user access controls and usage limits appropriate to your audience and API budget.

Conversation history is stored in this browser. Clearing it in Settings removes the local copies. API responses require a valid key and available Gemini quota.
