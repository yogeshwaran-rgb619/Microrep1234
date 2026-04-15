import React, { useEffect, useState } from 'react';
import { fetchEmployeeBurnout } from '../../api/employeeApi';
import EmptyState from '../../components/common/EmptyState';
import Loader from '../../components/common/Loader';
import StatusBadge from '../../components/common/StatusBadge';
import StatCard from '../../components/common/StatCard';
import PageContainer from '../../components/layout/PageContainer';
import { formatDateTime } from '../../utils/date';

const BurnoutAlertsPage = () => {
  const [burnout, setBurnout] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadBurnout = async () => {
      setLoading(true);
      setError('');

      try {
        const response = await fetchEmployeeBurnout();
        setBurnout(response || null);
      } catch (apiError) {
        setError(apiError.message || 'Unable to load burnout alert details.');
      } finally {
        setLoading(false);
      }
    };

    loadBurnout();
  }, []);

  const supportiveMessage =
    burnout?.supportiveMessage ||
    'Please balance your schedule, communicate blockers early, and reach out to your manager if your workload feels unsustainable.';

  return (
    <PageContainer
      title="Burnout Alerts"
      subtitle="Understand your latest burnout prediction and review the supporting context behind it."
    >
      {error ? <div className="alert alert-danger">{error}</div> : null}

      {loading ? (
        <Loader title="Loading burnout alerts" message="Fetching your latest burnout prediction and supportive guidance." />
      ) : !burnout ? (
        <EmptyState
          title="No burnout alerts available"
          message="Burnout prediction details will appear here once sufficient workload history has been analyzed."
        />
      ) : (
        <>
          <section className="page-section grid-cards">
            <div className="grid-col-4">
              <StatCard
                label="Burnout Level"
                value={<StatusBadge type="burnout" value={burnout.burnoutLevel} label={burnout.burnoutLevel || 'Unknown'} />}
                hint="Most recent burnout classification."
              />
            </div>
            <div className="grid-col-4">
              <StatCard label="Period" value={burnout.period || 'All Time'} hint="Evaluation window used for this insight." />
            </div>
            <div className="grid-col-4">
              <StatCard label="Calculated At" value={formatDateTime(burnout.calculatedAt)} hint="Latest model evaluation timestamp." />
            </div>
          </section>

          <section className="page-section grid-cards">
            <div className="grid-col-8">
              <div className="surface-card stack-md">
                <div>
                  <h2 className="page-title" style={{ fontSize: '1.2rem' }}>
                    Alert Reason
                  </h2>
                  <p className="page-subtitle">Why this burnout risk was identified.</p>
                </div>
                <div className="alert alert-warning">{burnout.reason || 'No reason was provided by the system.'}</div>
              </div>
            </div>

            <div className="grid-col-4">
              <div className="surface-card stack-md">
                <div>
                  <h2 className="page-title" style={{ fontSize: '1.2rem' }}>
                    Guidance
                  </h2>
                  <p className="page-subtitle">Supportive recommendation based on the latest result.</p>
                </div>
                <div className="alert alert-info">{supportiveMessage}</div>
              </div>
            </div>
          </section>
        </>
      )}
    </PageContainer>
  );
};

export default BurnoutAlertsPage;
