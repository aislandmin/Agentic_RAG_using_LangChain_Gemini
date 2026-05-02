# Agentic RAG

An interactive Retrieval-Augmented Generation (RAG) application built with **LangChain** and Google Gemini 2.5 Flash. It answers questions based on a local knowledge base and features autonomous agentic follow-ups.

## Features
- **LangChain Integration:** Orchestrates the RAG workflow and model interactions efficiently.
- **RAG Architecture:** Grounded AI responses using local data from `data/info.txt`.
- **Agentic Logic:** Autonomous decision-making to trigger follow-up queries for examples or clarifications.
- **Modern Full-Width UI:** A polished, responsive chat interface that spans the full screen.
- **Markdown Support:** Clean rendering of bold text, lists, and formatting in AI responses.
- **Visual Hierarchy:** Distinct styling for user messages, retrieved facts, and agent responses.

## Prerequisites
- Node.js (v18 or higher recommended)
- A Google Gemini API Key from [Google AI Studio](https://aistudio.google.com/)

## Project Structure

```text
agentic-rag/
├── agenticRag.js        # Backend entry point (Express + LangChain)
├── data/
│   └── info.txt         # Knowledge base for RAG retrieval
├── assets/              # Documentation assets (screenshots)
├── .env                 # Environment variables (API Key)
├── .gitignore           # Global git ignore rules
├── package.json         # Backend dependencies and scripts
└── agentic-rag-client/  # Frontend React application (Vite)
    ├── src/
    │   ├── App.jsx      # Main UI component with Markdown support
    │   └── App.css      # Custom full-width styling
    └── package.json     # Frontend dependencies
```

## Setup Instructions

### 1. Environment Configuration
Create a `.env` file in the root directory. You can use the provided `.env.example` as a template:
```bash
cp .env.example .env
```
Then, add your Google API key to the `.env` file:
```env
GOOGLE_API_KEY=your_actual_api_key_here
```

### 2. Install Dependencies
Install dependencies for both the backend and the frontend:

**Root (Backend):**
```bash
npm install
```

**Client (Frontend):**
```bash
cd agentic-rag-client
npm install
cd ..
```

## Running the Project

You need to run both the backend and frontend simultaneously.

### Start the Backend
From the root directory:
```bash
npm run dev
```
The server will start at `http://localhost:5000`.

### Start the Frontend
From the `agentic-rag-client` directory:
```bash
cd agentic-rag-client
npm run dev
```
The app will be available at `http://localhost:5173`.

## How it Works (The Agentic Flow)
1. **User Query:** You ask a question (e.g., "What is Software Engineering?").
2. **Retrieval:** The backend searches `data/info.txt` for the most relevant context.
3. **First Generation:** Gemini Pro generates a response grounded in that context.
4. **Agentic Analysis:** The backend checks the response. If it's complex or suggests an example, the agent **autonomously** performs a second search and generation to provide a practical, step-by-step example.
5. **Unified Display:** The UI displays the original query, the specific fact retrieved from your data, the initial response, and the autonomous follow-up.

## Testing the App

To see the RAG and Agentic capabilities in action, try the following test cases:

### 1. Basic Query
- **Input:** `What is software engineering?`
- **Observe:** How the agent retrieves information from `info.txt`, generates an initial response, and adapts its output based on the specific fact found.

### 2. Ambiguous Query
- **Input:** `What are circles on a sphere?`
- **Observe:** A detailed response differentiating between **small circles and great circles**, and see if the agent provides a follow-up example for clarity.

### 3. Complex Query
- **Input:** `How does RAG reduce hallucinations in generative AI?`
- **Observe:** The agent's ability to retrieve technical content, generate a grounded response, and dynamically refine the output if it detects complexity.

### 4. Triggering Agentic Behavior
- **Input:** `What is Agentic AI?`
- **Observe:** Does the agent:
    1. Retrieve the correct definition.
    2. Proactively provide examples or clarification to explain "agentic" behavior autonomously.

### 5. Proactive Follow-Up Example
- **Input:** `Explain RAG with an example.`
- **Observe:** The agent's ability to provide a step-by-step practical example to enhance understanding without being explicitly prompted for the steps.

![Application Screenshot](./assets/screenshot1.png)
