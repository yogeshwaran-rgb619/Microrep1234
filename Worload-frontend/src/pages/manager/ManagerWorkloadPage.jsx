import React, { useState } from 'react';
import { createManagerWorkloadEntry } from '../../api/managerApi';
import WorkloadForm from '../../components/forms/WorkloadForm';
import PageContainer from '../../components/layout/PageContainer';

const ManagerWorkloadPage = () => {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [formKey, setFormKey] = useState(0);

  const handleSubmit = async (payload) => {
    setSubmitting(true);
    setError('');
    setSuccessMessage('');

    try {
      const response = await createManagerWorkloadEntry(payload);
      setSuccessMessage(response.message || 'Manager workload entry saved successfully.');
      setFormKey((prev) => prev + 1);
    } catch (apiError) {
      setError(apiError.message || 'Unable to save manager workload entry.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PageContainer
      title="Personal Workload Entry"
      subtitle="Record your own daily workload to maintain complete manager activity visibility."
    >
      {successMessage ? <div className="alert alert-success">{successMessage}</div> : null}

      <WorkloadForm
        key={formKey}
        onSubmit={handleSubmit}
        submitting={submitting}
        serverError={error}
        submitLabel="Submit Entry"
        modeLabel="Log your personal manager workload entry accurately and consistently."
      />
    </PageContainer>
  );
};

export default ManagerWorkloadPage;
