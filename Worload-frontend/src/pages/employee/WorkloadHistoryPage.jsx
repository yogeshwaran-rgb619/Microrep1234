import React, { useEffect, useState } from 'react';
import { fetchEmployeeWorkloadHistory } from '../../api/employeeApi';
import EmptyState from '../../components/common/EmptyState';
import Loader from '../../components/common/Loader';
import StatusBadge from '../../components/common/StatusBadge';
import PageContainer from '../../components/layout/PageContainer';
import { formatDate, getDateRangeDaysAgo, isDateRangeValid } from '../../utils/date';

const defaultRange = getDateRangeDaysAgo(30);

const WorkloadHistoryPage = () => {
  const [filters, setFilters] = useState(defaultRange);
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [validationError, setValidationError] = useState('');

  const loadHistory = async (activeFilters = filters) => {
    setLoading(true);
    setError('');

    try {
      const response = await fetchEmployeeWorkloadHistory(activeFilters);
      setEntries(Array.isArray(response) ? response : []);
    } catch (apiError) {
      setError(apiError.message || 'Unable to load workload history.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHistory(defaultRange);
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
    setValidationError('');
  };

  const handleFilterSubmit = async (event) => {
    event.preventDefault();

    if (!isDateRangeValid(filters.startDate, filters.endDate)) {
      setValidationError('Start date cannot be later than end date.');
      return;
    }

    await loadHistory(filters);
  };

  return (
    <PageContainer
      title="Workload History"
      subtitle="Review your recorded workload trends across a selected period."
    >
      <section className="page-section">
        <form className="surface-card stack-md" onSubmit={handleFilterSubmit}>
          <div>
            <h2 className="page-title" style={{ fontSize: '1.2rem' }}>
              Filter History
            </h2>
            <p className="page-subtitle">Select a date range to review your workload entries.</p>
          </div>

          {validationError ? <div className="alert alert-warning">{validationError}</div> : null}
          {error ? <div className="alert alert-danger">{error}</div> : null}

          <div className="filter-bar">
            <div className="form-field">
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

            <div className="form-field">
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

            <div className="form-field">
              <button type="submit" className="btn btn-primary">
                Apply Filters
              </button>
            </div>
          </div>
        </form>
      </section>

      <section className="page-section">
        {loading ? (
          <Loader title="Loading workload history" message="Fetching your workload entries for the selected period." />
        ) : entries.length === 0 ? (
          <EmptyState
            title="No workload entries found"
            message="No workload records were found for the selected date range. Try a broader period or add a new entry."
          />
        ) : (
          <div className="surface-card stack-md">
            <div>
              <h2 className="page-title" style={{ fontSize: '1.2rem' }}>
                Workload Entries
              </h2>
              <p className="page-subtitle">Detailed history of your submitted workload information.</p>
            </div>

            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Working Hours</th>
                    <th>Stress Level</th>
                    <th>Task Category</th>
                    <th>Work Intensity</th>
                  </tr>
                </thead>
                <tbody>
                  {entries.map((entry) => (
                    <tr key={entry.id || `${entry.entryDate}-${entry.taskCategory}-${entry.workingHours}`}>
                      <td>{formatDate(entry.entryDate)}</td>
                      <td>{entry.workingHours ?? '—'}</td>
                      <td>{entry.stressLevel ?? '—'}</td>
                      <td>{entry.taskCategory || '—'}</td>
                      <td>
                        <StatusBadge type="intensity" value={entry.workIntensity} />
                      </td>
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

export default WorkloadHistoryPage;
