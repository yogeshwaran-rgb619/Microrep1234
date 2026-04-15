import React, { useEffect, useMemo, useState } from 'react';
import {
  assignManagerToUser,
  createUser,
  fetchUsers,
  resetUserPassword,
  updateUser,
  updateUserStatus,
} from '../../api/adminApi';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import EmptyState from '../../components/common/EmptyState';
import Loader from '../../components/common/Loader';
import StatusBadge from '../../components/common/StatusBadge';
import UserForm from '../../components/forms/UserForm';
import PageContainer from '../../components/layout/PageContainer';
import { ROLES } from '../../utils/constants';

const INITIAL_EDIT_STATE = {
  id: null,
  fullName: '',
  email: '',
  role: '',
};

const UserManagementPage = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [creating, setCreating] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [createError, setCreateError] = useState('');
  const [editError, setEditError] = useState('');
  const [selectedUser, setSelectedUser] = useState(INITIAL_EDIT_STATE);
  const [selectedManagerId, setSelectedManagerId] = useState('');
  const [confirmState, setConfirmState] = useState({ open: false, mode: '', user: null });
  const [actionLoading, setActionLoading] = useState(false);

  const loadUsers = async () => {
    setLoading(true);
    setError('');

    try {
      const response = await fetchUsers();
      setUsers(Array.isArray(response) ? response : []);
    } catch (apiError) {
      setError(apiError.message || 'Unable to load users.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const managerOptions = useMemo(
    () => users.filter((user) => String(user.role).toUpperCase() === ROLES.MANAGER),
    [users]
  );

  const handleCreateUser = async (payload) => {
    setCreating(true);
    setCreateError('');
    setSuccessMessage('');

    try {
      const response = await createUser(payload);
      setSuccessMessage(response.message || 'User created successfully.');
      await loadUsers();
    } catch (apiError) {
      setCreateError(apiError.message || 'Unable to create user.');
    } finally {
      setCreating(false);
    }
  };

  const handleEditUser = async (payload) => {
    if (!selectedUser.id) return;

    setUpdating(true);
    setEditError('');
    setSuccessMessage('');

    try {
      const response = await updateUser(selectedUser.id, payload);
      setSuccessMessage(response.message || 'User updated successfully.');
      await loadUsers();
    } catch (apiError) {
      setEditError(apiError.message || 'Unable to update user.');
    } finally {
      setUpdating(false);
    }
  };

  const handleAssignManager = async () => {
    if (!selectedUser.id || !selectedManagerId) {
      setEditError('Please select both a user and a manager.');
      return;
    }

    setActionLoading(true);
    setEditError('');
    setSuccessMessage('');

    try {
      const response = await assignManagerToUser(selectedUser.id, selectedManagerId);
      setSuccessMessage(response.message || 'Manager assigned successfully.');
      await loadUsers();
    } catch (apiError) {
      setEditError(apiError.message || 'Unable to assign manager.');
    } finally {
      setActionLoading(false);
    }
  };

  const openConfirm = (mode, user) => {
    setConfirmState({ open: true, mode, user });
  };

  const closeConfirm = () => {
    if (actionLoading) return;
    setConfirmState({ open: false, mode: '', user: null });
  };

  const handleConfirmAction = async () => {
    const { mode, user } = confirmState;
    if (!user?.id) return;

    setActionLoading(true);
    setSuccessMessage('');
    setError('');

    try {
      let response;

      if (mode === 'activate') {
        response = await updateUserStatus(user.id, true);
      } else if (mode === 'deactivate') {
        response = await updateUserStatus(user.id, false);
      } else if (mode === 'reset-password') {
        response = await resetUserPassword(user.id);
      }

      setSuccessMessage(response?.message || 'Action completed successfully.');
      await loadUsers();
      closeConfirm();
    } catch (apiError) {
      setError(apiError.message || 'Unable to complete the requested action.');
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <PageContainer title="User Management" subtitle="Create, update, control status, assign managers, and reset passwords.">
      {successMessage ? <div className="alert alert-success">{successMessage}</div> : null}
      {error ? <div className="alert alert-danger">{error}</div> : null}

      <section className="page-section grid-cards">
        <div className="grid-col-6">
          <UserForm onSubmit={handleCreateUser} submitting={creating} serverError={createError} submitLabel="Create User" />
        </div>

        <div className="grid-col-6">
          <div className="surface-card stack-md">
            <div>
              <h2 className="page-title" style={{ fontSize: '1.2rem' }}>
                Edit User
              </h2>
              <p className="page-subtitle">Select a user from the list below to update their profile information.</p>
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="selectedUserId">
                Select User
              </label>
              <select
                id="selectedUserId"
                className="form-select"
                value={selectedUser.id || ''}
                onChange={(event) => {
                  const user = users.find((item) => String(item.id) === event.target.value);
                  setSelectedUser(
                    user
                      ? {
                          id: user.id,
                          fullName: user.fullName || '',
                          email: user.email || '',
                          role: user.role || '',
                        }
                      : INITIAL_EDIT_STATE
                  );
                  setSelectedManagerId(user?.managerId ? String(user.managerId) : '');
                }}
              >
                <option value="">Choose a user</option>
                {users.map((user) => (
                  <option key={user.id} value={user.id}>
                    {user.fullName || user.email}
                  </option>
                ))}
              </select>
            </div>

            {selectedUser.id ? (
              <>
                <UserForm
                  initialValues={selectedUser}
                  onSubmit={handleEditUser}
                  submitting={updating}
                  serverError={editError}
                  submitLabel="Update User"
                />

                <div className="surface-card stack-md">
                  <div>
                    <h3 className="page-title" style={{ fontSize: '1.05rem' }}>
                      Assign Manager
                    </h3>
                    <p className="page-subtitle">Map the selected user to an available manager.</p>
                  </div>

                  <div className="form-field">
                    <label className="form-label" htmlFor="managerId">
                      Manager
                    </label>
                    <select
                      id="managerId"
                      className="form-select"
                      value={selectedManagerId}
                      onChange={(event) => setSelectedManagerId(event.target.value)}
                    >
                      <option value="">Select manager</option>
                      {managerOptions.map((manager) => (
                        <option key={manager.id} value={manager.id}>
                          {manager.fullName || manager.email}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="form-actions">
                    <button type="button" className="btn btn-secondary" onClick={handleAssignManager} disabled={actionLoading}>
                      {actionLoading ? 'Assigning...' : 'Assign Manager'}
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <EmptyState title="No user selected" message="Select a user to edit details or assign a manager." />
            )}
          </div>
        </div>
      </section>

      <section className="page-section">
        <div className="surface-card stack-md">
          <div>
            <h2 className="page-title" style={{ fontSize: '1.2rem' }}>
              User Directory
            </h2>
            <p className="page-subtitle">Operational control panel for user status and password reset actions.</p>
          </div>

          {loading ? (
            <Loader title="Loading users" message="Fetching user directory and account controls." />
          ) : users.length === 0 ? (
            <EmptyState title="No users found" message="There are no users available in the system right now." />
          ) : (
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((user) => (
                    <tr key={user.id}>
                      <td>{user.fullName || '—'}</td>
                      <td>{user.email || '—'}</td>
                      <td>
                        <StatusBadge type="role" value={user.role} />
                      </td>
                      <td>
                        <StatusBadge type="active" value={user.active} />
                      </td>
                      <td>
                        <div className="inline-actions">
                          <button
                            type="button"
                            className="btn btn-sm btn-outline"
                            onClick={() => openConfirm(user.active === false ? 'activate' : 'deactivate', user)}
                          >
                            {user.active === false ? 'Activate' : 'Deactivate'}
                          </button>
                          <button
                            type="button"
                            className="btn btn-sm btn-secondary"
                            onClick={() => openConfirm('reset-password', user)}
                          >
                            Reset Password
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>

      <ConfirmDialog
        open={confirmState.open}
        title={
          confirmState.mode === 'reset-password'
            ? 'Reset user password'
            : confirmState.mode === 'activate'
            ? 'Activate user'
            : 'Deactivate user'
        }
        message={
          confirmState.mode === 'reset-password'
            ? `Reset password for ${confirmState.user?.fullName || 'this user'}?`
            : confirmState.mode === 'activate'
            ? `Activate ${confirmState.user?.fullName || 'this user'}?`
            : `Deactivate ${confirmState.user?.fullName || 'this user'}?`
        }
        confirmText={confirmState.mode === 'reset-password' ? 'Reset Password' : 'Confirm'}
        confirmVariant={confirmState.mode === 'activate' ? 'primary' : 'danger'}
        onCancel={closeConfirm}
        onConfirm={handleConfirmAction}
        loading={actionLoading}
      />
    </PageContainer>
  );
};

export default UserManagementPage;
