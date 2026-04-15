import React, { useEffect, useMemo, useState } from 'react';
import { fetchAllBurnoutResults, fetchUsers } from '../../api/adminApi';
import EmptyState from '../../components/common/EmptyState';
import Loader from '../../components/common/Loader';
import StatCard from '../../components/common/StatCard';
import StatusBadge from '../../components/common/StatusBadge';
import PageContainer from '../../components/layout/PageContainer';

const AdminDashboard = () => {
  const [burnoutResults, setBurnoutResults] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errors, setErrors] = useState({
    dashboard: '',
    burnout: '',
  });

  useEffect(() => {
    const loadDashboard = async () => {
      setLoading(true);
      setErrors({ dashboard: '', burnout: '' });

      const [burnoutResult, usersResult] = await Promise.allSettled([
        fetchAllBurnoutResults(),
        fetchUsers(),
      ]);

      // Burnout — soft fail
      if (burnoutResult.status === 'fulfilled') {
        setBurnoutResults(
          Array.isArray(burnoutResult.value) ? burnoutResult.value : []
        );
      } else {
        setBurnoutResults([]);
        setErrors((prev) => ({
          ...prev,
          burnout: 'Burnout results could not be loaded.',
        }));
      }

      // Users — hard fail
      if (usersResult.status === 'fulfilled') {
        setUsers(Array.isArray(usersResult.value) ? usersResult.value : []);
      } else {
        setUsers([]);
        setErrors((prev) => ({
          ...prev,
          dashboard:
            usersResult.reason?.response?.data?.message ||
            usersResult.reason?.message ||
            'Unable to load user data.',
        }));
      }

      setLoading(false);
    };

    loadDashboard();
  }, []);

  const burnoutSummary = useMemo(() => {
    const summary = { LOW: 0, MEDIUM: 0, HIGH: 0 };
    burnoutResults.forEach((item) => {
      const level = String(item.burnoutLevel || '').toUpperCase();
      if (summary[level] !== undefined) summary[level] += 1;
    });
    return summary;
  }, [burnoutResults]);

  const activeUsers = users.filter((user) => user.active !== false).length;

  if (loading) {
    return (
      <PageContainer
        title="Admin Dashboard"
        subtitle="User overview and burnout distribution summary."
      >
        <Loader
          title="Loading admin dashboard"
          message="Fetching user metrics and burnout results."
        />
      </PageContainer>
    );
  }

  return (
    <PageContainer
      title="Admin Dashboard"
      subtitle="User overview and burnout distribution summary."
    >
      {errors.dashboard && (
        <div className="alert alert-danger">{errors.dashboard}</div>
      )}

      {/* Summary Cards */}
      <section className="page-section grid-cards">
        <div className="grid-col-4">
          <StatCard
            label="Total Users"
            value={users.length}
            hint="All registered employee and manager accounts."
          />
        </div>

        <div className="grid-col-4">
          <StatCard
            label="Active Users"
            value={activeUsers}
            hint="Users currently marked as active."
          />
        </div>

        <div className="grid-col-4">
          <StatCard
            label="High Burnout Cases"
            value={burnoutSummary.HIGH}
            hint="Users flagged as high burnout risk."
          />
        </div>
      </section>

      {/* Burnout Summary */}
      <section className="page-section">
        <div className="surface-card stack-md">
          <div>
            <h2 className="page-title" style={{ fontSize: '1.2rem' }}>
              Burnout Summary
            </h2>
            <p className="page-subtitle">
              Current classification breakdown across all burnout results.
            </p>
          </div>

          {errors.burnout ? (
            <div className="alert alert-warning">{errors.burnout}</div>
          ) : burnoutResults.length === 0 ? (
            <EmptyState
              title="No burnout data"
              message="Burnout results are not available right now."
            />
          ) : (
            <div className="grid-cards">
              {['LOW', 'MEDIUM', 'HIGH'].map((level) => (
                <div key={level} className="grid-col-4">
                  <div className="surface-card text-center stack-sm">
                    <StatusBadge type="burnout" value={level} label={level} />
                    <div className="stat-card__value">
                      {burnoutSummary[level]}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </PageContainer>
  );
};

export default AdminDashboard;