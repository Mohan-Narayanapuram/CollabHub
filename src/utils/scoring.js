export const calculateCollaborationScore = (currentUser, targetUser, searchRequirement = null) => {
  // Extract required skills from search
  const requiredSkills = searchRequirement 
    ? searchRequirement.toLowerCase().split(/[\s,]+/).filter(s => s.length > 2)
    : [];

  const currentSkills = currentUser.skills || [];
  const targetSkills = targetUser.skills || [];
  const targetBadges = targetUser.badges || [];

  // 1. BASE SKILL MATCH (25% - reduced from 40%)
  const commonSkills = currentSkills.filter(skill => 
    targetSkills.some(ts => ts.toLowerCase() === skill.toLowerCase())
  );
  const skillMatch = currentSkills.length > 0 
    ? (commonSkills.length / Math.max(currentSkills.length, targetSkills.length)) * 100 
    : 0;
  const skillScore = (skillMatch / 100) * 25;

  // 2. BADGE MATCH (30% - NEW, highest weight)
  let badgeScore = 0;
  if (requiredSkills.length > 0) {
    // Match badges to requirement
    const relevantBadges = targetBadges.filter(badge => 
      requiredSkills.some(req => badge.skill.toLowerCase().includes(req))
    );
    
    if (relevantBadges.length > 0) {
      const badgeWeight = relevantBadges.reduce((sum, badge) => {
        const levelWeight = badge.level === 'Advanced' ? 1.0 : 
                           badge.level === 'Intermediate' ? 0.7 : 0.4;
        return sum + levelWeight;
      }, 0);
      badgeScore = Math.min((badgeWeight / relevantBadges.length) * 30, 30);
    }
  } else {
    // No requirement, use overall badge quality
    if (targetBadges.length > 0) {
      const avgBadgeQuality = targetBadges.reduce((sum, badge) => {
        const levelWeight = badge.level === 'Advanced' ? 1.0 : 
                           badge.level === 'Intermediate' ? 0.7 : 0.4;
        return sum + levelWeight;
      }, 0) / targetBadges.length;
      badgeScore = avgBadgeQuality * 30;
    }
  }

  // 3. EXPERIENCE MATCH (20% - NEW)
  const targetTaskCount = targetUser.tasksCompletedCount || 0;
  let experienceScore = 0;
  if (requiredSkills.length > 0) {
    // Count tasks matching requirement
    const relevantBadges = targetBadges.filter(badge => 
      requiredSkills.some(req => badge.skill.toLowerCase().includes(req))
    );
    const relevantTaskCount = relevantBadges.reduce((sum, b) => sum + (b.taskCount || 0), 0);
    experienceScore = Math.min((relevantTaskCount / 5) * 20, 20);
  } else {
    // Overall experience
    experienceScore = Math.min((targetTaskCount / 10) * 20, 20);
  }

  // 4. AVAILABILITY OVERLAP (15% - reduced from 25%)
  const availabilityDiff = Math.abs((currentUser.availability || 3) - (targetUser.availability || 3));
  const availabilityScore = ((5 - availabilityDiff) / 5) * 15;

  // 5. RATING RELIABILITY (10% - reduced from 25%)
  const ratingScore = ((targetUser.rating || 3) / 5) * 10;

  const totalScore = Math.round(skillScore + badgeScore + experienceScore + availabilityScore + ratingScore);

  return {
    total: totalScore,
    breakdown: {
      skillMatch: Math.round(skillMatch),
      badgeContribution: Math.round((badgeScore / 30) * 100),
      experienceContribution: Math.round((experienceScore / 20) * 100),
      availabilityOverlap: Math.round(((5 - availabilityDiff) / 5) * 100),
      reliability: Math.round((targetUser.rating || 3) / 5 * 100),
      relevantBadges: targetBadges.filter(badge => 
        requiredSkills.length === 0 || 
        requiredSkills.some(req => badge.skill.toLowerCase().includes(req))
      ),
      relevantExperience: requiredSkills.length > 0 
        ? targetBadges.filter(badge => 
            requiredSkills.some(req => badge.skill.toLowerCase().includes(req))
          ).reduce((sum, b) => sum + (b.taskCount || 0), 0)
        : targetTaskCount
    }
  };
};

// NEW: Badge calculation logic
export const calculateBadges = (tasks, userSkills) => {
  const skillTaskCount = {};
  
  // Count completed tasks per skill
  tasks.forEach(task => {
    if (task.status === 'completed' && task.requiredSkills) {
      task.requiredSkills.forEach(skill => {
        const normalizedSkill = skill.toLowerCase();
        skillTaskCount[normalizedSkill] = (skillTaskCount[normalizedSkill] || 0) + 1;
      });
    }
  });

  // Generate badges
  const badges = [];
  Object.entries(skillTaskCount).forEach(([skill, count]) => {
    let level = null;
    if (count >= 5) level = 'Advanced';
    else if (count >= 3) level = 'Intermediate';
    else if (count >= 2) level = 'Beginner';

    if (level) {
      badges.push({
        skill: skill.charAt(0).toUpperCase() + skill.slice(1),
        level,
        taskCount: count,
        earnedAt: new Date()
      });
    }
  });

  return badges;
};
