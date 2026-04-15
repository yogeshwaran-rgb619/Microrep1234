import React from 'react'
import { render, screen, waitFor } from '@testing-library/react'
import '@testing-library/jest-dom'
import { vi } from 'vitest'

import AdminDashboard from '../pages/admin/AdminDashboard'
import * as adminApi from '../api/adminApi'

/* =========================
   MOCKS (IMPORTANT)
========================= */

// ✅ Mock Navbar to fix useNavigate error
vi.mock('../components/layout/Navbar', () => ({
  default: () => <div data-testid="navbar" />,
}))

vi.mock('../components/common/Loader', () => ({
  default: () => <div data-testid="loader">Loading...</div>,
}))

vi.mock('../components/common/EmptyState', () => ({
  default: ({ title, message }) => (
    <div data-testid="empty-state">
      <h3>{title}</h3>
      <p>{message}</p>
    </div>
  ),
}))

vi.mock('../components/common/StatCard', () => ({
  default: ({ label, value }) => (
    <div data-testid={`stat-${label}`}>
      {label}: {value}
    </div>
  ),
}))

vi.mock('../components/common/StatusBadge', () => ({
  default: ({ label }) => <span>{label}</span>,
}))

vi.mock('../components/layout/PageContainer', () => ({
  default: ({ title, children }) => (
    <div>
      <h1>{title}</h1>
      {children}
    </div>
  ),
}))

/* =========================
   TESTS
========================= */

describe('AdminDashboard', () => {
  afterEach(() => {
    vi.clearAllMocks()
  })

  test('shows loader while fetching data', async () => {
    vi.spyOn(adminApi, 'fetchAllBurnoutResults').mockResolvedValueOnce([])
    vi.spyOn(adminApi, 'fetchUsers').mockResolvedValueOnce([])

    render(<AdminDashboard />)

    expect(screen.getByTestId('loader')).toBeInTheDocument()
  })

  test('renders dashboard with user and burnout data', async () => {
    vi.spyOn(adminApi, 'fetchAllBurnoutResults').mockResolvedValueOnce([
      { burnoutLevel: 'HIGH' },
      { burnoutLevel: 'LOW' },
      { burnoutLevel: 'HIGH' },
    ])

    vi.spyOn(adminApi, 'fetchUsers').mockResolvedValueOnce([
      { id: 1, active: true },
      { id: 2, active: false },
      { id: 3, active: true },
    ])

    render(<AdminDashboard />)

    await waitFor(() =>
      expect(screen.getByText('Admin Dashboard')).toBeInTheDocument()
    )

    expect(screen.getByTestId('stat-Total Users')).toHaveTextContent('3')
    expect(screen.getByTestId('stat-Active Users')).toHaveTextContent('2')
    expect(screen.getByTestId('stat-High Burnout Cases')).toHaveTextContent('2')

    expect(screen.getByText('LOW')).toBeInTheDocument()
    expect(screen.getByText('MEDIUM')).toBeInTheDocument()
    expect(screen.getByText('HIGH')).toBeInTheDocument()
  })

  test('shows warning when burnout data fails (soft fail)', async () => {
    vi.spyOn(adminApi, 'fetchAllBurnoutResults').mockRejectedValueOnce(
      new Error('Burnout error')
    )

    vi.spyOn(adminApi, 'fetchUsers').mockResolvedValueOnce([
      { id: 1, active: true },
    ])

    render(<AdminDashboard />)

    await waitFor(() =>
      expect(
        screen.getByText('Burnout results could not be loaded.')
      ).toBeInTheDocument()
    )
  })

  test('shows dashboard error when users fail (hard fail)', async () => {
    vi.spyOn(adminApi, 'fetchAllBurnoutResults').mockResolvedValueOnce([])

    vi.spyOn(adminApi, 'fetchUsers').mockRejectedValueOnce({
      message: 'Users API failed',
    })

    render(<AdminDashboard />)

    await waitFor(() =>
      expect(screen.getByText('Users API failed')).toBeInTheDocument()
    )
  })

  test('shows empty state when no burnout data exists', async () => {
    vi.spyOn(adminApi, 'fetchAllBurnoutResults').mockResolvedValueOnce([])
    vi.spyOn(adminApi, 'fetchUsers').mockResolvedValueOnce([
      { id: 1, active: true },
    ])

    render(<AdminDashboard />)

    await waitFor(() =>
      expect(screen.getByTestId('empty-state')).toBeInTheDocument()
    )

    expect(screen.getByText('No burnout data')).toBeInTheDocument()
  })
})