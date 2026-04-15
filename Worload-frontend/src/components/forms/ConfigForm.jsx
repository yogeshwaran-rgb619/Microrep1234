import React, { useState } from 'react';
 
const ConfigForm = ({
  initialValues = {},
  onSubmit,
  submitting = false,
  serverError = '',
  submitLabel = 'Save Configuration',
  configKeyLabel = 'Configuration',
}) => {
  const [formData, setFormData] = useState({
    configValue: initialValues.configValue || '',
    description: initialValues.description || '',
  });
 
  const [errors, setErrors] = useState({});
 
  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    setErrors((prev) => ({
      ...prev,
      [name]: '',
    }));
  };
 
  const validate = () => {
    const nextErrors = {};
 
    if (!formData.configValue.trim()) {
      nextErrors.configValue = 'Configuration value is required.';
    }
 
    if (!formData.description.trim()) {
      nextErrors.description = 'Description is required.';
    }
 
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };
 
  const handleSubmit = (event) => {
    event.preventDefault();
 
    if (!validate()) return;
 
    if (typeof onSubmit === 'function') {
      onSubmit({
        configValue: formData.configValue.trim(),
        description: formData.description.trim(),
      });
    }
  };
 
  return (
    <div className="surface-card stack-md">
      <div>
        <h2 className="page-title" style={{ fontSize: '1.2rem' }}>
          Edit Configuration
        </h2>
        <p className="page-subtitle">{configKeyLabel}</p>
      </div>
 
      <form className="stack-md" onSubmit={handleSubmit}>
        {serverError ? <div className="alert alert-danger">{serverError}</div> : null}
 
        <div className="form-field">
          <label className="form-label" htmlFor="configValue">
            Config Value
          </label>
          <input
            id="configValue"
            name="configValue"
            type="text"
            className="form-input"
            value={formData.configValue}
            onChange={handleChange}
            placeholder="Enter configuration value"
            disabled={submitting}
          />
          {errors.configValue ? <span className="form-error-text">{errors.configValue}</span> : null}
        </div>
 
        <div className="form-field">
          <label className="form-label" htmlFor="description">
            Description
          </label>
          <textarea
            id="description"
            name="description"
            className="form-textarea"
            value={formData.description}
            onChange={handleChange}
            placeholder="Enter configuration description"
            rows={4}
            disabled={submitting}
          />
          {errors.description ? <span className="form-error-text">{errors.description}</span> : null}
        </div>
 
        <div className="form-actions">
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? 'Saving...' : submitLabel}
          </button>
        </div>
      </form>
    </div>
  );
};
 
export default ConfigForm;