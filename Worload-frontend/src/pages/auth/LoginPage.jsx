import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { loginUser, changePasswordUser } from '../../api/authApi';
import ResetPasswordModal from '../../components/forms/ResetPasswordModal';
import { getHomeRouteByRole } from '../../app/roleRoutes';
import { getAuthState, setAuthData } from '../../app/authStore';
 
const INITIAL_FORM = {
  email: '',
  password: '',
};
 
const INITIAL_CHANGE_PASSWORD_FORM = {
  email: '',
  currentPassword: '',
  newPassword: '',
  confirmPassword: '',
};
 
const LoginPage = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');
  const [resetModalOpen, setResetModalOpen] = useState(false);
 
  const [changePasswordOpen, setChangePasswordOpen] = useState(false);
  const [changePasswordForm, setChangePasswordForm] = useState(
    INITIAL_CHANGE_PASSWORD_FORM
  );
  const [changePasswordErrors, setChangePasswordErrors] = useState({});
  const [changePasswordSubmitting, setChangePasswordSubmitting] = useState(false);
  const [changePasswordServerError, setChangePasswordServerError] = useState('');
  const [changePasswordSuccess, setChangePasswordSuccess] = useState('');
 
  const pageSubtitle = useMemo(
    () =>
      'Sign in securely to access workload visibility, burnout monitoring, and operational insights.',
    []
  );
 
  const validate = () => {
    const nextErrors = {};
 
    if (!formData.email.trim()) {
      nextErrors.email = 'Email is required.';
    } else if (
      !/^[A-Z0-9._%+-]+@[A-Z0-9.-]+.[A-Z]{2,}$/i.test(formData.email.trim())
    ) {
      nextErrors.email = 'Please enter a valid email address.';
    }
 
    if (!formData.password) {
      nextErrors.password = 'Password is required.';
    }
 
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };
 
  const validateChangePassword = () => {
    const nextErrors = {};
 
    if (!changePasswordForm.email.trim()) {
      nextErrors.email = 'Email is required.';
    } else if (
      !/^[A-Z0-9._%+-]+@[A-Z0-9.-]+.[A-Z]{2,}$/i.test(
        changePasswordForm.email.trim()
      )
    ) {
      nextErrors.email = 'Please enter a valid email address.';
    }
 
    if (!changePasswordForm.currentPassword) {
      nextErrors.currentPassword = 'Current password is required.';
    }
 
    if (!changePasswordForm.newPassword) {
      nextErrors.newPassword = 'New password is required.';
    } else if (changePasswordForm.newPassword.length < 6) {
      nextErrors.newPassword = 'New password must be at least 6 characters.';
    }
 
    if (!changePasswordForm.confirmPassword) {
      nextErrors.confirmPassword = 'Confirm password is required.';
    } else if (
      changePasswordForm.newPassword !== changePasswordForm.confirmPassword
    ) {
      nextErrors.confirmPassword = 'New password and confirm password must match.';
    }
 
    setChangePasswordErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };
 
  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: '' }));
    setServerError('');
  };
 
  const handleChangePasswordInput = (event) => {
    const { name, value } = event.target;
    setChangePasswordForm((prev) => ({ ...prev, [name]: value }));
    setChangePasswordErrors((prev) => ({ ...prev, [name]: '' }));
    setChangePasswordServerError('');
    setChangePasswordSuccess('');
  };
 
  const redirectByRole = (role) => {
    const nextRoute = getHomeRouteByRole(role);
    navigate(nextRoute, { replace: true });
  };
 
  const handleSubmit = async (event) => {
    event.preventDefault();
 
    if (!validate()) return;
 
    setSubmitting(true);
    setServerError('');
 
    try {
      const authData = await loginUser({
        email: formData.email.trim(),
        password: formData.password,
      });
 
      setAuthData(authData);
 
      if (authData?.isFirstLogin) {
        setResetModalOpen(true);
      } else {
        redirectByRole(authData?.role);
      }
    } catch (error) {
      const msg =
        error?.response?.data?.message ||
        error?.response?.data?.error ||
        error?.message ||
        'Unable to sign in. Please try again.';
      setServerError(msg);
    } finally {
      setSubmitting(false);
    }
  };
 
  const handleChangePasswordSubmit = async (event) => {
    event.preventDefault();
 
    if (!validateChangePassword()) return;
 
    setChangePasswordSubmitting(true);
    setChangePasswordServerError('');
    setChangePasswordSuccess('');
 
    try {
      const response = await changePasswordUser({
        email: changePasswordForm.email.trim(),
        currentPassword: changePasswordForm.currentPassword,
        newPassword: changePasswordForm.newPassword,
        confirmPassword: changePasswordForm.confirmPassword,
      });
 
      setChangePasswordSuccess(
        response?.message || 'Password changed successfully.'
      );
 
      setChangePasswordForm(INITIAL_CHANGE_PASSWORD_FORM);
 
      setTimeout(() => {
        setChangePasswordOpen(false);
        setChangePasswordSuccess('');
      }, 1500);
    } catch (error) {
      const msg =
        error?.response?.data?.message ||
        error?.response?.data?.error ||
        error?.message ||
        'Unable to change password. Please try again.';
      setChangePasswordServerError(msg);
    } finally {
      setChangePasswordSubmitting(false);
    }
  };
 
  const handleResetSuccess = () => {
    const auth = getAuthState();
    setResetModalOpen(false);
    redirectByRole(auth.role);
  };
 
  const handleResetClose = () => {
    setResetModalOpen(false);
    navigate('/login', { replace: true });
  };
 
  return (
    <>
      <div className="auth-layout">
        <section className="auth-layout__panel">
          <div className="auth-layout__content">
            <div className="auth-brand">
              <div className="auth-brand__logo">EW</div>
              <div className="auth-brand__text">
                <span className="auth-brand__title">
                  Employee Workload Monitoring
                </span>
                <span className="auth-brand__subtitle">
                  Burnout Prediction System
                </span>
              </div>
            </div>
 
            <h1 className="auth-heading">
              Workload intelligence for healthier teams.
            </h1>
            <p className="auth-copy"></p>
          </div>
        </section>
 
        <section className="auth-card-wrap">
          <div className="auth-card">
            <h2 className="auth-card__title">Sign in</h2>
            <p className="auth-card__subtitle">{pageSubtitle}</p>
 
            <form className="stack-md" onSubmit={handleSubmit}>
              {serverError ? (
                <div className="alert alert-danger">{serverError}</div>
              ) : null}
 
              <div className="form-field">
                <label className="form-label" htmlFor="email">
                  Work Email
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  className="form-input"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="Enter your work email"
                  autoComplete="username"
                  disabled={submitting}
                />
                {errors.email ? (
                  <span className="form-error-text">{errors.email}</span>
                ) : null}
              </div>
 
              <div className="form-field">
                <label className="form-label" htmlFor="password">
                  Password
                </label>
                <input
                  id="password"
                  name="password"
                  type="password"
                  className="form-input"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  disabled={submitting}
                />
                {errors.password ? (
                  <span className="form-error-text">{errors.password}</span>
                ) : null}
              </div>
 
              <div className="auth-link-row">
                <button
                  type="button"
                  className="text-link"
                  onClick={() => {
                    setChangePasswordOpen(true);
                    setChangePasswordServerError('');
                    setChangePasswordSuccess('');
                    setChangePasswordForm((prev) => ({
                      ...prev,
                      email: formData.email || '',
                    }));
                  }}
                >
                  Change Password
                </button>
              </div>
 
              <button
                type="submit"
                className="btn btn-primary btn-block"
                disabled={submitting}
              >
                {submitting ? 'Signing in...' : 'Sign In'}
              </button>
            </form>
          </div>
        </section>
      </div>
 
      <ResetPasswordModal
        open={resetModalOpen}
        onSuccess={handleResetSuccess}
        onClose={handleResetClose}
      />
 
      {changePasswordOpen ? (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div className="modal-card">
            <div className="modal-card__header">
              <h3 className="modal-card__title">Change Password</h3>
              <button
                type="button"
                className="modal-card__close btn btn-danger"
                onClick={() => setChangePasswordOpen(false)}
              >
               ×
              </button>
            </div>
 
            <form className="stack-md" onSubmit={handleChangePasswordSubmit}>
              {changePasswordServerError ? (
                <div className="alert alert-danger">
                  {changePasswordServerError}
                </div>
              ) : null}
 
              {changePasswordSuccess ? (
                <div className="alert alert-success">
                  {changePasswordSuccess}
                </div>
              ) : null}
 
              <div className="form-field">
                <label className="form-label" htmlFor="change-email">
                  Email
                </label>
                <input
                  id="change-email"
                  name="email"
                  type="email"
                  className="form-input"
                  value={changePasswordForm.email}
                  onChange={handleChangePasswordInput}
                  placeholder="Enter your work email"
                  disabled={changePasswordSubmitting}
                />
                {changePasswordErrors.email ? (
                  <span className="form-error-text">
                    {changePasswordErrors.email}
                  </span>
                ) : null}
              </div>
 
              <div className="form-field">
                <label className="form-label" htmlFor="change-currentPassword">
                  Current Password
                </label>
                <input
                  id="change-currentPassword"
                  name="currentPassword"
                  type="password"
                  className="form-input"
                  value={changePasswordForm.currentPassword}
                  onChange={handleChangePasswordInput}
                  placeholder="Enter current password"
                  disabled={changePasswordSubmitting}
                />
                {changePasswordErrors.currentPassword ? (
                  <span className="form-error-text">
                    {changePasswordErrors.currentPassword}
                  </span>
                ) : null}
              </div>
 
              <div className="form-field">
                <label className="form-label" htmlFor="change-newPassword">
                  New Password
                </label>
                <input
                  id="change-newPassword"
                  name="newPassword"
                  type="password"
                  className="form-input"
                  value={changePasswordForm.newPassword}
                  onChange={handleChangePasswordInput}
                  placeholder="Enter new password"
                  disabled={changePasswordSubmitting}
                />
                {changePasswordErrors.newPassword ? (
                  <span className="form-error-text">
                    {changePasswordErrors.newPassword}
                  </span>
                ) : null}
              </div>
 
              <div className="form-field">
                <label className="form-label" htmlFor="change-confirmPassword">
                  Confirm New Password
                </label>
                <input
                  id="change-confirmPassword"
                  name="confirmPassword"
                  type="password"
                  className="form-input"
                  value={changePasswordForm.confirmPassword}
                  onChange={handleChangePasswordInput}
                  placeholder="Confirm new password"
                  disabled={changePasswordSubmitting}
                />
                {changePasswordErrors.confirmPassword ? (
                  <span className="form-error-text">
                    {changePasswordErrors.confirmPassword}
                  </span>
                ) : null}
              </div>
 
              <button
                type="submit"
                className="btn btn-primary btn-block"
                disabled={changePasswordSubmitting}
              >
                {changePasswordSubmitting ? 'Submitting...' : 'Submit'}
              </button>
            </form>
          </div>
        </div>
      ) : null}
    </>
  );
};
 
export default LoginPage;