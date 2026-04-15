import React from 'react';

const ConfirmDialog = ({
  open,
  title = 'Confirm action',
  message = 'Are you sure you want to continue?',
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  confirmVariant = 'danger',
  onConfirm,
  onCancel,
  loading = false,
}) => {
  if (!open) return null;

  const confirmButtonClass =
    confirmVariant === 'primary'
      ? 'btn btn-primary'
      : confirmVariant === 'secondary'
      ? 'btn btn-secondary'
      : 'btn btn-danger';

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="confirm-dialog-title">
      <div className="modal-card">
        <div className="modal-card__header">
          <h3 className="modal-card__title" id="confirm-dialog-title">
            {title}
          </h3>
          <p className="modal-card__subtitle">{message}</p>
        </div>

        <div className="modal-card__footer">
          <button type="button" className="btn btn-ghost" onClick={onCancel} disabled={loading}>
            {cancelText}
          </button>
          <button type="button" className={confirmButtonClass} onClick={onConfirm} disabled={loading}>
            {loading ? 'Processing...' : confirmText}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmDialog;
