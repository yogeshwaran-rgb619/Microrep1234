import React, { useEffect, useState } from 'react';
import { fetchSystemConfig, updateSystemConfig } from '../../api/adminApi';
import EmptyState from '../../components/common/EmptyState';
import Loader from '../../components/common/Loader';
import ConfigForm from '../../components/forms/ConfigForm';
import PageContainer from '../../components/layout/PageContainer';

const SystemConfigPage = () => {
  const [configs, setConfigs] = useState([]);
  const [selectedConfig, setSelectedConfig] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [formError, setFormError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const loadConfigs = async () => {
    setLoading(true);
    setError('');

    try {
      const response = await fetchSystemConfig();
      const configList = Array.isArray(response) ? response : [];
      setConfigs(configList);
      setSelectedConfig(configList[0] || null);
    } catch (apiError) {
      setError(apiError.message || 'Unable to load system configurations.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadConfigs();
  }, []);

  const handleSubmit = async (payload) => {
    if (!selectedConfig?.configKey && !selectedConfig?.key) {
      setFormError('Please select a configuration entry.');
      return;
    }

    setSaving(true);
    setFormError('');
    setSuccessMessage('');

    try {
      const configKey = selectedConfig.configKey || selectedConfig.key;
      const response = await updateSystemConfig(configKey, payload);
      setSuccessMessage(response.message || 'Configuration updated successfully.');
      await loadConfigs();
    } catch (apiError) {
      setFormError(apiError.message || 'Unable to update system configuration.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <PageContainer title="System Configuration" subtitle="Review and update configurable system thresholds and controls.">
      {successMessage ? <div className="alert alert-success">{successMessage}</div> : null}
      {error ? <div className="alert alert-danger">{error}</div> : null}

      <section className="page-section grid-cards">
        <div className="grid-col-5">
          <div className="surface-card stack-md">
            <div>
              <h2 className="page-title" style={{ fontSize: '1.2rem' }}>
                Configuration Entries
              </h2>
              <p className="page-subtitle">Select a configuration item to review or edit.</p>
            </div>

            {loading ? (
              <Loader title="Loading configurations" message="Fetching configuration entries from the system." />
            ) : configs.length === 0 ? (
              <EmptyState title="No configuration entries" message="No configuration values are available right now." />
            ) : (
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Key</th>
                      <th>Value</th>
                    </tr>
                  </thead>
                  <tbody>
                    {configs.map((config) => {
                      const key = config.configKey || config.key;
                      return (
                        <tr key={key} onClick={() => setSelectedConfig(config)} style={{ cursor: 'pointer' }}>
                          <td>{key}</td>
                          <td>{config.configValue || config.value || '—'}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        <div className="grid-col-7">
          {selectedConfig ? (
            <ConfigForm
              initialValues={{
                configValue: selectedConfig.configValue || selectedConfig.value || '',
                description: selectedConfig.description || '',
              }}
              onSubmit={handleSubmit}
              submitting={saving}
              serverError={formError}
              submitLabel="Update Configuration"
              configKeyLabel={selectedConfig.configKey || selectedConfig.key || 'Configuration'}
            />
          ) : (
            <EmptyState title="No configuration selected" message="Select a configuration entry to update its value and description." />
          )}
        </div>
      </section>
    </PageContainer>
  );
};

export default SystemConfigPage;
