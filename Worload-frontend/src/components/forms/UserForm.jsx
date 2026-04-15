import React, { useEffect, useRef, useState } from 'react';
import { ROLES } from '../../utils/constants';
 
const INITIAL_STATE = {
  fullName: '',
  email: '',
  role: '',
};
 
const ALLOWED_ROLE_OPTIONS = [ROLES.EMPLOYEE, ROLES.MANAGER];
 
const UserForm = ({
  initialValues = {},
  onSubmit,
  submitting = false,
  serverError = '',
  submitLabel = 'Save User',
}) => {
  const [formData, setFormData] = useState({
    ...INITIAL_STATE,
    ...initialValues,
  });
  const [errors, setErrors] = useState({});
 
  // ✅ Fix: use a ref to track the serialized previous value
  // so this effect only fires when initialValues content truly changes,
  // NOT on every parent re-render that passes a new object reference
  const prevInitialValuesRef = useRef(null);
 
  useEffect(() => {
    const serialized = JSON.stringify(initialValues);
    if (prevInitialValuesRef.current === serialized) return;
    prevInitialValuesRef.current = serialized;
 
    setFormData({
      ...INITIAL_STATE,
      ...initialValues,
    });
    setErrors({});
  }, [initialValues]);
 
  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: '' }));
  };
 
  const validate = () => {
    const nextErrors = {};
 
    if (!String(formData.fullName || '').trim()) {
      nextErrors.fullName = 'Full name is required.';
    }
 
    if (!String(formData.email || '').trim()) {
      nextErrors.email = 'Email is required.';
    } else if (
      !/^[A-Z0-9._%+-]+@[A-Z0-9.-]+.[A-Z]{2,}$/i.test(String(formData.email).trim())
    ) {
      nextErrors.email = 'Please enter a valid email address.';
    }
 
    if (!String(formData.role || '').trim()) {
      nextErrors.role = 'Role is required.';
    } else if (!ALLOWED_ROLE_OPTIONS.includes(formData.role)) {
      nextErrors.role = 'Only EMPLOYEE and MANAGER roles are allowed.';
    }
 
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };
 
  const handleSubmit = (event) => {
    event.preventDefault();
    if (!validate()) return;
    if (typeof onSubmit === 'function') {
      onSubmit({
        fullName: String(formData.fullName).trim(),
        email: String(formData.email).trim(),
        role: formData.role,
      });
    }
  };
 
  return (
    <div className="surface-card stack-md">
      <div>
        <h2 className="page-title" style={{ fontSize: '1.2rem' }}>
          User Form
        </h2>
        <p className="page-subtitle">Create or update employee and manager accounts.</p>
      </div>
 
      <form className="stack-md" onSubmit={handleSubmit}>
        {serverError ? <div className="alert alert-danger">{serverError}</div> : null}
 
        <div className="form-field">
          <label className="form-label" htmlFor="fullName">
            Full Name
          </label>
          <input
            id="fullName"
            name="fullName"
            type="text"
            className="form-input"
            value={formData.fullName}
            onChange={handleChange}
            placeholder="Enter full name"
            disabled={submitting}
          />
          {errors.fullName ? (
            <span className="form-error-text">{errors.fullName}</span>
          ) : null}
        </div>
 
        <div className="form-field">
          <label className="form-label" htmlFor="email">
            Email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            className="form-input"
            value={formData.email}
            onChange={handleChange}
            placeholder="Enter work email"
            disabled={submitting}
          />
          {errors.email ? (
            <span className="form-error-text">{errors.email}</span>
          ) : null}
        </div>
 
        <div className="form-field">
          <label className="form-label" htmlFor="role">
            Role
          </label>
          <select
            id="role"
            name="role"
            className="form-select"
            value={formData.role}
            onChange={handleChange}
            disabled={submitting}
          >
            <option value="">Select role</option>
            {ALLOWED_ROLE_OPTIONS.map((role) => (
              <option key={role} value={role}>
                {role}
              </option>
            ))}
          </select>
          {errors.role ? (
            <span className="form-error-text">{errors.role}</span>
          ) : null}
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
 
export default UserForm;