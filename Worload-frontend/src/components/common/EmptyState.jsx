import React from 'react';

const EmptyState = ({
  title = 'No data available',
  message = 'There is nothing to display right now. Please try again later or adjust your filters.',
  action = null,
}) => {
  return (
    <div className="empty-state">
      <div className="empty-state__inner stack-sm">
        <h3 className="empty-state__title">{title}</h3>
        <p className="empty-state__text">{message}</p>
        {action ? <div className="inline-actions" style={{ justifyContent: 'center' }}>{action}</div> : null}
      </div>
    </div>
  );
};

export default EmptyState;
