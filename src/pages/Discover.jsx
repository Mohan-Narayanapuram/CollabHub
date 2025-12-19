import { addDoc, collection, getDocs } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import UserCard from '../components/UserCard';
import UserDetailModal from '../components/UserDetailModal';
import { useAuth } from '../contexts/AuthContext';
import { db } from '../utils/firebase';
import { calculateCollaborationScore } from '../utils/scoring';

const Discover = () => {
  const { currentUser, userProfile } = useAuth();
  const [users, setUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [selectedScore, setSelectedScore] = useState(null);
  const [searchSkill, setSearchSkill] = useState('');
  const [filterCampus, setFilterCampus] = useState('');
  const [taskTitle, setTaskTitle] = useState('');
  const [taskDescription, setTaskDescription] = useState('');
  const [requiredSkills, setRequiredSkills] = useState('');
  const [showTaskForm, setShowTaskForm] = useState(false);

  useEffect(() => {
    fetchUsers();
  }, [currentUser, userProfile, searchSkill]);

  const fetchUsers = async () => {
    const snapshot = await getDocs(collection(db, 'users'));
    const usersList = snapshot.docs
      .map(doc => ({ id: doc.id, ...doc.data() }))
      .filter(user => user.uid !== currentUser.uid);

    const usersWithScores = usersList.map(user => {
      const score = calculateCollaborationScore(userProfile, user, searchSkill);
      return { ...user, score: score.total, scoreBreakdown: score.breakdown };
    });

    usersWithScores.sort((a, b) => b.score - a.score);
    setUsers(usersWithScores);
    setFilteredUsers(usersWithScores);
  };

  useEffect(() => {
    let filtered = [...users];

    if (filterCampus) {
      filtered = filtered.filter(user =>
        user.campus?.toLowerCase().includes(filterCampus.toLowerCase())
      );
    }

    setFilteredUsers(filtered);
  }, [filterCampus, users]);

  const handleUserClick = (user) => {
    setSelectedUser(user);
    setSelectedScore({
      total: user.score,
      breakdown: user.scoreBreakdown
    });
  };

  const handleStartCollaboration = () => {
    setShowTaskForm(true);
  };

  const handleCreateTask = async () => {
    if (!taskTitle || !taskDescription) return;

    await addDoc(collection(db, 'tasks'), {
      title: taskTitle,
      description: taskDescription,
      requiredSkills: requiredSkills.split(',').map(s => s.trim()).filter(s => s),
      creatorId: currentUser.uid,
      collaboratorId: selectedUser.uid,
      status: 'open',
      createdAt: new Date(),
      updatedAt: new Date()
    });

    setSelectedUser(null);
    setShowTaskForm(false);
    setTaskTitle('');
    setTaskDescription('');
    setRequiredSkills('');
    alert('Collaboration started!');
  };

  return (
    <Layout>
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold mb-6 text-gray-900 dark:text-gray-100">Discover Collaborators</h1>

        <div className="mb-6 flex gap-4">
          <input
            type="text"
            placeholder="Search by skill or requirement..."
            value={searchSkill}
            onChange={(e) => setSearchSkill(e.target.value)}
            className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
          />
          <input
            type="text"
            placeholder="Filter by campus..."
            value={filterCampus}
            onChange={(e) => setFilterCampus(e.target.value)}
            className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
          />
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          {filteredUsers.map((user) => (
            <UserCard
              key={user.id}
              user={user}
              score={user.score}
              onClick={() => handleUserClick(user)}
            />
          ))}
        </div>

        {selectedUser && !showTaskForm && (
          <UserDetailModal
            user={selectedUser}
            score={selectedScore}
            onClose={() => setSelectedUser(null)}
            onStartCollaboration={handleStartCollaboration}
          />
        )}

        {showTaskForm && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white dark:bg-gray-800 rounded-lg p-6 max-w-md w-full">
              <h2 className="text-2xl font-bold mb-4 text-gray-900 dark:text-gray-100">Create Task</h2>
              <input
                type="text"
                placeholder="Task Title"
                value={taskTitle}
                onChange={(e) => setTaskTitle(e.target.value)}
                className="w-full px-4 py-2 mb-4 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              />
              <textarea
                placeholder="Task Description"
                value={taskDescription}
                onChange={(e) => setTaskDescription(e.target.value)}
                rows={4}
                className="w-full px-4 py-2 mb-4 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              />
              <input
                type="text"
                placeholder="Required Skills (comma-separated)"
                value={requiredSkills}
                onChange={(e) => setRequiredSkills(e.target.value)}
                className="w-full px-4 py-2 mb-4 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              />
              <div className="flex gap-2">
                <button
                  onClick={handleCreateTask}
                  className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                >
                  Create
                </button>
                <button
                  onClick={() => setShowTaskForm(false)}
                  className="flex-1 px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default Discover;
