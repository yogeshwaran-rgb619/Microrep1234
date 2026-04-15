import React, { useEffect, useMemo, useState } from 'react';
import { fetchEmployeeBurnout, fetchEmployeeProfile, fetchEmployeeWorkloadHistory } from '../../api/employeeApi';
import StatCard from '../../components/common/StatCard';
import StatusBadge from '../../components/common/StatusBadge';
import Loader from '../../components/common/Loader';
import EmptyState from '../../components/common/EmptyState';
import PageContainer from '../../components/layout/PageContainer';
import { formatDate, formatDateTime, getDateRangeDaysAgo } from '../../utils/date';

const EmployeeDashboard = () => {
  const [profile, setProfile] = useState(null);
  const [burnout, setBurnout] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadDashboard = async () => {
      setLoading(true);
      setError('');

      try {
        const { startDate, endDate } = getDateRangeDaysAgo(7);
        const [profileResponse, burnoutResponse, historyResponse] = await Promise.all([
          fetchEmployeeProfile(),
          fetchEmployeeBurnout(),
          fetchEmployeeWorkloadHistory({ startDate, endDate }),
        ]);

        setProfile(profileResponse || null);
        setBurnout(burnoutResponse || null);
        setHistory(Array.isArray(historyResponse) ? historyResponse : []);
      } catch (apiError) {
        setError(apiError.message || 'Unable to load dashboard data.');
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, []);

  const quickStats = useMemo(() => {
    const totalEntries = history.length;

    if (!totalEntries) {
      return {
        totalEntries: 0,
        averageHours: '0.0',
        averageStress: '0.0',
      };
    }

    const totalHours = history.reduce((sum, item) => sum + Number(item.workingHours || 0), 0);
    const totalStress = history.reduce((sum, item) => sum + Number(item.stressLevel || 0), 0);

    return {
      totalEntries,
      averageHours: (totalHours / totalEntries).toFixed(1),
      averageStress: (totalStress / totalEntries).toFixed(1),
    };
  }, [history]);

  if (loading) {
    return (
      <PageContainer title="Employee Dashboard" subtitle="Overview of your workload and burnout insights.">
        <Loader title="Loading employee dashboard" message="Fetching your latest profile, workload, and burnout insights." />
      </PageContainer>
    );
  }

  return (
    <PageContainer title="Employee Dashboard" subtitle="Overview of your workload and burnout insights.">
      {error ? <div className="alert alert-danger">{error}</div> : null}

      <section className="page-section grid-cards">
        <div className="grid-col-6">
          <div className="surface-card stack-md">
            <div className="section-toolbar">
              <div>
                <h2 className="page-title" style={{ fontSize: '1.2rem' }}>
                  Profile Summary
                </h2>
                <p className="page-subtitle">Your account and role snapshot.</p>
              </div>
              {profile?.role ? <StatusBadge type="role" value={profile.role} /> : null}
            </div>

            {profile ? (
              <div className="grid-cards">
                <div className="grid-col-6">
                  <div className="surface-card">
                    <div className="stat-card__label">Full Name</div>
                    <div className="stat-card__hint" style={{ color: '#1F2937', marginTop: '0.4rem' }}>
                      {profile.fullName || '—'}
                    </div>
                  </div>
                </div>
                <div className="grid-col-6">
                  <div className="surface-card">
                    <div className="stat-card__label">Email</div>
                    <div className="stat-card__hint" style={{ color: '#1F2937', marginTop: '0.4rem' }}>
                      {profile.email || '—'}
                    </div>
                  </div>
                </div>
                <div className="grid-col-6">
                  <div className="surface-card">
                    <div className="stat-card__label">Status</div>
                    <div style={{ marginTop: '0.5rem' }}>
                      <StatusBadge type="active" value={profile.active} />
                    </div>
                  </div>
                </div>
                <div className="grid-col-6">
                  <div className="grid-col-6">
                    <div className="surface-card">
                      <div className="stat-card__label">Manager</div>
                      <div className="stat-card__hint" style={{ color: '#1F2937', marginTop: '0.4rem' }}>
                        {profile.reportingManagerName || 'Not assigned'}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <EmptyState title="Profile unavailable" message="We could not find your profile summary right now." />
            )}
          </div>
        </div>

        <div className="grid-col-6">
          <div className="surface-card stack-md">
            <div className="section-toolbar">
              <div>
                <h2 className="page-title" style={{ fontSize: '1.2rem' }}>
                  Latest Burnout Insight
                </h2>
                <p className="page-subtitle">Most recent prediction and supportive context.</p>
              </div>
              {burnout?.burnoutLevel ? <StatusBadge type="burnout" value={burnout.burnoutLevel} /> : null}
            </div>

            {burnout ? (
              <div className="stack-sm">
                <div className="surface-card">
                  <div className="stat-card__label">Reason</div>
                  <div className="stat-card__hint" style={{ color: '#1F2937', marginTop: '0.4rem' }}>
                    {burnout.reason || 'No reason provided'}
                  </div>
                </div>
                <div className="grid-cards">
                  <div className="grid-col-6">
                    <div className="surface-card">
                      <div className="stat-card__label">Period</div>
                      <div className="stat-card__hint" style={{ color: '#1F2937', marginTop: '0.4rem' }}>
                        {burnout.period || 'All Time'}
                      </div>
                    </div>
                  </div>
                  <div className="grid-col-6">
                    <div className="surface-card">
                      <div className="stat-card__label">Calculated At</div>
                      <div className="stat-card__hint" style={{ color: '#1F2937', marginTop: '0.4rem' }}>
                        {formatDateTime(burnout.calculatedAt)}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <EmptyState title="No burnout insight yet" message="Your burnout prediction will appear here once enough workload data is available." />
            )}
          </div>
        </div>
      </section>

      <section className="page-section grid-cards">
        <div className="grid-col-4">
          <StatCard label="Recent Entries" value={quickStats.totalEntries} hint="Entries recorded in the last 7 days." />
        </div>
        <div className="grid-col-4">
          <StatCard label="Average Hours" value={quickStats.averageHours} hint="Average daily working hours in the last 7 days." />
        </div>
        <div className="grid-col-4">
          <StatCard label="Average Stress" value={quickStats.averageStress} hint="Average self-reported stress level in the last 7 days." />
        </div>
      </section>

      <section className="page-section">
        <div className="surface-card stack-md">
          <div>
            <h2 className="page-title" style={{ fontSize: '1.2rem' }}>
              Recent Workload Snapshot
            </h2>
            <p className="page-subtitle">Your latest recorded workload entries.</p>
          </div>

          {history.length === 0 ? (
            <EmptyState title="No recent entries" message="Start logging your workload to view your recent activity summary here." />
          ) : (
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Hours</th>
                    <th>Stress</th>
                    <th>Task Category</th>
                    <th>Intensity</th>
                  </tr>
                </thead>
                <tbody>
                  {history.slice(0, 5).map((entry) => (
                    <tr key={entry.id || `${entry.entryDate}-${entry.taskCategory}`}>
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
          )}
        </div>
      </section>
    </PageContainer>
  );
};

export default EmployeeDashboard;
