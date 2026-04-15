const colors = {
  blue:   'bg-blue-100 text-blue-800',
  green:  'bg-emerald-100 text-emerald-800',
  purple: 'bg-purple-100 text-purple-800',
  red:    'bg-red-100 text-red-800',
  yellow: 'bg-amber-100 text-amber-800',
  gray:   'bg-gray-100 text-gray-700',
  cyan:   'bg-cyan-100 text-cyan-800',
};

const Badge = ({ children, color = 'blue', className = '' }) => (
  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${colors[color] || colors.gray} ${className}`}>
    {children}
  </span>
);

export default Badge;
