const sizes = {
  sm: 'w-4 h-4 border-2',
  md: 'w-6 h-6 border-2',
  lg: 'w-10 h-10 border-4',
  xl: 'w-14 h-14 border-4',
};

const Spinner = ({ size = 'md', className = '', color = 'border-blue-600' }) => (
  <div
    className={`${sizes[size]} ${color} border-t-transparent rounded-full animate-spin ${className}`}
    role="status"
    aria-label="Chargement..."
  />
);

export default Spinner;
