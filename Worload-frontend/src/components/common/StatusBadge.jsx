import React from 'react';
import { ROLES } from '../../utils/constants';

const normalizeValue = (value) => String(value ?? '').trim().toUpperCase();

const getBadgeConfig = (type, value) => {
  const normalizedType = normalizeValue(type);
  const normalizedValue = normalizeValue(value);

  if (normalizedType === 'ROLE') {
    if (normalizedValue === ROLES.ADMIN) return { tone: 'danger', label: 'Admin' };
    if (normalizedValue === ROLES.MANAGER) return { tone: 'secondary', label: 'Manager' };
    return { tone: 'neutral', label: 'Employee' };
  }

  if (normalizedType === 'INTENSITY') {
    if (normalizedValue === 'HIGH') return { tone: 'danger', label: 'High Intensity' };
    if (normalizedValue === 'MEDIUM') return { tone: 'warning', label: 'Medium Intensity' };
    return { tone: 'success', label: 'Low Intensity' };
  }

  if (normalizedType === 'BURNOUT') {
    if (normalizedValue === 'HIGH') return { tone: 'danger', label: 'High Burnout' };
    if (normalizedValue === 'MEDIUM') return { tone: 'warning', label: 'Medium Burnout' };
    return { tone: 'success', label: 'Low Burnout' };
  }

  if (normalizedType === 'ACTIVE') {
    if (normalizedValue === 'FALSE' || normalizedValue === 'INACTIVE') {
      return { tone: 'danger', label: 'Inactive' };
    }
    return { tone: 'success', label: 'Active' };
  }

  return { tone: 'neutral', label: value || 'Unknown' };
};

const StatusBadge = ({ type, value, label }) => {
  const config = getBadgeConfig(type, value);

  return <span className={`badge badge-${config.tone}`}>{label || config.label}</span>;
};

export default StatusBadge;
