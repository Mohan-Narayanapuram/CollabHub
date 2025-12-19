import StatusBadge from './StatusBadge';

const UserCard = ({ user, score, onClick }) => {
  const getScoreColor = (score) => {
    if (score >= 70) return 'text-green-600';
    if (score >= 50) return 'text-yellow-600';
    return 'text-orange-600';
  };

  const getScoreBg = (score) => {
    if (score >= 70) return 'bg-green-50 border-green-200';
    if (score >= 50) return 'bg-yellow-50 border-yellow-200';
    return 'bg-orange-50 border-orange-200';
  };

  return (
    <div
      onClick={onClick}
      className="p-5 bg-white rounded-2xl shadow-soft hover:shadow-soft-lg cursor-pointer transition-all border border-neutral-100 hover:border-primary-300"
    >
      <div className="flex justify-between items-start mb-3">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <h3 className="text-lg font-semibold text-neutral-900">{user.name}</h3>
            {user.status && <StatusBadge status={user.status} />}
          </div>
          <p className="text-sm text-neutral-600">{user.campus}</p>
          <p className="text-xs text-neutral-500">{user.city}</p>
        </div>
        <div className={`text-center px-4 py-2 rounded-xl border-2 ${getScoreBg(score)}`}>
          <div className={`text-2xl font-bold ${getScoreColor(score)}`}>{score}</div>
          <div className="text-xs text-neutral-600">Match</div>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 mb-3">
        {user.skills?.slice(0, 3).map((skill, idx) => (
          <span key={idx} className="px-3 py-1 bg-primary-50 text-primary-700 text-xs font-medium rounded-full border border-primary-200">
            {skill}
          </span>
        ))}
        {user.skills?.length > 3 && (
          <span className="px-3 py-1 bg-neutral-100 text-neutral-600 text-xs font-medium rounded-full">
            +{user.skills.length - 3} more
          </span>
        )}
      </div>

      <div className="flex justify-between items-center text-sm">
        <div className="flex items-center gap-1 text-neutral-600">
          <span className="text-yellow-500">★</span>
          <span className="font-medium">{user.rating?.toFixed(1) || 'N/A'}</span>
        </div>
        <div className="text-neutral-600">
          <span className="font-medium">{user.tasksCompletedCount || 0}</span> tasks
        </div>
        <div className="text-neutral-600">
          <span className="font-medium">{user.availability || 3}/5</span> available
        </div>
      </div>
    </div>
  );
};

export default UserCard;
