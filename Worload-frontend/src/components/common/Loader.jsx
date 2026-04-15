import React from 'react';

const Loader = ({ title = 'Loading data', message = 'Please wait while we fetch the latest information.' }) => {
  return (
    <div className="loading-state" role="status" aria-live="polite">
      <div className="loading-state__inner stack-sm">
        <div
          aria-hidden="true"
          style={{
            width: '3rem',
            height: '3rem',
            margin: '0 auto',
            borderRadius: '999px',
            border: '4px solid rgba(39, 35, 92, 0.12)',
            borderTopColor: '#97247E',
            animation: 'spin 0.9s linear infinite',
          }}
        />
        <h3 className="loading-state__title">{title}</h3>
        <p className="loading-state__text">{message}</p>
      </div>
    </div>
  );
};

export default Loader;
