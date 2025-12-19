import { doc, updateDoc } from 'firebase/firestore';
import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { db } from '../utils/firebase';

const StatusSelector = ({ currentStatus }) => {
  const { currentUser } = useAuth();
  const [status, setStatus] = useState(currentStatus || 'available');
  const [updating, setUpdating] = useState(false);

  const statuses = [
    { value: 'available', label: 'Active', color: 'bg-green-500', hoverColor: 'hover:bg-green-600' },
    { value: 'busy', label: 'Busy', color: 'bg-yellow-500', hoverColor: 'hover:bg-yellow-600' },
    { value: 'on-leave', label: 'On Leave', color: 'bg-red-500', hoverColor: 'hover:bg-red-600' },
    { value: 'inactive', label: 'Inactive', color: 'bg-neutral-500', hoverColor: 'hover:bg-neutral-600' }
  ];

  const handleStatusChange = async (newStatus) => {
    setUpdating(true);
    try {
      await updateDoc(doc(db, 'users', currentUser.uid), {
        status: newStatus
      });
      setStatus(newStatus);
    } catch (error) {
      console.error('Error updating status:', error);
    }
    setUpdating(false);
  };

  return (
    <div className="flex flex-wrap gap-2">
      {statuses.map(s => (
        <button
          key={s.value}
          onClick={() => handleStatusChange(s.value)}
          disabled={updating}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-all shadow-soft ${
            status === s.value
              ? `${s.color} text-white`
              : 'bg-white text-neutral-700 border border-neutral-300 hover:bg-neutral-50'
          } disabled:opacity-50`}
        >
          {s.label}
        </button>
      ))}
    </div>
  );
};

export default StatusSelector;
