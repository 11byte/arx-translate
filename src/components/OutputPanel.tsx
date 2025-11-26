import React, { useState } from "react";

export default function OutputPanel({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);

  const copyText = async () => {
    if (!text) return;
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1200);
  };

  return (
    <div className="output-card" style={{ fontFamily: "Georgia" }}>
      <div className="header">
        <h2>Translation Result</h2>
        {text && (
          <button className="copy-btn" onClick={copyText}>
            {copied ? "Copied!" : "Copy"}
          </button>
        )}
      </div>

      {text ? (
        <div className="result">{text}</div>
      ) : (
        <p className="hint">No translation yet</p>
      )}

      <style>{`
        .output-card {
          width: 900px;
          max-width: 900px;
          background: var(--card-bg);
          color: var(--text);
          padding: 24px;
          border-radius: 18px;
          box-shadow: 0 6px 18px var(--card-shadow);
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .header {
          display: flex;
          justify-content: space-between;
        }

        .copy-btn {
          padding: 8px 14px;
          background: var(--accent);
          color: var(--button-text);
          border: none;
          border-radius: 10px;
          cursor: pointer;
          transition: 0.25s ease;
        }
        .copy-btn:hover {
          background: var(--accent-hover);
        }

        .result {
          background: var(--input-bg);
          padding: 16px;
          border-radius: 14px;
          border: 1px solid var(--border);
          max-height: 250px;
          overflow-y: auto;
          white-space: pre-wrap;
        }

        .hint {
          color: var(--text-soft);
          text-align: center;
          opacity: 0.8;
        }
      `}</style>
    </div>
  );
}
