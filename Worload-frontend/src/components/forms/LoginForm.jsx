import React, { useMemo, useState } from 'react';

const initialForm = {
  email: '',
  password: '',
};

const LoginForm = ({ onSubmit, loading = false, error = '' }) => {
  const [formData, setFormData] = useState(initialForm);
  const [touched, setTouched] = useState({});

  const errors = useMemo(() => {
    const nextErrors = {};

    if (!formData.email.trim()) {
      nextErrors.email = 'Email is required.';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      nextErrors.email = 'Enter a valid email address.';
    }

    if (!formData.password.trim()) {
      nextErrors.password = 'Password is required.';
    } else if (formData.password.trim().length < 4) {
      nextErrors.password = 'Password must be at least 4 characters.';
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
      email: true,
      password: true,
    };
    setTouched(nextTouched);

    if (Object.keys(errors).length > 0) {
      return;
    }

    await onSubmit({
      email: formData.email.trim(),
      password: formData.password,
    });
  };

  return (
    <form className="auth-form" onSubmit={handleSubmit} noValidate>
      <div className="form-group">
        <label htmlFor="email" className="form-label">Work email</label>
        <input
          id="email"
          name="email"
          type="email"
          className={`form-input ${touched.email && errors.email ? 'is-error' : ''}`}
          placeholder="name@company.com"
          value={formData.email}
          onChange={handleChange}
          onBlur={handleBlur}
          disabled={loading}
        />
        {touched.email && errors.email ? <p className="form-error">{errors.email}</p> : null}
      </div>

      <div className="form-group">
        <label htmlFor="password" className="form-label">Password</label>
        <input
          id="password"
          name="password"
          type="password"
          className={`form-input ${touched.password && errors.password ? 'is-error' : ''}`}
          placeholder="Enter your password"
          value={formData.password}
          onChange={handleChange}
          onBlur={handleBlur}
          disabled={loading}
        />
        {touched.password && errors.password ? <p className="form-error">{errors.password}</p> : null}
      </div>

      {error ? <div className="form-alert form-alert--error">{error}</div> : null}

      <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
        {loading ? 'Signing in...' : 'Login'}
      </button>
    </form>
  );
};

export default LoginForm;
