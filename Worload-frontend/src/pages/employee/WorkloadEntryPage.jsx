import React, { useState } from 'react';
import { createEmployeeWorkloadEntry } from '../../api/employeeApi';
import WorkloadForm from '../../components/forms/WorkloadForm';
import PageContainer from '../../components/layout/PageContainer';

const WorkloadEntryPage = () => {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [formKey, setFormKey] = useState(0);

  const handleSubmit = async (payload) => {
    setSubmitting(true);
    setError('');
    setSuccessMessage('');

    try {
      const response = await createEmployeeWorkloadEntry(payload);
      setSuccessMessage(response.message || 'Workload entry saved successfully.');
      setFormKey((prev) => prev + 1);
    } catch (apiError) {
      setError(apiError.message || 'Unable to save workload entry.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PageContainer
      title="Daily Work Entry"
      subtitle="Record your daily workload details to support burnout monitoring and workload visibility."
    >
      {successMessage ? <div className="alert alert-success">{successMessage}</div> : null}

      <WorkloadForm
        key={formKey}
        onSubmit={handleSubmit}
        submitting={submitting}
        serverError={error}
        submitLabel="Submit Entry"
        modeLabel="Log your personal daily workload entry accurately and consistently."
      />
    </PageContainer>
  );
};

export default WorkloadEntryPage;
