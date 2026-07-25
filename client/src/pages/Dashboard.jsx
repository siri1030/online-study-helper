import React, { useState } from 'react';
import { generateSummary, saveSummary } from '../services/api';
import styles from './Dashboard.module.css';

export default function Dashboard() {
  const [notes, setNotes] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [saveLoading, setSaveLoading] = useState(false);
  const [error, setError] = useState('');
  const [saveTitle, setSaveTitle] = useState('');
  const [saved, setSaved] = useState(false);

  const handleGenerate = async () => {
    if (!notes.trim()) {
      setError('Paste your study notes first.');
      return;
    }
    setError('');
    setResult(null);
    setLoading(true);
    try {
      const data = await generateSummary(notes.trim());
      setResult(data);
      setSaveTitle('');
      setSaved(false);
    } catch (err) {
      setError(err.message || 'Failed to generate summary.');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!result) return;
    setSaveLoading(true);
    setError('');
    try {
      await saveSummary({
        title: saveTitle.trim() || 'Untitled Summary',
        originalText: notes,
        summary: result.summary,
        keyPoints: result.keyPoints,
      });
      setSaved(true);
    } catch (err) {
      setError(err.message || 'Failed to save.');
    } finally {
      setSaveLoading(false);
    }
  };

  return (
    <div className={styles.dashboard}>
      <h1 className={styles.heading}>Summarize your notes</h1>
      <p className={styles.lead}>
        Paste your study material below. AI will generate a summary and key points.
      </p>

      <div className={styles.inputSection}>
        <label className={styles.label}>Study notes</label>
        <textarea
          className={styles.textarea}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Paste or type your lecture notes, textbook excerpts, or any long study material here..."
          rows={8}
          disabled={loading}
        />
        <button
          type="button"
          className={styles.primaryBtn}
          onClick={handleGenerate}
          disabled={loading || !notes.trim()}
        >
          {loading ? 'Generating...' : 'Generate summary'}
        </button>
      </div>

      {error && <div className={styles.error}>{error}</div>}

      {result && (
        <div className={styles.result}>
          <h2 className={styles.resultTitle}>Summary</h2>
          <div className={styles.summaryText}>{result.summary}</div>
          <h3 className={styles.keyPointsTitle}>Key points</h3>
          <ul className={styles.keyPoints}>
            {result.keyPoints.map((point, i) => (
              <li key={i}>{point}</li>
            ))}
          </ul>
          <div className={styles.saveRow}>
            <input
              type="text"
              className={styles.saveInput}
              value={saveTitle}
              onChange={(e) => setSaveTitle(e.target.value)}
              placeholder="Title for this summary (optional)"
              disabled={saveLoading}
            />
            <button
              type="button"
              className={styles.saveBtn}
              onClick={handleSave}
              disabled={saveLoading || saved}
            >
              {saved ? 'Saved' : saveLoading ? 'Saving...' : 'Save summary'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
