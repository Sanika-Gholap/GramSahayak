
import { useState } from 'react';
import { Link } from 'react-router-dom';
import './RequestDocument.css';

const API_URL = 'http://localhost:8080/api/document-requests';

function RequestDocument() {
  const [formMessage, setFormMessage] = useState('');
  const [messageType, setMessageType] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [requestId, setRequestId] = useState(null);

  const handleSubmit = async (event) => {
    event.preventDefault();

    const form = event.currentTarget;
    const formData = new FormData(form);

    const request = {
      applicantName: formData.get('applicantName').trim(),
      village: formData.get('village').trim(),
      documentType: formData.get('documentType'),
      purpose: formData.get('purpose').trim(),
    };

    setFormMessage('');
    setMessageType('');
    setRequestId(null);
    setIsSubmitting(true);

    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        credentials: "include",
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify(request),
      });

      if (!response.ok) {
        const responseText = await response.text();
        throw new Error(
          `Server returned ${response.status} ${response.statusText}` +
          (responseText ? `: ${responseText}` : '')
        );
      }

      const savedRequest = await response.json();

      setRequestId(savedRequest.id);
      setMessageType('success');
      setFormMessage(
        `Request submitted successfully! Your request ID is ${savedRequest.id}.`
      );

      form.reset();
    } catch (error) {
      console.error('Document request error:', error);
      setMessageType('error');

      setFormMessage(
        error instanceof TypeError
          ? 'Unable to connect to the backend. Check Spring Boot on port 8080 and your CORS configuration.'
          : error.message || 'Unable to submit your document request.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="document-page">
      <nav className="navbar">
        <Link className="brand" to="/">
          <span className="brand-icon">G</span>
          GramSahayak
        </Link>

        <div className="nav-links">
          <Link to="/">Home</Link>
          <Link to="/report">Report a Problem</Link>
          <Link to="/track">Track Request</Link>
        </div>
      </nav>

      <main className="document-section">
        <div className="section-heading">
          <span>GRAM PANCHAYAT SERVICES</span>
          <h2>Request a Document</h2>
          <p>
            Apply for a village-level document or service.
            Keep your request ID to check its progress later.
          </p>
        </div>

        <form className="document-form" onSubmit={handleSubmit}>
          <label htmlFor="applicantName">Applicant name</label>
          <input
            id="applicantName"
            name="applicantName"
            type="text"
            placeholder="Enter applicant name"
            maxLength={150}
            required
          />

          <label htmlFor="village">Village name</label>
          <input
            id="village"
            name="village"
            type="text"
            placeholder="Enter village name"
            maxLength={150}
            required
          />

          <label htmlFor="documentType">Document or service required</label>
          <select
            id="documentType"
            name="documentType"
            defaultValue=""
            required
          >
            <option value="" disabled>
              Select a document or service
            </option>
            <option value="MGNREGA Job Card">MGNREGA Job Card (मनरेगा जॉब कार्ड)</option>
            <option value="Income Certificate Inquiry Report">Income Certificate Inquiry Report (उत्पन्न प्रमाणपत्रासाठी चौकशी अहवाल)</option>
            <option value="Consent Letter">Consent Letter (संमतीपत्र)</option>
            <option value="Gift Deed">Gift Deed (बक्षीसपत्र)</option>
            <option value="Residence Certificate">Residence Certificate (रहिवासी दाखला)</option>
            <option value="Birth Certificate">Birth Certificate (जन्म दाखला)</option>
            <option value="Death Certificate">Death Certificate (मृत्यू दाखला)</option>
            <option value="No-Dues Certificate">No-Dues Certificate (थकबाकी नसल्याचा दाखला)</option>
            <option value="Property Assessment Extract - Form 8">Property Assessment Extract - Form 8 (नमुना ८ असेसमेंट उतारा)</option>
            <option value="Below Poverty Line Certificate">Below Poverty Line Certificate (दारिद्र्यरेषेखालील दाखला)</option>
            <option value="Other">Other Gram Panchayat Service (इतर ग्रामपंचायत सेवा)</option>
          </select>

          <label htmlFor="purpose">Purpose of request</label>
          <textarea
            id="purpose"
            name="purpose"
            placeholder="Explain why you need this document or service"
            rows={4}
            maxLength={1000}
            required
          />

          <button
            type="submit"
            className="primary-button"
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Submitting...' : 'Submit Request'}
          </button>

          {formMessage && (
            <div className={`document-message ${messageType}`} role="status" aria-live="polite">
              <p>{formMessage}</p>
              {messageType === 'success' && requestId !== null && (
                <p>Save this ID: <strong>{requestId}</strong></p>
              )}
            </div>
          )}
        </form>

        <p className="document-note">
          Availability and issuing authority vary by document.
          Please confirm requirements with your Gram Panchayat.
        </p>
      </main>

      <footer className="document-footer">
        <span>GramSahayak</span>
        <span>Connecting people with local services.</span>
      </footer>
    </div>
  );
}

export default RequestDocument;
