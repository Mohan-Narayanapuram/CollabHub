
const BadgeDisplay = ({ badges, size = 'default' }) => {
  if (!badges || badges.length === 0) {
    return <p className="text-neutral-500 text-sm">No badges earned yet</p>;
  }

  const getBadgeStyle = (level) => {
    switch (level) {
      case 'Advanced':
        return {
          bg: 'bg-gradient-to-br from-yellow-100 to-yellow-200',
          border: 'border-yellow-400',
          text: 'text-yellow-800',
          icon: '🏆'
        };
      case 'Intermediate':
        return {
          bg: 'bg-gradient-to-br from-gray-100 to-gray-200',
          border: 'border-gray-400',
          text: 'text-gray-700',
          icon: '🥈'
        };
      case 'Beginner':
        return {
          bg: 'bg-gradient-to-br from-orange-100 to-orange-200',
          border: 'border-orange-400',
          text: 'text-orange-800',
          icon: '🥉'
        };
      default:
        return {
          bg: 'bg-neutral-100',
          border: 'border-neutral-300',
          text: 'text-neutral-700',
          icon: '⭐'
        };
    }
  };

  const sizeClasses = size === 'small' 
    ? 'px-2 py-1 text-xs' 
    : 'px-4 py-2 text-sm';

  return (
    <div className="flex flex-wrap gap-3">
      {badges.map((badge, idx) => {
        const style = getBadgeStyle(badge.level);
        return (
          <div
            key={idx}
            className={`${style.bg} ${sizeClasses} rounded-xl border-2 ${style.border} shadow-soft flex items-center gap-2 transition-transform hover:scale-105`}
          >
            <span className="text-lg">{style.icon}</span>
            <div>
              <div className={`font-semibold ${style.text}`}>{badge.skill}</div>
              <div className="text-xs text-neutral-600">{badge.taskCount} tasks</div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default BadgeDisplay;
