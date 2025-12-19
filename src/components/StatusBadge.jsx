
const StatusBadge = ({ status }) => {
  const statusConfig = {
    'available': { 
      label: 'Active', 
      color: 'bg-green-500',
      dotColor: 'bg-green-400',
      textColor: 'text-green-800',
      bgColor: 'bg-green-50'
    },
    'busy': { 
      label: 'Busy', 
      color: 'bg-yellow-500',
      dotColor: 'bg-yellow-400',
      textColor: 'text-yellow-800',
      bgColor: 'bg-yellow-50'
    },
    'on-leave': { 
      label: 'On Leave', 
      color: 'bg-red-500',
      dotColor: 'bg-red-400',
      textColor: 'text-red-800',
      bgColor: 'bg-red-50'
    },
    'inactive': { 
      label: 'Inactive', 
      color: 'bg-neutral-500',
      dotColor: 'bg-neutral-400',
      textColor: 'text-neutral-800',
      bgColor: 'bg-neutral-50'
    }
  };

  const config = statusConfig[status] || statusConfig['available'];

  return (
    <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${config.textColor} ${config.bgColor} border border-${config.color.replace('bg-', 'border-')}`}>
      <span className={`w-2 h-2 ${config.dotColor} rounded-full mr-2 animate-pulse`}></span>
      {config.label}
    </span>
  );
};

export default StatusBadge;
