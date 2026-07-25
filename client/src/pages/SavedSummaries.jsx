import React, { useState, useEffect } from 'react';
import { getSummaries, deleteSummary } from '../services/api';
import styles from './SavedSummaries.module.css';

export default function SavedSummaries() {
  const [summaries, setSummaries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [expandedId, setExpandedId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getSummaries();
      setSummaries(data);
    } catch (err) {
      setError(err.message || 'Failed to load summaries.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleDelete = async (id) => {
    setDeletingId(id);
    try {
      await deleteSummary(id);
      setSummaries((prev) => prev.filter((s) => s._id !== id));
      if (expandedId === id) setExpandedId(null);
    } catch (err) {
      setError(err.message || 'Failed to delete.');
    } finally {
      setDeletingId(null);
    }
  };

  const toggle = (id) => {
    setExpandedId((prev) => (prev === id ? null : id));
  };

  if (loading) {
    return <div className={styles.loading}>Loading your summaries...</div>;
  }

  return (
    <div className={styles.page}>
      <h1 className={styles.heading}>Saved summaries</h1>
      <p className={styles.lead}>View and manage your saved summaries.</p>
      {error && <div className={styles.error}>{error}</div>}
      {summaries.length === 0 && !error && (
        <p className={styles.empty}>No saved summaries yet. Generate one from the Summarize page.</p>
      )}
      <ul className={styles.list}>
        {summaries.map((s) => (
          <li key={s._id} className={styles.card}>
            <button
              type="button"
              className={styles.cardHeader}
              onClick={() => toggle(s._id)}
              aria-expanded={expandedId === s._id}
            >
              <span className={styles.cardTitle}>{s.title || 'Untitled Summary'}</span>
              <span className={styles.cardDate}>
                {new Date(s.createdAt).toLocaleDateString()}
              </span>
              <span className={styles.chevron}>{expandedId === s._id ? '▼' : '▶'}</span>
            </button>
            {expandedId === s._id && (
              <div className={styles.cardBody}>
                <section>
                  <h4>Summary</h4>
                  <p className={styles.summaryText}>{s.summary}</p>
                </section>
                {s.keyPoints?.length > 0 && (
                  <section>
                    <h4>Key points</h4>
                    <ul className={styles.keyPoints}>
                      {s.keyPoints.map((p, i) => (
                        <li key={i}>{p}</li>
                      ))}
                    </ul>
                  </section>
                )}
                <div className={styles.actions}>
                  <button
                    type="button"
                    className={styles.deleteBtn}
                    onClick={() => handleDelete(s._id)}
                    disabled={deletingId === s._id}
                  >
                    {deletingId === s._id ? 'Deleting...' : 'Delete'}
                  </button>
                </div>
              </div>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
