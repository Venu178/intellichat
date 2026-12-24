# IntelliChat on GitHub Pages

Run npm install, then npm run build:pages. Commit and push the source files and docs folder to the intellichat repository.

On GitHub, open Settings > Pages. Under Build and deployment choose Deploy from a branch, select main and /docs, then Save.

The expected address is https://venu178.github.io/intellichat/.

GitHub Pages hosts the frontend only. Live chat also requires a separately running server. Once a server is available, set VITE_CHAT_API_URL to its full chat endpoint when building the frontend, then rebuild and publish docs again. The endpoint should accept the same request and return the same response as the local chat server. Without it, the hosted interface displays a message when chat is submitted.
