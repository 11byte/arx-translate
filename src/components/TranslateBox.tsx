import React, { useState } from "react";
import { translateFile } from "../api";

export default function TranslateBox({
  file,
  onResult,
}: {
  file: File | null;
  onResult: (text: string) => void;
}) {
  const [lang, setLang] = useState("en");
  const [loading, setLoading] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  // Glossary state
  const [word, setWord] = useState("");
  const [meaning, setMeaning] = useState("");
  const [glossary, setGlossary] = useState<{ word: string; meaning: string }[]>(
    []
  );

  // Translation handlers
  // inside TranslateBox.tsx
  const handleFile = async () => {
    if (!file) return alert("Select a file first");
    setLoading(true);
    try {
      const res = await translateFile(file, lang);
      // res might be { translation: "...", positions: [...] } or a string
      const text = typeof res === "string" ? res : res.translation ?? "";
      onResult(text);
      // if you want positions for overlay:
      // if (!Array.isArray(res) && res.positions) setPositions(res.positions)
    } catch (err) {
      const e = err as any;
      console.error("AXIOS ERROR (full):", err);
      console.error("err.message:", e.message);
      console.error("err.code:", e.code);
      console.error("err.config:", e.config);
      if (e.response) {
        console.error("err.response.status:", e.response.status);
        console.error("err.response.data:", e.response.data);
        console.error("err.response.headers:", e.response.headers);
      } else if (e.request) {
        console.error("No response received, err.request:", e.request);
      } else {
        console.error("Axios setup error (before request):", err);
      }
      alert("Request failed: " + (e.message || "unknown"));
    } finally {
      setLoading(false);
    }
  };

  // Glossary handlers
  const addToGlossary = () => {
    if (!word.trim() || !meaning.trim())
      return alert("Enter both word and meaning");
    setGlossary([...glossary, { word: word.trim(), meaning: meaning.trim() }]);
    setWord("");
    setMeaning("");
  };

  return (
    <div className="translate-card" style={{ fontFamily: "Georgia" }}>
      <h2>Translate</h2>

      <label className="label" style={{ margin: "5px", color: "navy" }}>
        Target Language
      </label>

      <div className="custom-select">
        <div
          className="select-trigger"
          onClick={() => setDropdownOpen(!dropdownOpen)}
        >
          {lang === "en" ? "English" : "Hindi"}
        </div>

        {dropdownOpen && (
          <div className="options">
            <div
              className="option"
              onClick={() => {
                setLang("en");
                setDropdownOpen(false);
              }}
            >
              English
            </div>
            <div
              className="option"
              onClick={() => {
                setLang("hi");
                setDropdownOpen(false);
              }}
            >
              Hindi
            </div>
          </div>
        )}
      </div>

      <button className="btn" disabled={!file || loading} onClick={handleFile}>
        {loading ? "Translating..." : "Translate File"}
      </button>

      <div className="divider" />

      {/* Local Glossary Section */}
      <h3>Local Glossary</h3>

      <input
        type="text"
        placeholder="Enter word"
        className="word-input"
        value={word}
        onChange={(e) => setWord(e.target.value)}
      />

      <textarea
        placeholder="Enter meaning"
        className="meaning-input"
        value={meaning}
        onChange={(e) => setMeaning(e.target.value)}
      />

      <button className="btn" onClick={addToGlossary}>
        Add Word to Glossary
      </button>

      {/* Glossary List */}
      {glossary.length > 0 && (
        <div className="glossary-list">
          {glossary.map((entry, idx) => (
            <div key={idx} className="glossary-item">
              <strong>{entry.word}</strong>: {entry.meaning}
            </div>
          ))}
        </div>
      )}

      <style>{`
        .translate-card {
          background: var(--card-bg);
          color: var(--text);
          padding: 22px;
          border-radius: 18px;
          box-shadow: 0 6px 18px var(--card-shadow);
        }

        h2, h3 {
          margin-bottom: 10px;
        }

        .label {
          color: var(--text-soft);
          font-size: 0.9rem;
        }

        .custom-select {
          position: relative;
          margin-bottom: 14px;
        }

        .select-trigger {
          background: var(--input-bg);
          border: 1px solid var(--border);
          padding: 10px;
          border-radius: 12px;
          cursor: pointer;
          transition: 0.25s ease;
        }

        .select-trigger:hover {
          border-color: var(--border-hover);
        }

        .options {
          position: absolute;
          background: var(--card-bg);
          border: 1px solid var(--border);
          border-radius: 12px;
          width: 100%;
          margin-top: 6px;
          z-index: 10;
          box-shadow: 0 6px 14px var(--card-shadow);
        }

        .option {
          padding: 10px;
          cursor: pointer;
        }

        .option:hover {
          background: var(--accent-soft);
        }

        .btn {
          width: 100%;
          padding: 10px;
          background: var(--accent);
          color: white;
          border: none;
          border-radius: 12px;
          cursor: pointer;
          transition: 0.25s;
          margin-top: 10px;
        }

        .btn:hover {
          background: var(--accent-hover);
        }

        .divider {
          height: 1px;
          background: var(--border);
          margin: 14px 0;
        }

        .word-input {
          width: 100%;
          padding: 10px;
          border-radius: 12px;
          border: 1px solid var(--border);
          margin-bottom: 8px;
          background: var(--input-bg);
          color: var(--text);
        }

        .word-input:focus {
          outline: none;
          border-color: var(--border-strong);
        }

        .meaning-input {
          width: 100%;
          height: 80px;
          padding: 10px;
          border-radius: 12px;
          border: 1px solid var(--border);
          background: var(--input-bg);
          color: var(--text);
          resize: none;
        }

        .meaning-input:focus {
          outline: none;
          border-color: var(--border-strong);
        }

        .glossary-list {
          margin-top: 14px;
          padding: 12px;
          background: var(--input-bg);
          border-radius: 12px;
          max-height: 200px;
          overflow-y: auto;
        }

        .glossary-item {
          padding: 6px 0;
          border-bottom: 1px solid var(--border);
        }

        .glossary-item:last-child {
          border-bottom: none;
        }
      `}</style>
    </div>
  );
}
