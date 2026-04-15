import React, { useEffect, useState } from 'react';
import { TASK_CATEGORY_OPTIONS, WORK_INTENSITY_OPTIONS } from '../../utils/constants';
 
const getTodayDate = () => new Date().toISOString().split('T')[0];
 
const INITIAL_STATE = {
  entryDate: getTodayDate(),
  workingHours: '',
  stressLevel: '',
  taskCategory: '',
  workIntensity: '',
};
 
const WorkloadForm = ({
  initialValues = {},
  onSubmit,
  submitting = false,
  submitLabel = 'Save Workload Entry',
  serverError = '',
  modeLabel = 'Personal workload entry',
}) => {
  const [formData, setFormData] = useState({
    ...INITIAL_STATE,
    ...initialValues,
  });
  const [errors, setErrors] = useState({});
 
  useEffect(() => {
    setFormData({
      ...INITIAL_STATE,
      ...initialValues,
    });
  }, [initialValues]);
 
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
    const hours = Number(formData.workingHours);
    const stress = Number(formData.stressLevel);
 
    if (!formData.entryDate) {
      nextErrors.entryDate = 'Entry date is required.';
    }
 
    if (formData.workingHours === '') {
      nextErrors.workingHours = 'Working hours are required.';
    } else if (Number.isNaN(hours) || hours <= 0 || hours > 24) {
      nextErrors.workingHours = 'Working hours must be between 0.1 and 24.';
    }
 
    if (formData.stressLevel === '') {
      nextErrors.stressLevel = 'Stress level is required.';
    } else if (Number.isNaN(stress) || stress < 1 || stress > 10) {
      nextErrors.stressLevel = 'Stress level must be between 1 and 10.';
    }
 
    if (!formData.taskCategory) {
      nextErrors.taskCategory = 'Task category is required.';
    }
 
    if (!formData.workIntensity) {
      nextErrors.workIntensity = 'Work intensity is required.';
    }
 
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };
 
  const handleSubmit = (event) => {
    event.preventDefault();
 
    if (!validate()) return;
 
    if (typeof onSubmit === 'function') {
      onSubmit({
        entryDate: formData.entryDate,
        workingHours: Number(formData.workingHours),
        stressLevel: Number(formData.stressLevel),
        taskCategory: formData.taskCategory,
        workIntensity: formData.workIntensity,
      });
    }
  };
 
  return (
    <div className="surface-card stack-md">
      <div>
        <h2 className="page-title" style={{ fontSize: '1.2rem' }}>
          Workload Entry
        </h2>
        <p className="page-subtitle">{modeLabel}</p>
      </div>
 
      <form className="stack-md" onSubmit={handleSubmit}>
        {serverError ? <div className="alert alert-danger">{serverError}</div> : null}
 
        <div className="form-grid">
          <div className="form-field form-field-half">
            <label className="form-label" htmlFor="entryDate">
              Entry Date
            </label>
            <input
              id="entryDate"
              name="entryDate"
              type="date"
              className="form-input"
              value={formData.entryDate}
              onChange={handleChange}
              disabled={submitting}
            />
            {errors.entryDate ? <span className="form-error-text">{errors.entryDate}</span> : null}
          </div>
 
          <div className="form-field form-field-half">
            <label className="form-label" htmlFor="workingHours">
              Working Hours
            </label>
            <input
              id="workingHours"
              name="workingHours"
              type="number"
              step="0.1"
              min="0"
              max="24"
              className="form-input"
              value={formData.workingHours}
              onChange={handleChange}
              placeholder="e.g. 9.5"
              disabled={submitting}
            />
            {errors.workingHours ? <span className="form-error-text">{errors.workingHours}</span> : null}
          </div>
 
          <div className="form-field form-field-half">
            <label className="form-label" htmlFor="stressLevel">
              Stress Level
            </label>
            <input
              id="stressLevel"
              name="stressLevel"
              type="number"
              min="1"
              max="10"
              className="form-input"
              value={formData.stressLevel}
              onChange={handleChange}
              placeholder="1 to 10"
              disabled={submitting}
            />
            {errors.stressLevel ? <span className="form-error-text">{errors.stressLevel}</span> : null}
          </div>
 
          <div className="form-field form-field-half">
            <label className="form-label" htmlFor="taskCategory">
              Task Category
            </label>
            <select
              id="taskCategory"
              name="taskCategory"
              className="form-select"
              value={formData.taskCategory}
              onChange={handleChange}
              disabled={submitting}
            >
              <option value="">Select category</option>
              {(TASK_CATEGORY_OPTIONS || []).map((option) => {
                const value = typeof option === 'string' ? option : option.value;
                const label = typeof option === 'string' ? option : option.label;
                return (
                  <option key={value} value={value}>
                    {label}
                  </option>
                );
              })}
            </select>
            {errors.taskCategory ? <span className="form-error-text">{errors.taskCategory}</span> : null}
          </div>
 
          <div className="form-field">
            <label className="form-label" htmlFor="workIntensity">
              Work Intensity
            </label>
            <select
              id="workIntensity"
              name="workIntensity"
              className="form-select"
              value={formData.workIntensity}
              onChange={handleChange}
              disabled={submitting}
            >
              <option value="">Select intensity</option>
              {(WORK_INTENSITY_OPTIONS || []).map((option) => {
                const value = typeof option === 'string' ? option : option.value;
                const label = typeof option === 'string' ? option : option.label;
                return (
                  <option key={value} value={value}>
                    {label}
                  </option>
                );
              })}
            </select>
            {errors.workIntensity ? <span className="form-error-text">{errors.workIntensity}</span> : null}
          </div>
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
 
export default WorkloadForm;