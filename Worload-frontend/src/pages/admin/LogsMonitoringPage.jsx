import React, { useEffect, useState } from 'react';
import { fetchLoginLogs } from '../../api/adminApi';
import EmptyState from '../../components/common/EmptyState';
import Loader from '../../components/common/Loader';
import PageContainer from '../../components/layout/PageContainer';
import { formatDateTime } from '../../utils/date';

const INITIAL_FILTERS = {
  page: 0,
  size: 10,
  startDate: '',
  endDate: '',
  status: '',
  email: '',
};

const LogsMonitoringPage = () => {
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadLogs = async (activeFilters = filters) => {
    setLoading(true);
    setError('');

    try {
      const response = await fetchLoginLogs({
        page: activeFilters.page,
        size: activeFilters.size,
        startDate: activeFilters.startDate
          ? `${activeFilters.startDate}T00:00:00`
          : undefined,
        endDate: activeFilters.endDate
          ? `${activeFilters.endDate}T23:59:59`
          : undefined,
        status: activeFilters.status || undefined,
        email: activeFilters.email || undefined,
      });

      const normalizedLogs = Array.isArray(response)
        ? response
        : Array.isArray(response?.content)
        ? response.content
        : [];

      setLogs(normalizedLogs);
    } catch (apiError) {
      setError(apiError.message || 'Unable to load logs.');
    } finally {
      setLoading(false);
    }
  };

  // ✅ FIX: Load using state filters, not INITIAL_FILTERS
  useEffect(() => {
    loadLogs();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ✅ FIX: Convert page & size to numbers
  const handleChange = (event) => {
    const { name, value } = event.target;

    setFilters((prev) => ({
      ...prev,
      [name]: name === 'page' || name === 'size' ? Number(value) : value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    await loadLogs(filters);
  };

  return (
    <PageContainer
      title="Logs & Health"
      subtitle="Review filtered login activity and operational monitoring data."
    >
      <section className="page-section">
        <form className="surface-card stack-md" onSubmit={handleSubmit}>
          <div>
            <h2 className="page-title" style={{ fontSize: '1.2rem' }}>
              Log Filters
            </h2>
            <p className="page-subtitle">
              Filter logs by page, size, date range, status, and email.
            </p>
          </div>

          {error ? <div className="alert alert-danger">{error}</div> : null}

          <div className="form-grid">
            <div className="form-field form-field-half">
              <label className="form-label" htmlFor="page">
                Page
              </label>
              <input
                id="page"
                name="page"
                type="number"
                min="0"
                className="form-input"
                value={filters.page}
                onChange={handleChange}
              />
            </div>

            <div className="form-field form-field-half">
              <label className="form-label" htmlFor="size">
                Size
              </label>
              <input
                id="size"
                name="size"
                type="number"
                min="1"
                className="form-input"
                value={filters.size}
                onChange={handleChange}
              />
            </div>

            <div className="form-field form-field-half">
              <label className="form-label" htmlFor="startDate">
                Start Date
              </label>
              <input
                id="startDate"
                name="startDate"
                type="date"
                className="form-input"
                value={filters.startDate}
                onChange={handleChange}
              />
            </div>

            <div className="form-field form-field-half">
              <label className="form-label" htmlFor="endDate">
                End Date
              </label>
              <input
                id="endDate"
                name="endDate"
                type="date"
                className="form-input"
                value={filters.endDate}
                onChange={handleChange}
              />
            </div>

            <div className="form-field form-field-half">
              <label className="form-label" htmlFor="status">
                Status
              </label>
              <select
                id="status"
                name="status"
                className="form-select"
                value={filters.status}
                onChange={handleChange}
              >
                <option value="">All Statuses</option>
                <option value="SUCCESS">Success</option>
                <option value="FAILED">Failed</option>
              </select>
            </div>

            <div className="form-field form-field-half">
              <label className="form-label" htmlFor="email">
                Email
              </label>
              <input
                id="email"
                name="email"
                type="email"
                className="form-input"
                value={filters.email}
                onChange={handleChange}
                placeholder="Filter by email"
              />
            </div>
          </div>

          <div className="form-actions">
            <button type="submit" className="btn btn-primary">
              Apply Filters
            </button>
          </div>
        </form>
      </section>

      <section className="page-section">
        {loading ? (
          <Loader
            title="Loading logs"
            message="Fetching filtered log monitoring records."
          />
        ) : logs.length === 0 ? (
          <EmptyState
            title="No logs found"
            message="No logs matched the selected filters. Try adjusting your search criteria."
          />
        ) : (
          <div className="surface-card stack-md">
            <div>
              <h2 className="page-title" style={{ fontSize: '1.2rem' }}>
                Log Records
              </h2>
              <p className="page-subtitle">
                Filtered login and monitoring records returned by the backend.
              </p>
            </div>

            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Email</th>
                    <th>Status</th>
                    <th>Timestamp</th>
                    <th>Message</th>
                  </tr>
                </thead>
                <tbody>
                  {logs.map((log, index) => (
                    <tr key={log.id || `${log.email}-${index}`}>
                      <td>{log.email || '—'}</td>
                      <td>{log.status || '—'}</td>
                      <td>
                        {formatDateTime(
                          log.timestamp || log.createdAt || log.loggedAt
                        )}
                      </td>
                      <td>{log.message || log.description || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>
    </PageContainer>
  );
};

export default LogsMonitoringPage;