import dotenv from "dotenv";
dotenv.config();

// Import the required libraries
import express from "express";
import bodyParser from "body-parser";
import cors from "cors";
import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { HarmBlockThreshold, HarmCategory } from "@google/generative-ai";
import natural from "natural";
import { TextLoader } from "langchain/document_loaders/fs/text";

// Initialize Express server
const app = express();
const port = 5000;

// Middleware setup
app.use(bodyParser.json());
app.use(cors());

// Create a new instance of the ChatGoogleGenerativeAI model
const model = new ChatGoogleGenerativeAI({
    model: "gemini-2.5-flash",  // explicit, confirmed working
    apiVersion: "v1beta",
    maxOutputTokens: 2048,
    safetySettings: [
        {
            category: HarmCategory.HARM_CATEGORY_HARASSMENT,
            threshold: HarmBlockThreshold.BLOCK_LOW_AND_ABOVE,
        },
    ],
});

// Create a new instance of the WordTokenizer
const tokenizer = new natural.WordTokenizer();

// Function to load documents
async function loadDocuments() {
    const loader = new TextLoader("./data/info.txt");
    try {
        const docs = await loader.load();
        console.log("Loaded documents successfully.");
        return docs;
    } catch (error) {
        console.error("Error loading documents:", error);
        return [];
    }
}

// Function to retrieve relevant data from documents
function retrieveData(query, documents) {
    const queryTokens = tokenizer.tokenize(query.toLowerCase());
    let bestMatch = null;
    let highestScore = 0;

    documents.forEach((document) => {
        const sentences = document.pageContent
            .split(/[\r\n]+/)
            .filter((line) => line.trim() !== "");
        sentences.forEach((sentence) => {
            const sentenceTokens = tokenizer.tokenize(sentence.toLowerCase());
            const intersection = sentenceTokens.filter((token) =>
                queryTokens.includes(token)
            );
            const score = intersection.length;

            if (score > highestScore) {
                highestScore = score;
                bestMatch = sentence;
            }
        });
    });

    return bestMatch || "No relevant information found.";
}

// Define API endpoint for query handling
app.post("/api/query", async (req, res) => {
    const { query } = req.body;

    // Validate that query is provided and is a non-empty string
    if (!query || typeof query !== "string" || query.trim() === "") {
        return res.status(400).json({ error: "Query is required." });
    }

    try {
        if (!documents.length) {
            return res
                .status(500)
                .json({ error: "Failed to load documents or documents are empty." });
        }

        // Step 1: Retrieve relevant data
        const retrievedData = retrieveData(query, documents);
        console.log("Retrieved Data:", retrievedData);

        // Step 2: Generate the initial response
        const augmentedQuery = `${query} Considering the following fact: ${retrievedData}`;

        const initialResponse = await model.invoke([["human", augmentedQuery]]);
        console.log("Initial Response:", initialResponse.content);

        // Step 3: Dynamic follow-up
        let followUpResponse = null;
        if (
            initialResponse.content.toLowerCase().includes("clarify") ||
            initialResponse.content.toLowerCase().includes("example")
        ) {
            console.log("Agent: Asking clarifying question...");
            const followUpQuery = "Can you provide a step-by-step practical example?";
            const followUpRetrievedData = retrieveData(followUpQuery, documents);

            const followUpAugmentedQuery = followUpRetrievedData
                ? `${followUpQuery} Based on this fact: ${followUpRetrievedData}`
                : followUpQuery;

            const followUpModelResponse = await model.invoke([
                ["human", followUpAugmentedQuery],
            ]);

            followUpResponse = followUpModelResponse.content;
            console.log("Follow-Up Response:", followUpResponse);
        }

        // Send the response
        res.json({
            retrievedData,
            initialResponse: initialResponse.content,
            followUpResponse,
        });
    } catch (error) {
        console.error("Error during RAG process:", error);
        res.status(500).json({ error: "An error occurred while processing the query." });
    }
});

// Cache documents at startup to avoid reloading on every request
let documents = [];
app.listen(port, async () => {
    documents = await loadDocuments();
    console.log(`Server running at http://localhost:${port}`);
});