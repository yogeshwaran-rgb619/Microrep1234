import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import { describe, it, beforeEach, expect, vi } from 'vitest';

import LoginPage from '../pages/auth/LoginPage';

/* ------------------------------------------------------------------ */
/* Router Mock                                                        */
/* ------------------------------------------------------------------ */

const navigateMock = vi.fn();

vi.mock('react-router-dom', () => ({
  useNavigate: () => navigateMock,
}));

/* ------------------------------------------------------------------ */
/* API Mocks                                                          */
/* ------------------------------------------------------------------ */

vi.mock('../api/authApi', () => ({
  loginUser: vi.fn(),
  changePasswordUser: vi.fn(),
}));

import { loginUser, changePasswordUser } from '../api/authApi';

/* ------------------------------------------------------------------ */
/* Auth Store + Role Routes                                           */
/* ------------------------------------------------------------------ */

vi.mock('../app/authStore', () => ({
  getAuthState: vi.fn(() => ({ role: 'EMPLOYEE' })),
  setAuthData: vi.fn(),
}));

vi.mock('../app/roleRoutes', () => ({
  getHomeRouteByRole: vi.fn(() => '/employee'),
}));

/* ------------------------------------------------------------------ */
/* Component Mocks                                                    */
/* ------------------------------------------------------------------ */

vi.mock('../components/forms/ResetPasswordModal', () => ({
  default: ({ open, onSuccess }) =>
    open ? (
      <div data-testid="reset-modal">
        <button onClick={onSuccess}>Reset Success</button>
      </div>
    ) : null,
}));

/* ------------------------------------------------------------------ */
/* Helpers                                                            */
/* ------------------------------------------------------------------ */

const fillLoginForm = () => {
  fireEvent.change(screen.getByLabelText(/work email/i), {
    target: { value: 'test@example.com' },
  });

  fireEvent.change(screen.getByLabelText(/^password$/i), {
    target: { value: 'password123' },
  });
};

/* ------------------------------------------------------------------ */
/* Tests                                                              */
/* ------------------------------------------------------------------ */

describe('LoginPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders login page', () => {
    render(<LoginPage />);

    expect(screen.getByText('Sign in')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /sign in/i })).toBeInTheDocument();
  });

  it('shows validation errors on empty submit', async () => {
    render(<LoginPage />);

    fireEvent.click(screen.getByRole('button', { name: /sign in/i }));

    expect(await screen.findByText('Email is required.')).toBeInTheDocument();
    expect(await screen.findByText('Password is required.')).toBeInTheDocument();
  });

  it('logs in and redirects by role', async () => {
    loginUser.mockResolvedValue({ role: 'EMPLOYEE', isFirstLogin: false });

    render(<LoginPage />);

    fillLoginForm();
    fireEvent.click(screen.getByRole('button', { name: /sign in/i }));

    await waitFor(() => {
      expect(navigateMock).toHaveBeenCalledWith('/employee', { replace: true });
    });
  });

  it('opens reset password modal on first login', async () => {
    loginUser.mockResolvedValue({ role: 'EMPLOYEE', isFirstLogin: true });

    render(<LoginPage />);

    fillLoginForm();
    fireEvent.click(screen.getByRole('button', { name: /sign in/i }));

    const modal = await screen.findByTestId('reset-modal');
    expect(modal).toBeInTheDocument();

    fireEvent.click(screen.getByText('Reset Success'));

    await waitFor(() => {
      expect(navigateMock).toHaveBeenCalledWith('/employee', { replace: true });
    });
  });

  it('shows API error when login fails', async () => {
    loginUser.mockRejectedValue(new Error('Invalid credentials'));

    render(<LoginPage />);

    fillLoginForm();
    fireEvent.click(screen.getByRole('button', { name: /sign in/i }));

    expect(await screen.findByText('Invalid credentials')).toBeInTheDocument();
  });

  it('opens change password modal and submits successfully', async () => {
    changePasswordUser.mockResolvedValue({
      message: 'Password changed successfully.',
    });

    render(<LoginPage />);

    fireEvent.click(screen.getByRole('button', { name: /change password/i }));

    fireEvent.change(screen.getByLabelText(/^email$/i), {
      target: { value: 'test@example.com' },
    });

    fireEvent.change(screen.getByLabelText(/current password/i), {
      target: { value: 'oldpass123' },
    });

     fireEvent.change(
      screen.getByLabelText(/^New Password$/i),
      { target: { value: 'newpass123' } }
    );

    fireEvent.change(screen.getByLabelText(/confirm new password/i), {
      target: { value: 'newpass123' },
    });

    fireEvent.click(screen.getByRole('button', { name: /submit/i }));

    expect(
      await screen.findByText('Password changed successfully.')
    ).toBeInTheDocument();
  });

  it('shows validation errors in change password modal', async () => {
    render(<LoginPage />);

    fireEvent.click(screen.getByRole('button', { name: /change password/i }));
    fireEvent.click(screen.getByRole('button', { name: /submit/i }));

    expect(await screen.findByText('Email is required.')).toBeInTheDocument();
    expect(
      await screen.findByText('Current password is required.')
    ).toBeInTheDocument();
  });
});