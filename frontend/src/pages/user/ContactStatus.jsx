import { useState } from 'react';
import { Link } from 'react-router-dom';

import MainLayout from '../../layouts/user/MainLayout';
import Toast from '../../components/user/Toast';
import { lookupContactStatus } from '../../services/api';
import '../../styles/user/Contact.css';

const STATUS_LABELS = {
  NEW: 'New',
  IN_PROGRESS: 'In progress',
  RESOLVED: 'Resolved',
};

const ContactStatus = () => {
  const [referenceId, setReferenceId] = useState('');
  const [email, setEmail] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setResult(null);

    try {
      const data = await lookupContactStatus(referenceId, email);
      setResult(data);
    } catch (error) {
      setToast({
        type: 'error',
        message: error.message || 'Unable to check contact status.',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <MainLayout>
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
      <div className="contact-page">
        <div className="contact-header">
          <h1>Check Contact Status</h1>
          <p>Enter your reference ID and the email used in your message.</p>
        </div>

        <div className="contact-status-card">
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="reference-id">Reference ID</label>
              <input
                id="reference-id"
                type="number"
                min="1"
                value={referenceId}
                onChange={(event) => setReferenceId(event.target.value)}
                placeholder="Example: 42"
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="status-email">Email address</label>
              <input
                id="status-email"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="Enter your email"
                required
              />
            </div>
            <button
              type="submit"
              className="contact-submit"
              disabled={loading}
            >
              {loading ? 'Checking...' : 'Check Status'}
            </button>
          </form>

          {result && (
            <div className="contact-status-result" role="status">
              <span>Reference #{result.contact_message_id}</span>
              <h2>{result.subject}</h2>
              <strong className={`contact-status-badge is-${result.status.toLowerCase()}`}>
                {STATUS_LABELS[result.status]}
              </strong>
            </div>
          )}

          <Link className="contact-status-back" to="/contact">
            Send another message
          </Link>
        </div>
      </div>
    </MainLayout>
  );
};

export default ContactStatus;
