const statusConfig = {
  Pending: {
    bg: 'bg-amber-100',
    text: 'text-amber-800',
    label: 'Pending',
  },
  Confirmed: {
    bg: 'bg-blue-100',
    text: 'text-blue-800',
    label: 'Confirmed',
  },
  Completed: {
    bg: 'bg-green-100',
    text: 'text-green-800',
    label: 'Completed',
  },
  Cancelled: {
    bg: 'bg-gray-100',
    text: 'text-gray-700',
    label: 'Cancelled',
  },
};

const AppointmentStatusBadge = ({ status }) => {
  const config = statusConfig[status] || statusConfig.Pending;
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config.bg} ${config.text}`}
    >
      {config.label}
    </span>
  );
};

export default AppointmentStatusBadge;
