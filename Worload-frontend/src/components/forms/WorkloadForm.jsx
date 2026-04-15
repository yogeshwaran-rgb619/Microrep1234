import React, { useMemo, useState } from 'react';
import { isFutureDate, toInputDate } from '../../utils/date';

const defaultForm = {
  entryDate: toInputDate(),
  workingHours: '',
  stressLevel: '',
  taskCategory: '',
  workIntensity: 'MEDIUM',
};

const taskCategories = [
  'DEVELOPMENT',
  'TESTING',
  'MEETING',
  'SUPPORT',
  'DOCUMENTATION',
  'REVIEW',
  'PLANNING',
  'OTHER',
];

const WorkloadForm = ({
  onSubmit,
  loading = false,
  initialValues = {},
  submitLabel = 'Submit Entry',
  error = '',
  successMessage = '',
}) => {
  const [formData, setFormData] = useState({
    ...defaultForm,
    ...initialValues,
  });
  const [touched, setTouched] = useState({});

  const errors = useMemo(() => {
    const nextErrors = {};

    if (!formData.entryDate) {
      nextErrors.entryDate = 'Date is required.';
    } else if (isFutureDate(formData.entryDate)) {
      nextErrors.entryDate = 'Future dates are not allowed.';
    }

    if (formData.workingHours === '') {
      nextErrors.workingHours = 'Working hours are required.';
    } else if (Number(formData.workingHours) <= 0 || Number(formData.workingHours) > 24) {
      nextErrors.workingHours = 'Enter working hours between 0.5 and 24.';
    }

    if (formData.stressLevel === '') {
      nextErrors.stressLevel = 'Stress level is required.';
    } else if (Number(formData.stressLevel) < 1 || Number(formData.stressLevel) > 10) {
      nextErrors.stressLevel = 'Stress level must be between 1 and 10.';
    }

    if (!formData.taskCategory.trim()) {
      nextErrors.taskCategory = 'Task category is required.';
    }

    if (!formData.workIntensity) {
      nextErrors.workIntensity = 'Work intensity is required.';
    }

    return nextErrors;
  }, [formData]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleBlur = (event) => {
    const { name } = event.target;
    setTouched((prev) => ({
      ...prev,
      [name]: true,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setTouched({
      entryDate: true,
      workingHours: true,
      stressLevel: true,
      taskCategory: true,
      workIntensity: true,
    });

    if (Object.keys(errors).length > 0) {
      return;
    }

    await onSubmit({
      entryDate: formData.entryDate,
      workingHours: Number(formData.workingHours),
      stressLevel: Number(formData.stressLevel),
      taskCategory: formData.taskCategory,
      workIntensity: formData.workIntensity,
    });
  };

  return (
    <form className="form-layout panel-card" onSubmit={handleSubmit} noValidate>
      <div className="grid-cards">
        <div style={{ gridColumn: 'span 6' }}>
          <div className="form-group">
            <label htmlFor="entryDate" className="form-label">Date</label>
            <input
              id="entryDate"
              name="entryDate"
              type="date"
              className={`form-input ${touched.entryDate && errors.entryDate ? 'is-error' : ''}`}
              value={formData.entryDate}
              onChange={handleChange}
              onBlur={handleBlur}
              disabled={loading}
            />
            {touched.entryDate && errors.entryDate ? <p className="form-error">{errors.entryDate}</p> : null}
          </div>
        </div>

        <div style={{ gridColumn: 'span 6' }}>
          <div className="form-group">
            <label htmlFor="workingHours" className="form-label">Working hours</label>
            <input
              id="workingHours"
              name="workingHours"
              type="number"
              step="0.5"
              min="0.5"
              max="24"
              className={`form-input ${touched.workingHours && errors.workingHours ? 'is-error' : ''}`}
              value={formData.workingHours}
              onChange={handleChange}
              onBlur={handleBlur}
              placeholder="e.g. 8.5"
              disabled={loading}
            />
            {touched.workingHours && errors.workingHours ? <p className="form-error">{errors.workingHours}</p> : null}
          </div>
        </div>

        <div style={{ gridColumn: 'span 6' }}>
          <div className="form-group">
            <label htmlFor="stressLevel" className="form-label">Stress level (1-10)</label>
            <input
              id="stressLevel"
              name="stressLevel"
              type="number"
              min="1"
              max="10"
              className={`form-input ${touched.stressLevel && errors.stressLevel ? 'is-error' : ''}`}
              value={formData.stressLevel}
              onChange={handleChange}
              onBlur={handleBlur}
              placeholder="e.g. 6"
              disabled={loading}
            />
            {touched.stressLevel && errors.stressLevel ? <p className="form-error">{errors.stressLevel}</p> : null}
          </div>
        </div>

        <div style={{ gridColumn: 'span 6' }}>
          <div className="form-group">
            <label htmlFor="taskCategory" className="form-label">Task category</label>
            <select
              id="taskCategory"
              name="taskCategory"
              className={`form-select ${touched.taskCategory && errors.taskCategory ? 'is-error' : ''}`}
              value={formData.taskCategory}
              onChange={handleChange}
              onBlur={handleBlur}
              disabled={loading}
            >
              <option value="">Select a category</option>
              {taskCategories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
            {touched.taskCategory && errors.taskCategory ? <p className="form-error">{errors.taskCategory}</p> : null}
          </div>
        </div>

        <div style={{ gridColumn: 'span 12' }}>
          <div className="form-group">
            <label htmlFor="workIntensity" className="form-label">Work intensity</label>
            <select
              id="workIntensity"
              name="workIntensity"
              className={`form-select ${touched.workIntensity && errors.workIntensity ? 'is-error' : ''}`}
              value={formData.workIntensity}
              onChange={handleChange}
              onBlur={handleBlur}
              disabled={loading}
            >
              <option value="LOW">LOW</option>
              <option value="MEDIUM">MEDIUM</option>
              <option value="HIGH">HIGH</option>
            </select>
            {touched.workIntensity && errors.workIntensity ? <p className="form-error">{errors.workIntensity}</p> : null}
          </div>
        </div>
      </div>

      {error ? <div className="form-alert form-alert--error">{error}</div> : null}
      {successMessage ? <div className="form-alert form-alert--success">{successMessage}</div> : null}

      <div className="page-actions">
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? 'Submitting...' : submitLabel}
        </button>
      </div>
    </form>
  );
};

export default WorkloadForm;
