import React from 'react';
import { useNavigate } from 'react-router-dom';

const TaskCard = ({ task, collaboratorName }) => {
  const navigate = useNavigate();

  const statusColors = {
    'open': 'bg-yellow-100 dark:bg-yellow-900 text-yellow-800 dark:text-yellow-200',
    'in-progress': 'bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200',
    'completed': 'bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200'
  };

  return (
    <div
      onClick={() => navigate(`/task/${task.id}`)}
      className="p-4 bg-white dark:bg-gray-800 rounded-lg shadow hover:shadow-lg cursor-pointer transition-all"
    >
      <div className="flex justify-between items-start mb-2">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">{task.title}</h3>
        <span className={`px-2 py-1 rounded text-xs ${statusColors[task.status]}`}>
          {task.status}
        </span>
      </div>
      <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">{task.description}</p>
      <p className="text-sm text-gray-500 dark:text-gray-500">With: {collaboratorName}</p>
    </div>
  );
};

export default TaskCard;
