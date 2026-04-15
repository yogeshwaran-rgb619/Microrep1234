import React, { useEffect, useMemo, useState } from 'react';
import { fetchManagerTeam } from '../../api/managerApi';
import EmptyState from '../../components/common/EmptyState';
import Loader from '../../components/common/Loader';
import StatCard from '../../components/common/StatCard';
import StatusBadge from '../../components/common/StatusBadge';
import PageContainer from '../../components/layout/PageContainer';

const ManagerDashboard = () => {
  const [team, setTeam] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadDashboard = async () => {
      setLoading(true);
      setError('');

      try {
        const teamResponse = await fetchManagerTeam();
        setTeam(Array.isArray(teamResponse) ? teamResponse : []);
      } catch (err) {
        setError(err.message || 'Unable to load team data.');
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, []);

  const stats = useMemo(() => {
    const highRiskCount = team.filter(
      (member) =>
        String(member.burnoutLevel || '').toUpperCase() === 'HIGH'
    ).length;

    return {
      teamSize: team.length,
      highRiskCount,
    };
  }, [team]);

  if (loading) {
    return (
      <PageContainer
        title="Manager Dashboard"
        subtitle="Team overview and burnout status."
      >
        <Loader
          title="Loading dashboard"
          message="Fetching your team details."
        />
      </PageContainer>
    );
  }

  return (
    <PageContainer
      title="Manager Dashboard"
      subtitle="Team overview and burnout status."
    >
      {error && <div className="alert alert-danger">{error}</div>}

      {/* Stats */}
      <section className="page-section grid-cards">
        <div className="grid-col-6">
          <StatCard
            label="Team Size"
            value={stats.teamSize}
            hint="Total number of assigned team members."
          />
        </div>

        <div className="grid-col-6">
          <StatCard
            label="High Burnout Risk"
            value={stats.highRiskCount}
            hint="Members currently flagged as high burnout risk."
          />
        </div>
      </section>

      {/* Team Summary */}
      <section className="page-section">
        <div className="surface-card stack-md">
          <div>
            <h2 className="page-title" style={{ fontSize: '1.2rem' }}>
              Team Summary
            </h2>
            <p className="page-subtitle">
              Overview of your assigned team members.
            </p>
          </div>

          {team.length === 0 ? (
            <EmptyState
              title="No team members found"
              message="No team members are currently assigned to you."
            />
          ) : (
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Status</th>
                    <th>Burnout</th>
                  </tr>
                </thead>
                <tbody>
                  {team.slice(0, 6).map((member) => (
                    <tr key={member.id || member.email}>
                      <td>{member.fullName || '—'}</td>
                      <td>{member.email || '—'}</td>
                      <td>
                        <StatusBadge
                          type="active"
                          value={member.active}
                        />
                      </td>
                      <td>
                        <StatusBadge
                          type="burnout"
                          value={member.burnoutLevel || 'LOW'}
                          label={member.burnoutLevel || 'LOW'}
                        />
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

export default ManagerDashboard;