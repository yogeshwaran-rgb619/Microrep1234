import React, { useEffect, useMemo, useState } from 'react';
import { fetchUsers } from '../../api/adminApi';
import EmptyState from '../../components/common/EmptyState';
import Loader from '../../components/common/Loader';
import StatCard from '../../components/common/StatCard';
import StatusBadge from '../../components/common/StatusBadge';
import PageContainer from '../../components/layout/PageContainer';
import { ROLES } from '../../utils/constants';

const SecurityAccessPage = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadSecuritySummary = async () => {
      setLoading(true);
      setError('');

      const usersResult = await fetchUsers()
        .then((res) => ({ status: 'fulfilled', value: res }))
        .catch((err) => ({ status: 'rejected', reason: err }));

      if (usersResult.status === 'fulfilled') {
        setUsers(Array.isArray(usersResult.value) ? usersResult.value : []);
      } else {
        setError(
          usersResult.reason?.response?.data?.message ||
            usersResult.reason?.message ||
            'Unable to load user access data.'
        );
      }

      setLoading(false);
    };

    loadSecuritySummary();
  }, []);

  const metrics = useMemo(() => {
    const adminCount = users.filter(
      (u) => String(u.role).toUpperCase() === ROLES.ADMIN
    ).length;

    const managerCount = users.filter(
      (u) => String(u.role).toUpperCase() === ROLES.MANAGER
    ).length;

    const inactiveCount = users.filter((u) => u.active === false).length;

    return { adminCount, managerCount, inactiveCount };
  }, [users]);

  if (loading) {
    return (
      <PageContainer
        title="Security & Access"
        subtitle="User roles and access overview."
      >
        <Loader
          title="Loading security overview"
          message="Fetching user access data."
        />
      </PageContainer>
    );
  }

  return (
    <PageContainer
      title="Security & Access"
      subtitle="User roles and access overview."
    >
      {error && <div className="alert alert-danger">{error}</div>}

      {/* Metrics */}
      <section className="page-section grid-cards">
        <div className="grid-col-4">
          <StatCard
            label="Admin Accounts"
            value={metrics.adminCount}
            hint="Users with administrator permissions."
          />
        </div>

        <div className="grid-col-4">
          <StatCard
            label="Manager Accounts"
            value={metrics.managerCount}
            hint="Users assigned managerial roles."
          />
        </div>

        <div className="grid-col-4">
          <StatCard
            label="Inactive Accounts"
            value={metrics.inactiveCount}
            hint="Users currently disabled."
          />
        </div>
      </section>

      {/* Access Summary */}
      <section className="page-section">
        <div className="surface-card stack-md">
          <div>
            <h2 className="page-title" style={{ fontSize: '1.2rem' }}>
              Access Summary
            </h2>
            <p className="page-subtitle">
              Snapshot of users, roles, and account status.
            </p>
          </div>

          {users.length === 0 ? (
            <EmptyState
              title="No access data"
              message="No user access information is available."
            />
          ) : (
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>User</th>
                    <th>Role</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {users.slice(0, 10).map((user) => (
                    <tr key={user.id}>
                      <td>{user.fullName || user.email || '—'}</td>
                      <td>
                        <StatusBadge type="role" value={user.role} />
                      </td>
                      <td>
                        <StatusBadge type="active" value={user.active} />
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

export default SecurityAccessPage;
