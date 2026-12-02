import { useState } from "react";
import {
  MAX_NOTE_LENGTH,
  checkNote,
  explainAvailability,
  type ExplanationContext,
  type ExplanationMode,
} from "../domain/explanation";

interface ExplainPanelProps {
  context: ExplanationContext;
}

const MODE_LABELS: { value: ExplanationMode; label: string }[] = [
  { value: "normal", label: "Mock: Normal" },
  { value: "timeout", label: "Mock: Timeout" },
  { value: "error", label: "Mock: Error" },
];

export function ExplainPanel({ context }: ExplainPanelProps) {
  const [note, setNote] = useState("");
  const [mode, setMode] = useState<ExplanationMode>("normal");
  const [explanation, setExplanation] = useState<string | null>(null);
  const [usedFallback, setUsedFallback] = useState(false);
  const [loading, setLoading] = useState(false);

  const validation = checkNote(note);
  const canExplain = !loading && validation.valid;

  const handleExplain = async () => {
    setLoading(true);
    const outcome = await explainAvailability(context, note, mode);
    setExplanation(outcome.result.explanation);
    setUsedFallback(outcome.result.usedFallback);
    setLoading(false);
  };

  return (
    <section className="card explain-card" aria-label="AI-generated explanation">
      <div className="explain-head">
        <h2 className="section-title">Explain availability</h2>
        <span className="ai-badge">AI-generated</span>
      </div>
      <p className="hint">
        An AI-generated summary of the result above. It is not the official booking status.
      </p>

      <div className="explain-controls">
        <div className="field explain-note">
          <label htmlFor="explain-note">Question or note (optional)</label>
          <input
            id="explain-note"
            type="text"
            value={note}
            maxLength={MAX_NOTE_LENGTH + 10}
            aria-invalid={!validation.valid}
            placeholder="e.g. Can we extend this after lunch?"
            onChange={(e) => setNote(e.target.value)}
          />
          {!validation.valid && <span className="field-error">{validation.error}</span>}
        </div>

        <div className="field explain-mode">
          <label htmlFor="explain-mode">Explanation source</label>
          <select
            id="explain-mode"
            value={mode}
            onChange={(e) => setMode(e.target.value as ExplanationMode)}
          >
            {MODE_LABELS.map((m) => (
              <option key={m.value} value={m.value}>
                {m.label}
              </option>
            ))}
          </select>
        </div>

        <button className="btn btn-primary" disabled={!canExplain} onClick={handleExplain}>
          {loading ? "Explaining…" : "Explain availability"}
        </button>
      </div>

      {explanation !== null && (
        <div className={`explain-result ${usedFallback ? "explain-fallback" : ""}`}>
          <span className="ai-badge">AI-generated</span>
          <p>{explanation}</p>
        </div>
      )}
    </section>
  );
}
