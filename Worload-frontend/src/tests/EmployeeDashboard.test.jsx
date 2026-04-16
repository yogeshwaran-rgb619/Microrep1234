import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import { describe, it, beforeEach, expect, vi } from 'vitest';

import EmployeeDashboard from '../pages/employee/EmployeeDashboard';


vi.mock('../api/employeeApi', () => ({
  fetchEmployeeProfile: vi.fn(),
  fetchEmployeeBurnout: vi.fn(),
  fetchEmployeeWorkloadHistory: vi.fn(),
}));

import {
  fetchEmployeeProfile,
  fetchEmployeeBurnout,
  fetchEmployeeWorkloadHistory,
} from '../api/employeeApi';


vi.mock('../utils/date', () => ({
  getDateRangeDaysAgo: vi.fn(() => ({
    startDate: '2024-01-01',
    endDate: '2024-01-07',
  })),
  formatDate: vi.fn((date) => date),
  formatDateTime: vi.fn((date) => date),
}));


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
  default: ({ title }) => <div data-testid="loader">{title}</div>,
}));

vi.mock('../components/common/EmptyState', () => ({
  default: ({ title }) => <div data-testid="empty-state">{title}</div>,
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
  default: ({ value }) => <span>{String(value)}</span>,
}));

const mockProfile = {
  fullName: 'John Employee',
  email: 'john.emp@example.com',
  active: true,
  role: 'Developer',
  reportingManagerName: 'Jane Manager',
};

const mockBurnout = {
  burnoutLevel: 'LOW',
  reason: 'Balanced workload',
  period: 'Last 7 Days',
  calculatedAt: '2024-01-07T10:00:00Z',
};

const mockHistory = [
  {
    id: 1,
    entryDate: '2024-01-06',
    workingHours: 8,
    stressLevel: 3,
    taskCategory: 'Development',
    workIntensity: 'MEDIUM',
  },
  {
    id: 2,
    entryDate: '2024-01-07',
    workingHours: 7,
    stressLevel: 2,
    taskCategory: 'Testing',
    workIntensity: 'LOW',
  },
];

describe('EmployeeDashboard', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('shows loader while dashboard is loading', () => {
    fetchEmployeeProfile.mockReturnValue(new Promise(() => {}));
    fetchEmployeeBurnout.mockReturnValue(new Promise(() => {}));
    fetchEmployeeWorkloadHistory.mockReturnValue(new Promise(() => {}));

    render(<EmployeeDashboard />);

    expect(screen.getByTestId('loader')).toBeInTheDocument();
  });

  it('renders profile, burnout, stats, and workload history on success', async () => {
    fetchEmployeeProfile.mockResolvedValue(mockProfile);
    fetchEmployeeBurnout.mockResolvedValue(mockBurnout);
    fetchEmployeeWorkloadHistory.mockResolvedValue(mockHistory);

    render(<EmployeeDashboard />);

    await waitFor(() => {
      expect(screen.getByText('John Employee')).toBeInTheDocument();
    });


    expect(screen.getByText('john.emp@example.com')).toBeInTheDocument();
    expect(screen.getByText('Developer')).toBeInTheDocument();

    expect(screen.getByText('Balanced workload')).toBeInTheDocument();
    expect(screen.getAllByText('LOW').length).toBeGreaterThan(0);

    const statCards = screen.getAllByTestId('stat-card');
    expect(statCards).toHaveLength(3);

    expect(statCards[0]).toHaveTextContent('Recent Entries');
    expect(statCards[0]).toHaveTextContent('2');

    expect(statCards[1]).toHaveTextContent('Average Hours');
    expect(statCards[1]).toHaveTextContent('7.5');

    expect(statCards[2]).toHaveTextContent('Average Stress');
    expect(statCards[2]).toHaveTextContent('2.5');

    // Workload table
    expect(screen.getByText('Development')).toBeInTheDocument();
    expect(screen.getByText('Testing')).toBeInTheDocument();
  });

  it('shows empty states when no data exists', async () => {
    fetchEmployeeProfile.mockResolvedValue(null);
    fetchEmployeeBurnout.mockResolvedValue(null);
    fetchEmployeeWorkloadHistory.mockResolvedValue([]);

    render(<EmployeeDashboard />);

    await waitFor(() => {
      expect(screen.getAllByTestId('empty-state').length).toBeGreaterThan(0);
    });
  });

  it('shows error message when API fails', async () => {
    fetchEmployeeProfile.mockRejectedValue(new Error('API error'));
    fetchEmployeeBurnout.mockResolvedValue(null);
    fetchEmployeeWorkloadHistory.mockResolvedValue([]);

    render(<EmployeeDashboard />);

    await waitFor(() => {
      expect(screen.getByText('API error')).toBeInTheDocument();
    });
  });
});