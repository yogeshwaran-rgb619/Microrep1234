import React, { useMemo } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { clearAuthData, getAuthState } from '../../app/authStore';
import { APP_ROUTES, ROLES } from '../../utils/constants';

const NAV_ITEMS_BY_ROLE = {
  [ROLES.EMPLOYEE]: [
    { label: 'Dashboard', path: APP_ROUTES.EMPLOYEE_DASHBOARD },
    { label: 'Daily Work Entry', path: APP_ROUTES.EMPLOYEE_WORKLOAD_NEW },
    { label: 'Workload History', path: APP_ROUTES.EMPLOYEE_HISTORY },
    { label: 'Burnout Alerts', path: APP_ROUTES.EMPLOYEE_ALERTS },
  ],
  [ROLES.MANAGER]: [
    { label: 'Dashboard', path: APP_ROUTES.MANAGER_DASHBOARD },
    { label: 'Team Analytics & Heat Map', path: APP_ROUTES.MANAGER_ANALYTICS },
    { label: 'Personal Workload Entry', path: APP_ROUTES.MANAGER_WORKLOAD_NEW },
  ],
  [ROLES.ADMIN]: [
    { label: 'Dashboard', path: APP_ROUTES.ADMIN_DASHBOARD },
    { label: 'User Management', path: APP_ROUTES.ADMIN_USERS },
    { label: 'System Configuration', path: APP_ROUTES.ADMIN_CONFIG },
    { label: 'Security & Access', path: APP_ROUTES.ADMIN_SECURITY },
    { label: 'Logs & Health', path: APP_ROUTES.ADMIN_LOGS },
  ],
};

const getRoleLabel = (role) => {
  if (role === ROLES.ADMIN) return 'Admin';
  if (role === ROLES.MANAGER) return 'Manager';
  return 'Employee';
};

const Navbar = () => {
  const navigate = useNavigate();
  const auth = getAuthState();

  const navItems = useMemo(() => NAV_ITEMS_BY_ROLE[auth.role] || [], [auth.role]);

  const handleLogout = () => {
    clearAuthData();
    navigate('/login', { replace: true });
  };

  return (
    <header className="top-navbar">
      <div className="top-navbar__inner">
        <div className="top-navbar__brand">
          <div className="top-navbar__brand-badge">EW</div>
          <div className="top-navbar__brand-copy">
            <span className="top-navbar__brand-title">Workload Monitor</span>
            <span className="top-navbar__brand-subtitle">Employee Wellbeing Intelligence</span>
          </div>
        </div>

        <nav className="top-navbar__nav" aria-label="Primary navigation">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `top-navbar__link ${isActive ? 'is-active' : ''}`.trim()
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="top-navbar__actions">
          <div className="top-navbar__user">
            <strong>{auth.fullName || 'Authenticated User'}</strong>
            <span>
              {auth.email || 'No email available'} · {getRoleLabel(auth.role)}
            </span>
          </div>

          <button type="button" id='btnadmin' className="btn btn-btn-danger btn-outline" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
