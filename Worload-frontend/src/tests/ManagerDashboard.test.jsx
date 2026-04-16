import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import { describe, it, beforeEach, expect, vi } from 'vitest';

import ManagerDashboard from '../pages/manager/ManagerDashboard';

vi.mock('../api/managerApi', () => ({
  fetchManagerTeam: vi.fn(),
}));

import { fetchManagerTeam } from '../api/managerApi';


vi.mock('../components/layout/PageContainer', () => ({
  default: ({ title, subtitle, children }) => (
    <div data-testid="page-container">
      <h1>{title}</h1>
      <p>{subtitle}</p>
      {children}
    </div>
  ),
}));

vi.mock('../components/common/Loader', () => ({
  default: ({ title, message }) => (
    <div data-testid="loader">
      <span>{title}</span>
      <span>{message}</span>
    </div>
  ),
}));

vi.mock('../components/common/EmptyState', () => ({
  default: ({ title, message }) => (
    <div data-testid="empty-state">
      <h3>{title}</h3>
      <p>{message}</p>
    </div>
  ),
}));

vi.mock('../components/common/StatCard', () => ({
  default: ({ label, value }) => (
    <div data-testid="stat-card">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  ),
}));

vi.mock('../components/common/StatusBadge', () => ({
  default: ({ label, value }) => <span>{label || value}</span>,
}));

/* ------------------------------------------------------------------ */
/* Test Data                                                          */
/* ------------------------------------------------------------------ */

const mockTeam = [
  {
    id: 1,
    fullName: 'John Doe',
    email: 'john@example.com',
    active: true,
    burnoutLevel: 'HIGH',
  },
  {
    id: 2,
    fullName: 'Jane Smith',
    email: 'jane@example.com',
    active: true,
    burnoutLevel: 'LOW',
  },
];

/* ------------------------------------------------------------------ */
/* Tests                                                              */
/* ------------------------------------------------------------------ */

describe('ManagerDashboard', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('shows loader while loading', () => {
    fetchManagerTeam.mockReturnValue(new Promise(() => {}));

    render(<ManagerDashboard />);

    expect(screen.getByTestId('loader')).toBeInTheDocument();
  });

  it('renders stats and team table on success', async () => {
    fetchManagerTeam.mockResolvedValue(mockTeam);

    render(<ManagerDashboard />);

    await waitFor(() => {
      expect(screen.getByText('John Doe')).toBeInTheDocument();
    });

    expect(screen.getByText('Team Size')).toBeInTheDocument();
    expect(screen.getByText('2')).toBeInTheDocument();
    expect(screen.getByText('High Burnout Risk')).toBeInTheDocument();
    expect(screen.getByText('1')).toBeInTheDocument();
  });

  it('shows empty state when team is empty', async () => {
    fetchManagerTeam.mockResolvedValue([]);

    render(<ManagerDashboard />);

    await waitFor(() => {
      expect(screen.getByTestId('empty-state')).toBeInTheDocument();
    });
  });

  it('shows error message when API fails', async () => {
    fetchManagerTeam.mockRejectedValue(new Error('API failure'));

    render(<ManagerDashboard />);

    await waitFor(() => {
      expect(screen.getByText('API failure')).toBeInTheDocument();
    });
  });
});