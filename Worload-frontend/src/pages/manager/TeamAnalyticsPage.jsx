import React, { useEffect, useState } from 'react';
import {
  BarChart,
  Bar,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';

import {
  fetchHeatmapAnalytics,
  fetchManagerTeam,
  fetchManagerTeamMemberBurnout,
  fetchManagerTeamMemberWorkload,
} from '../../api/managerApi';

import EmptyState from '../../components/common/EmptyState';
import Loader from '../../components/common/Loader';
import StatusBadge from '../../components/common/StatusBadge';
import PageContainer from '../../components/layout/PageContainer';

import {
  baseCartesianGridProps,
  getDefaultChartHeight,
  getIntensityChartColor,
  normalizeChartArray,
} from '../../utils/chart';

import { formatDate, formatDateTime } from '../../utils/date';

const TeamAnalyticsPage = () => {
  const [team, setTeam] = useState([]);
  const [heatmap, setHeatmap] = useState([]);
  const [selectedEmployeeId, setSelectedEmployeeId] = useState('');
  const [workload, setWorkload] = useState([]);
  const [burnout, setBurnout] = useState(null);
  const [pageLoading, setPageLoading] = useState(true);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [error, setError] = useState('');

  /* =========================
     Load team + heatmap
     ========================= */
  useEffect(() => {
    const loadPage = async () => {
      try {
        const [teamRes, heatmapRes] = await Promise.all([
          fetchManagerTeam(),
          fetchHeatmapAnalytics(),
        ]);

        const normalizedTeam = Array.isArray(teamRes) ? teamRes : [];
        setTeam(normalizedTeam);
        setHeatmap(normalizeChartArray(heatmapRes));

        if (normalizedTeam.length) {
          setSelectedEmployeeId(String(normalizedTeam[0].id));
        }
      } catch (err) {
        setError(err.message || 'Unable to load team analytics.');
      } finally {
        setPageLoading(false);
      }
    };

    loadPage();
  }, []);

  /* =========================
     Load employee details
     ========================= */
  useEffect(() => {
    if (!selectedEmployeeId) return;

    const loadEmployeeDetails = async () => {
      setDetailsLoading(true);
      try {
        const [workloadRes, burnoutRes] = await Promise.all([
          fetchManagerTeamMemberWorkload(selectedEmployeeId),
          fetchManagerTeamMemberBurnout(selectedEmployeeId),
        ]);

        setWorkload(Array.isArray(workloadRes) ? workloadRes : []);
        setBurnout(burnoutRes || null);
      } finally {
        setDetailsLoading(false);
      }
    };

    loadEmployeeDetails();
  }, [selectedEmployeeId]);

  /* =========================
     Heat map data mapping
     ========================= */
  const heatmapData = heatmap.map((item, index) => ({
    label: item.fullName || `Entry ${index + 1}`,
    value: Number(item.stressLevel ?? 0),
    intensity:
      item.stressLevel >= 8
        ? 'HIGH'
        : item.stressLevel >= 5
        ? 'MEDIUM'
        : 'LOW',
  }));

  if (pageLoading) {
    return (
      <PageContainer title="Team Analytics">
        <Loader title="Loading analytics" />
      </PageContainer>
    );
  }

  return (
    <PageContainer title="Team Analytics">

      {error && <div className="alert alert-danger">{error}</div>}

      {/* =========================
         Employee Selector
         ========================= */}
      <section className="page-section">
        <div className="surface-card">
          <label className="form-label">Select Employee</label>
          <select
            className="form-select"
            value={selectedEmployeeId}
            onChange={(e) => setSelectedEmployeeId(e.target.value)}
          >
            {team.map((e) => (
              <option key={e.id} value={e.id}>
                {e.fullName || e.email}
              </option>
            ))}
          </select>
        </div>
      </section>

      {/* =========================
         Heat Map
         ========================= */}
      <section className="page-section">
        <div className="surface-card">
          <h3 className="page-title">Heat Map</h3>

          {heatmapData.length === 0 ? (
            <EmptyState title="No heatmap data" />
          ) : (
            <ResponsiveContainer height={getDefaultChartHeight()}>
              <BarChart data={heatmapData}>
                <CartesianGrid {...baseCartesianGridProps} />
                <XAxis dataKey="label" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="value">
                  {heatmapData.map((item, i) => (
                    <Cell
                      key={i}
                      fill={getIntensityChartColor(item.intensity)}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </section>

      {/* =========================
         Burnout + Work History
         ========================= */}
      <section className="page-section">
        <div className="surface-card stack-md">

          {detailsLoading ? (
            <Loader title="Loading employee details" />
          ) : !burnout && workload.length === 0 ? (
            <EmptyState title="No employee details" />
          ) : (
            <>
              {/* Burnout Details */}
              <h3 className="page-title">Burnout Details</h3>

              {burnout && (
                <>
                  <StatusBadge
                    type="burnout"
                    value={burnout.burnoutLevel}
                  />
                  <p className="text-muted">{burnout.reason}</p>
                  <p className="text-muted">
                    Calculated at: {formatDateTime(burnout.calculatedAt)}
                  </p>
                </>
              )}

              {/* Work History */}
              <h3 className="page-title">Work History</h3>

              <div
                className="table-wrap"
                style={{
                  maxHeight: '520px', // ✅ shows 7–9 rows easily
                  overflowY: 'auto',
                  border: '1px solid #e2e8f0',
                  borderRadius: '8px',
                }}
              >
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Hours</th>
                      <th>Stress</th>
                      <th>Intensity</th>
                    </tr>
                  </thead>
                  <tbody>
                    {workload.map((w) => (
                      <tr key={w.id}>
                        <td>{formatDate(w.entryDate)}</td>
                        <td>{w.workingHours}</td>
                        <td>{w.stressLevel}</td>
                        <td>
                          <StatusBadge
                            type="intensity"
                            value={w.workIntensity}
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      </section>

    </PageContainer>
  );
};

export default TeamAnalyticsPage;