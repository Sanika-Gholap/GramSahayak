
import { useState } from 'react';
import './ReportProblem.css';

function ReportProblem() {
  const [formMessage, setFormMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleComplaintSubmit = async (event) => {
    event.preventDefault();

    const form = event.currentTarget;
    const formData = new FormData(form);

    const complaint = {
      title: formData.get('title').trim(),
      category: formData.get('category'),
      village: formData.get('village').trim(),
      description: formData.get('description').trim(),
    };

    setFormMessage('');
    setIsSubmitting(true);

    try {
      const response = await fetch(
        'http://localhost:8080/api/complaints',
        {
          method: 'POST',
          credentials: "include",
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(complaint),
        }
      );

      if (!response.ok) {
        throw new Error('Complaint submission failed');
      }

      const savedComplaint = await response.json();

      setFormMessage(
        `Complaint submitted successfully! Your complaint ID is ${savedComplaint.id}.`
      );

      form.reset();
    } catch {
      setFormMessage(
        'Could not submit your complaint. Please check that the backend is running and try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="report-page">
      <nav className="navbar">
        <a className="brand" href="/">
          <span className="brand-icon">G</span>
          GramSahayak
        </a>

        <div className="nav-links">
          <a href="/">Home</a>
          <a href="/track">Track Request</a>
        </div>
      </nav>

      <main className="complaint-section">
        <div className="section-heading">
          <span>REPORT A LOCAL ISSUE</span>
          <h2>Tell us what's wrong</h2>
          <p>
            Share a village problem so it can be recorded and tracked.
          </p>
        </div>

        <form className="complaint-form" onSubmit={handleComplaintSubmit}>
          <label htmlFor="title">Complaint title</label>
          <input
            id="title"
            name="title"
            type="text"
            placeholder="e.g. Road repair needed"
            maxLength={150}
            required
          />

          <label htmlFor="category">Problem category</label>
          <select id="category" name="category" defaultValue="" required>
            <option value="" disabled>Select a category</option>
            <option value="Water Supply">Water Supply</option>
            <option value="Roads">Roads</option>
            <option value="Drainage">Drainage</option>
            <option value="Streetlights">Streetlights</option>
            <option value="Waste Management">Waste Management</option>
            <option value="Other">Other</option>
          </select>

          <label htmlFor="village">Village name</label>
          <input
            id="village"
            name="village"
            type="text"
            placeholder="Enter your village"
            maxLength={150}
            required
          />

          <label htmlFor="description">Describe the problem</label>
          <textarea
            id="description"
            name="description"
            placeholder="Explain the issue and where it occurs..."
            rows="4"
            maxLength={2000}
            required
          />

          <button
            type="submit"
            className="primary-button"
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Submitting...' : 'Submit Complaint'}
          </button>

          {formMessage && (
            <p className="form-message" role="status" aria-live="polite">
              {formMessage}
            </p>
          )}
        </form>
      </main>

      <footer className="report-footer">
        <span>GramSahayak</span>
        <span>Connecting people with local services.</span>
      </footer>
    </div>
  );
}

export default ReportProblem;
