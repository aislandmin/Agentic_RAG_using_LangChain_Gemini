import React, { useState } from "react";
import axios from "axios";
import ReactMarkdown from "react-markdown";
import "./App.css";

const App = () => {
  const [query, setQuery] = useState("");
  const [conversation, setConversation] = useState([]);
  const [loading, setLoading] = useState(false);

  const sendQuery = async () => {
    if (!query.trim()) return;

    setLoading(true);
    try {
      const response = await axios.post("http://localhost:5000/api/query", {
        query,
      });

      const { retrievedData, initialResponse, followUpResponse } = response.data;

      const newConversation = [
        ...conversation,
        { role: "user", content: query },
        { role: "retrieved", content: retrievedData },
        { role: "agent", content: initialResponse },
      ];

      if (followUpResponse) {
        newConversation.push({
          role: "agent",
          content: followUpResponse,
        });
      }

      setConversation(newConversation);
    } catch (error) {
      console.error("Error communicating with the backend:", error);
      alert("An error occurred while processing your request.");
    } finally {
      setQuery("");
      setLoading(false);
    }
  };

  return (
    <div className="app">
      <h1>Agentic RAG Client</h1>

      <div className="conversation-box">
        {conversation.map((message, index) => (
          <div key={index} className={`message ${message.role}`}>
            <div className="role-label">
              {message.role === "user" ? "You" : message.role === "retrieved" ? "System (Retrieved Fact)" : "Agent"}
            </div>
            <div className="content">
              {message.role === "user" ? (
                message.content
              ) : (
                <ReactMarkdown>{message.content}</ReactMarkdown>
              )}
            </div>
          </div>
        ))}
      </div>

      <div className="input-container">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Type your query..."
          disabled={loading}
        />
        <button onClick={sendQuery} disabled={loading}>
          {loading ? "Processing..." : "Send"}
        </button>
      </div>
    </div>
  );
};

export default App;
