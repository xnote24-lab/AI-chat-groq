# AI Chat Application

A modern AI-powered chat application built with React, Vite, and Groq API.

## Features

- 🤖 Real-time AI conversations
- ⚡ Fast responses powered by Groq
- 🎨 Beautiful, responsive UI with Tailwind CSS
- 💬 Conversation history
- 🔄 Clear chat functionality

## Technologies Used

- React 18
- Vite
- Tailwind CSS
- Groq API
- Lucide React (icons)

## Setup Instructions

### 1. Clone the repository

\`\`\`bash
git clone https://github.com/xnote24-lab/AI-chat-groq.git
cd AI-chat-groq
\`\`\`

### 2. Install dependencies

\`\`\`bash
npm install
\`\`\`

### 3. Set up environment variables

Create a `.env` file in the root directory:

\`\`\`
VITE_GROQ_API_KEY=your_groq_api_key_here
\`\`\`

Get your free API key from [Groq Console](https://console.groq.com/keys)

### 4. Run the development server

\`\`\`bash
npm run dev
\`\`\`

Open [http://localhost:5173](http://localhost:5173) in your browser.

## Deployment

### Netlify

1. Build the project: `npm run build`
2. Deploy the `dist` folder to Netlify
3. Add environment variable `VITE_GROQ_API_KEY` in Netlify settings

## Project Structure

\`\`\`
ai-chat-groq/
├── src/
│   ├── components/
│   │   ├── Header.jsx
│   │   ├── ChatMessage.jsx
│   │   ├── ChatInput.jsx
│   │   └── LoadingIndicator.jsx
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
├── .env (not committed - create your own!)
├── .gitignore
├── package.json
└── vite.config.js
\`\`\`

## License

MIT

## Author

Amit Sawant
## Angular Library Conversion

An Angular library-ready version of this project is included in:

- `angular-library/projects/ai-chat-lib/src`

A copy/paste guide for Visual Studio is available at:

- `angular-library/README.md`
