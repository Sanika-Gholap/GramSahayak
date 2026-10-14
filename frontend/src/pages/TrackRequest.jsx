
import { useState } from 'react';
import { Link } from 'react-router-dom';
import './TrackRequest.css';

const API_URL = 'http://localhost:8080/api';

function getStatusLabel(status) {
  const labels = {
    SUBMITTED: 'Submitted',
    IN_PROGRESS: 'In Progress',
    COMPLETED: 'Completed',
  };

  return labels[status] || status || 'Not specified';
}

async function readApiResponse(response) {
  if (response.status === 404) throw new Error('NOT_FOUND');
  if (response.status === 401) throw new Error('UNAUTHORIZED');
  if (response.status === 403) throw new Error('FORBIDDEN');
  if (!response.ok) throw new Error(`SERVER_ERROR_${response.status}`);

  const contentType = response.headers.get('content-type') || '';

  if (!contentType.toLowerCase().includes('application/json')) {
    throw new Error('INVALID_RESPONSE');
  }

  try {
    return await response.json();
  } catch {
    throw new Error('INVALID_RESPONSE');
  }
}

function TrackRequest() {
  const [requestType, setRequestType] = useState('complaint');
  const [requestId, setRequestId] = useState('');
  const [request, setRequest] = useState(null);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleTrack = async (event) => {
    event.preventDefault();

    const id = requestId.trim();

    if (!/^[1-9]\d*$/.test(id)) {
      setRequest(null);
      setError('Enter a valid positive request ID.');
      return;
    }

    setRequest(null);
    setError('');
    setIsLoading(true);

    const endpoint =
      requestType === 'complaint' ? 'complaints' : 'document-requests';

    try {
      const response = await fetch(
        `${API_URL}/${endpoint}/${encodeURIComponent(id)}`,
        {
          method: 'GET',
          headers: {
            Accept: 'application/json',
          },
          credentials: 'include',
        }
      );

      const data = await readApiResponse(response);
      setRequest(data);
    } catch (err) {
      console.error('Tracking error:', err);

      if (err instanceof TypeError) {
        setError(
          'Unable to connect to the server. Check that Spring Boot is running on port 8080.'
        );
      } else {
        switch (err.message) {
          case 'NOT_FOUND':
            setError(
              'No request was found with this ID and request type. Check the ID and try again.'
            );
            break;

          case 'UNAUTHORIZED':
            setError(
              'Your session has expired or you are not logged in. Please log in and try again.'
            );
            break;

          case 'FORBIDDEN':
            setError(
              'You do not have permission to access this request.'
            );
            break;

          case 'INVALID_RESPONSE':
            setError(
              'The server returned an unexpected response. Please try again.'
            );
            break;

          default:
            setError(
              err.message.startsWith('SERVER_ERROR_')
                ? `The server encountered an error (${err.message.replace(
                    'SERVER_ERROR_',
                    ''
                  )}). Please try again later.`
                : 'Unable to retrieve request details. Please try again.'
            );
        }
      }
    } finally {
      setIsLoading(false);
    }
  };

  const isDocumentRequest = requestType === 'document';
  const isCompleted = request?.status === 'COMPLETED';
  const isPrintablePdf =
    isDocumentRequest && request?.deliveryType === 'PRINTABLE_PDF';
  const hasPdf =
    isPrintablePdf && request?.documentAvailable === true;

  const pdfUrl = request
    ? `${API_URL}/document-requests/${encodeURIComponent(
        request.id
      )}/document`
    : '';

  return (
    <div className="track-page">
      <nav className="navbar">
        <Link className="brand" to="/home">
          <span className="brand-icon">G</span>
          GramSahayak
        </Link>

        <div className="nav-links">
          <Link to="/home">Home</Link>
          <Link to="/report">Report a Problem</Link>
          <Link to="/documents">Request a Document</Link>
        </div>
      </nav>

      <main className="track-section">
        <div className="section-heading">
          <span>GRAM PANCHAYAT SERVICES</span>
          <h2>Track Your Request</h2>
          <p>
            Check the status of a reported problem or document request
            using your request ID.
          </p>
        </div>

        <form className="track-form" onSubmit={handleTrack}>
          <label htmlFor="requestType">Select request type</label>
          <select
            id="requestType"
            value={requestType}
            onChange={(event) => {
              setRequestType(event.target.value);
              setRequest(null);
              setError('');
            }}
            required
          >
            <option value="complaint">Reported Problem</option>
            <option value="document">Document Request</option>
          </select>

          <label htmlFor="requestId">Request ID</label>
          <input
            id="requestId"
            type="text"
            inputMode="numeric"
            pattern="[1-9][0-9]*"
            placeholder="Enter your request ID"
            value={requestId}
            onChange={(event) => {
              setRequestId(event.target.value);
              setError('');
            }}
            required
          />

          <button
            type="submit"
            className="primary-button"
            disabled={isLoading}
          >
            {isLoading ? 'Checking...' : 'Track Request'}
          </button>
        </form>

        {error && (
          <div className="track-error" role="alert">
            {error}
          </div>
        )}

        {request && (
          <div className="request-details">
            <h3>Request Details</h3>

            <p>
              <strong>Request ID:</strong> {request.id}
            </p>

            <p>
              <strong>Request Type:</strong>{' '}
              {isDocumentRequest ? 'Document Request' : 'Reported Problem'}
            </p>

            {isDocumentRequest ? (
              <>
                <p>
                  <strong>Applicant Name:</strong> {request.applicantName}
                </p>
                <p>
                  <strong>Document:</strong> {request.documentType}
                </p>
                <p>
                  <strong>Village:</strong> {request.village}
                </p>
                <p>
                  <strong>Purpose:</strong> {request.purpose}
                </p>
              </>
            ) : (
              <>
                <p>
                  <strong>Title:</strong> {request.title}
                </p>
                <p>
                  <strong>Category:</strong> {request.category}
                </p>
                <p>
                  <strong>Village:</strong> {request.village}
                </p>
                <p>
                  <strong>Description:</strong> {request.description}
                </p>
              </>
            )}

            <p className="request-status">
              <strong>Status:</strong> {getStatusLabel(request.status)}
            </p>

            {isDocumentRequest && (
              <div className="delivery-info">
                {!isCompleted ? (
                  <>
                    <h4>
                      {request.status === 'IN_PROGRESS'
                        ? 'Request In Progress'
                        : 'Request Submitted'}
                    </h4>
                    <p>
                      {request.status === 'IN_PROGRESS'
                        ? 'Your request is being processed by the Gram Panchayat.'
                        : 'Your request has been submitted successfully. Collection details will be provided once your document is ready.'}
                    </p>
                  </>
                ) : isPrintablePdf ? (
                  hasPdf ? (
                    <>
                      <h4>Document Ready</h4>
                      <p>
                        Your document is ready. You can view and print the
                        approved PDF using the option below.
                      </p>

                      {request.documentFileName && (
                        <p>
                          <strong>File:</strong> {request.documentFileName}
                        </p>
                      )}

                      <a
                        href={pdfUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="primary-button pdf-button"
                        onClick={async (event) => {
                          event.preventDefault();

                          try {
                            const response = await fetch(pdfUrl, {
                              method: 'GET',
                              credentials: 'include',
                            });

                            if (!response.ok) {
                              throw new Error(
                                response.status === 401
                                  ? 'Please log in again to view this document.'
                                  : 'Unable to open the PDF. Please try again.'
                              );
                            }

                            const blob = await response.blob();
                            const objectUrl = URL.createObjectURL(blob);
                            window.open(objectUrl, '_blank', 'noopener,noreferrer');

                            setTimeout(() => URL.revokeObjectURL(objectUrl), 60000);
                          } catch (err) {
                            setError(err.message);
                          }
                        }}
                      >
                        View / Print PDF
                      </a>
                    </>
                  ) : (
                    <>
                      <h4>Document Processing</h4>
                      <p>
                        Your request is marked completed, but the PDF is not
                        available yet. Please contact the Gram Panchayat.
                      </p>
                    </>
                  )
                ) : (
                  <>
                    <h4>Office Collection</h4>
                    <p>
                      Your document request is completed. Please contact or
                      visit the Gram Panchayat office for collection instructions.
                    </p>
                  </>
                )}
              </div>
            )}
          </div>
        )}
      </main>

      <footer className="track-footer">
        <span>GramSahayak</span>
        <span>Connecting people with local services.</span>
      </footer>
    </div>
  );
}

export default TrackRequest;
