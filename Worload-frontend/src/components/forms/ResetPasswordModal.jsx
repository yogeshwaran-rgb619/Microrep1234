import React, { useMemo, useState } from 'react';

const initialPasswordForm = {
  newPassword: '',
  confirmPassword: '',
};

const ResetPasswordModal = ({ open, onSubmit, loading = false, error = '' }) => {
  const [formData, setFormData] = useState(initialPasswordForm);
  const [touched, setTouched] = useState({});

  const errors = useMemo(() => {
    const nextErrors = {};

    if (!formData.newPassword.trim()) {
      nextErrors.newPassword = 'New password is required.';
    } else if (formData.newPassword.length < 8) {
      nextErrors.newPassword = 'Password must be at least 8 characters.';
    }

    if (!formData.confirmPassword.trim()) {
      nextErrors.confirmPassword = 'Please confirm your new password.';
    } else if (formData.newPassword !== formData.confirmPassword) {
      nextErrors.confirmPassword = 'Passwords do not match.';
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

    const nextTouched = {
      newPassword: true,
      confirmPassword: true,
    };
    setTouched(nextTouched);

    if (Object.keys(errors).length > 0) {
      return;
    }

    await onSubmit({
      newPassword: formData.newPassword,
      confirmPassword: formData.confirmPassword,
    });
  };

  if (!open) return null;

  return (
    <div className="dialog-backdrop" role="presentation">
      <div className="dialog-card dialog-card--wide" role="dialog" aria-modal="true" aria-labelledby="reset-password-title">
        <div className="dialog-card__header">
          <span className="status-badge status-badge--medium">First-time setup</span>
          <h2 id="reset-password-title" className="dialog-card__title">Create your new password</h2>
        </div>

        <p className="dialog-card__message">
          For security, please replace the temporary password before continuing to your workspace.
        </p>

        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label htmlFor="newPassword" className="form-label">New password</label>
            <input
              id="newPassword"
              name="newPassword"
              type="password"
              className={`form-input ${touched.newPassword && errors.newPassword ? 'is-error' : ''}`}
              placeholder="Enter a strong password"
              value={formData.newPassword}
              onChange={handleChange}
              onBlur={handleBlur}
              disabled={loading}
            />
            {touched.newPassword && errors.newPassword ? <p className="form-error">{errors.newPassword}</p> : null}
          </div>

          <div className="form-group">
            <label htmlFor="confirmPassword" className="form-label">Confirm password</label>
            <input
              id="confirmPassword"
              name="confirmPassword"
              type="password"
              className={`form-input ${touched.confirmPassword && errors.confirmPassword ? 'is-error' : ''}`}
              placeholder="Re-enter your new password"
              value={formData.confirmPassword}
              onChange={handleChange}
              onBlur={handleBlur}
              disabled={loading}
            />
            {touched.confirmPassword && errors.confirmPassword ? <p className="form-error">{errors.confirmPassword}</p> : null}
          </div>

          {error ? <div className="form-alert form-alert--error">{error}</div> : null}

          <div className="dialog-card__actions dialog-card__actions--end">
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Updating password...' : 'Confirm'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ResetPasswordModal;
