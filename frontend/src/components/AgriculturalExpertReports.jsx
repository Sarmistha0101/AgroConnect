
import { useEffect, useState } from 'react'
import {
  getExpertProblemReports,
  respondToProblemReport
} from '../services/problemReportService'

function AgriculturalExpertReports() {
  const [reports, setReports] = useState([])
  const [responses, setResponses] = useState({})
  const [statuses, setStatuses] = useState({})
  const [loading, setLoading] = useState(true)
  const [submittingId, setSubmittingId] = useState(null)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const fetchReports = async () => {
    try {
      setLoading(true)
      setError('')

      const data = await getExpertProblemReports()
      setReports(data)

      const responseValues = {}
      const statusValues = {}

      data.forEach((report) => {
        responseValues[report.id] = report.expertResponse || ''
        statusValues[report.id] =
          report.status === 'Pending' ? 'InProgress' : report.status
      })

      setResponses(responseValues)
      setStatuses(statusValues)
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to load farming problem reports.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchReports()
  }, [])

  const handleResponseChange = (id, value) => {
    setResponses((previous) => ({
      ...previous,
      [id]: value
    }))
  }

  const handleStatusChange = (id, value) => {
    setStatuses((previous) => ({
      ...previous,
      [id]: value
    }))
  }

  const handleSubmitResponse = async (id) => {
    const expertResponse = responses[id]?.trim()

    if (!expertResponse) {
      setError('Please enter your expert advice before submitting.')
      setSuccess('')
      return
    }

    try {
      setSubmittingId(id)
      setError('')
      setSuccess('')

      await respondToProblemReport(id, {
        expertResponse,
        status: statuses[id] || 'InProgress'
      })

      setSuccess(`Your response for report #${id} was submitted successfully.`)

      await fetchReports()
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to submit your response. Please try again.'
      )
    } finally {
      setSubmittingId(null)
    }
  }

  if (loading) {
    return <div className="problem-reports-container">Loading problem reports...</div>
  }

  return (
    <div className="problem-reports-container">

      <div className="problem-page-heading">
        <h2>Farmer Problem Reports</h2>
        <p>Review farming issues and provide expert guidance.</p>
      </div>

      {error && <div className="problem-error">{error}</div>}
      {success && <div className="problem-success">{success}</div>}

      {reports.length === 0 ? (
        <div className="problem-empty">
          <h3>No problem reports available</h3>
          <p>New farmer reports will appear here.</p>
        </div>
      ) : (
        <div className="problem-report-list">

          {reports.map((report) => (
            <div className="problem-report-card" key={report.id}>

              <div className="problem-report-header">
                <div>
                  <h3>{report.cropName}</h3>
                  <span>Report #{report.id}</span>
                </div>

                <span
                  className={`problem-status ${
                    report.status === 'Resolved'
                      ? 'resolved'
                      : report.status === 'InProgress'
                        ? 'in-progress'
                        : 'pending'
                  }`}
                >
                  {report.status === 'InProgress'
                    ? 'In Progress'
                    : report.status}
                </span>
              </div>

              <div className="problem-report-description">
                <strong>Farmer's Problem</strong>
                <p>{report.description}</p>
              </div>

              {/* Farmer's Uploaded Crop Image */}
              {report.imageUrl && (
                <div className="problem-report-image">
                  <strong>Farmer's Crop Image</strong>

                  <img
                    src={`http://localhost:5000${report.imageUrl}`}
                    alt={`Uploaded image of ${report.cropName}`}
                  />
                </div>
              )}

              <div className="expert-response-section">

                <label htmlFor={`expert-response-${report.id}`}>
                  Your Expert Advice
                </label>

                <textarea
                  id={`expert-response-${report.id}`}
                  rows="4"
                  maxLength="2000"
                  placeholder="Explain the possible cause and suggest a solution..."
                  value={responses[report.id] || ''}
                  onChange={(event) =>
                    handleResponseChange(report.id, event.target.value)
                  }
                />

                <label htmlFor={`report-status-${report.id}`}>
                  Update Report Status
                </label>

                <select
                  id={`report-status-${report.id}`}
                  value={statuses[report.id] || 'InProgress'}
                  onChange={(event) =>
                    handleStatusChange(report.id, event.target.value)
                  }
                >
                  <option value="InProgress">In Progress</option>
                  <option value="Resolved">Resolved</option>
                </select>

                <button
                  type="button"
                  className="problem-submit-button"
                  disabled={submittingId === report.id}
                  onClick={() => handleSubmitResponse(report.id)}
                >
                  {submittingId === report.id
                    ? 'Submitting...'
                    : 'Submit Expert Response'}
                </button>

              </div>

              <div className="problem-report-date">
                Submitted: {new Date(report.createdAt).toLocaleString()}
              </div>

            </div>
          ))}

        </div>
      )}

    </div>
  )
}

export default AgriculturalExpertReports
