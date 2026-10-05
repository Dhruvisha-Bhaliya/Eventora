import React, { useEffect, useState } from 'react';
import '../../../styles/user/Interests.css';
import {
  getInterestCategories,
  getMyInterests,
  saveMyInterests,
} from '../../../services/api';

const InterestPicker = ({ onSaved, onCancel }) => {
  const [cats, setCats] = useState([]);
  const [selected, setSelected] = useState([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([getInterestCategories(), getMyInterests()])
      .then(([c, mine]) => {
        setCats(c);
        setSelected(mine.category_ids);
      })
      .catch((e) => setError(e.message));
  }, []);

  const toggle = (id) =>
    setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));

  const save = async () => {
    try {
      setSaving(true);
      setError('');
      await saveMyInterests(selected);
      onSaved?.();
    } catch (e) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      {error && <p className="int-error">{error}</p>}

      <div className="int-grid">
        {cats.map((c) => {
          const active = selected.includes(c.category_id);
          return (
            <button
              key={c.category_id}
              type="button"
              className={active ? 'int-chip active' : 'int-chip'}
              onClick={() => toggle(c.category_id)}
            >
              {active && <span className="tick">✓</span>}
              {c.name}
            </button>
          );
        })}
      </div>

      <div className="int-footer">
        <span className="int-count">{selected.length} selected</span>
        <div className="int-actions">
          {onCancel && (
            <button type="button" className="int-btn-ghost" onClick={onCancel}>
              Cancel
            </button>
          )}
          <button
            type="button"
            className="int-btn-primary"
            onClick={save}
            disabled={saving || !selected.length}
          >
            {saving ? 'Saving...' : 'Save interests'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default InterestPicker;