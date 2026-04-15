export const CHART_PALETTE = [
  '#01696f',
  '#006494',
  '#437a22',
  '#d19900',
  '#da7101',
  '#7a39bb',
  '#a12c7b',
  '#964219',
];
 
export const CHART_COLORS = {
  primary: '#01696f',
  warning: '#964219',
  error: '#a12c7b',
  success: '#437a22',
  blue: '#006494',
  orange: '#da7101',
  gold: '#d19900',
  purple: '#7a39bb',
};
 
export const BURNOUT_RISK_COLORS = {
  LOW: '#437a22',
  MODERATE: '#d19900',
  HIGH: '#da7101',
  CRITICAL: '#a12c7b',
};
 
export const INTENSITY_COLORS = {
  LOW: '#437a22',
  MODERATE: '#006494',
  HIGH: '#da7101',
  CRITICAL: '#a12c7b',
};
 
export const getBurnoutChartColor = (riskLevel = '') => {
  return BURNOUT_RISK_COLORS[String(riskLevel).toUpperCase()] || '#7a7974';
};
 
export const getIntensityChartColor = (intensity = '') => {
  return INTENSITY_COLORS[String(intensity).toUpperCase()] || '#7a7974';
};
 
export const getDefaultChartHeight = (compact = false) => {
  return compact ? 220 : 320;
};
 
export const normalizeChartArray = (data, fallbackLength = 0) => {
  if (!Array.isArray(data)) return Array(fallbackLength).fill(null);
  return data;
};
 
export const baseCartesianGridProps = {
  strokeDasharray: '3 3',
  stroke: '#dcd9d5',
  vertical: false,
};
 
export const baseTooltipStyle = {
  contentStyle: {
    backgroundColor: '#f9f8f5',
    border: '1px solid #d4d1ca',
    borderRadius: '0.5rem',
    fontSize: '0.875rem',
    color: '#28251d',
    boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
  },
  labelStyle: {
    color: '#28251d',
    fontWeight: 600,
    marginBottom: '0.25rem',
  },
  itemStyle: {
    color: '#7a7974',
  },
};
 
export const getBarChartDomain = (data = [], key, padding = 1.2) => {
  if (!data.length) return [0, 10];
  const max = Math.max(...data.map((item) => Number(item[key] || 0)));
  return [0, Math.ceil(max * padding)];
};
 
export const formatChartPercent = (value) => `${value}%`;
 
export const formatChartHours = (value) => `${value}h`;
 
export const truncateChartLabel = (label = '', maxLength = 12) =>
  label.length > maxLength ? `${label.slice(0, maxLength)}…` : label;