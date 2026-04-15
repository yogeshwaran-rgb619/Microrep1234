import React from 'react';

const StatCard = ({ label, value, hint, children, className = '' }) => {
  return (
    <div className={`stat-card ${className}`.trim()}>
      <div className="stat-card__label">{label}</div>
      <div className="stat-card__value">{value ?? '—'}</div>
      {hint ? <div className="stat-card__hint">{hint}</div> : null}
      {children ? <div>{children}</div> : null}
    </div>
  );
};

export default StatCard;
