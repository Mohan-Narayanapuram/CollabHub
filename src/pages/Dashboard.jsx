import React, { useState, useEffect } from 'react';
import { collection, query, where, getDocs, doc, getDoc, or } from 'firebase/firestore';
import { db } from '../utils/firebase';
import { useAuth } from '../contexts/AuthContext';
import Layout from '../components/Layout';
import TaskCard from '../components/TaskCard';

const Dashboard = () => {
  const { currentUser, userProfile } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTasks = async () => {
      const q = query(
        collection(db, 'tasks'),
        or(
          where('creatorId', '==', currentUser.uid),
          where('collaboratorId', '==', currentUser.uid)
        )
      );
      const snapshot = await getDocs(q);
      const tasksList = await Promise.all(
        snapshot.docs.map(async (taskDoc) => {
          const taskData = taskDoc.data();
          const otherUserId = taskData.creatorId === currentUser.uid 
            ? taskData.collaboratorId 
            : taskData.creatorId;
          const userDoc = await getDoc(doc(db, 'users', otherUserId));
          return {
            id: taskDoc.id,
            ...taskData,
            collaboratorName: userDoc.exists() ? userDoc.data().name : 'Unknown'
          };
        })
      );
      setTasks(tasksList);
      setLoading(false);
    };

    fetchTasks();
  }, [currentUser]);

  return (
    <Layout>
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-2">Welcome, {userProfile?.name}</h1>
          <p className="text-gray-600 dark:text-gray-400">{userProfile?.campus} • {userProfile?.city}</p>
          <div className="flex gap-4 mt-2 text-sm">
            <span className="text-gray-700 dark:text-gray-300">Rating: {userProfile?.rating?.toFixed(1)}/5</span>
            <span className="text-gray-700 dark:text-gray-300">Completed Projects: {userProfile?.completedProjects || 0}</span>
          </div>
        </div>

        <h2 className="text-2xl font-semibold mb-4 text-gray-900 dark:text-gray-100">Your Collaborations</h2>
        {loading ? (
          <p className="text-gray-600 dark:text-gray-400">Loading...</p>
        ) : tasks.length === 0 ? (
          <p className="text-gray-600 dark:text-gray-400">No collaborations yet. Visit Discover to find collaborators.</p>
        ) : (
          <div className="grid gap-4">
            {tasks.map((task) => (
              <TaskCard key={task.id} task={task} collaboratorName={task.collaboratorName} />
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
};

export default Dashboard;
