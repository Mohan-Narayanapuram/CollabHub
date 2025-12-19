import { addDoc, arrayUnion, collection, doc, getDocs, orderBy, query, updateDoc } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import { useNotification } from '../components/NotificationContainer';
import { useAuth } from '../contexts/AuthContext';
import { db } from '../utils/firebase';

const Sessions = () => {
  const { currentUser, userProfile } = useAuth();
  const { addNotification } = useNotification();
  const [sessions, setSessions] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [skillFocus, setSkillFocus] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [maxParticipants, setMaxParticipants] = useState(50);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSessions();
  }, []);

  const fetchSessions = async () => {
    const q = query(collection(db, 'sessions'), orderBy('date', 'asc'));
    const snapshot = await getDocs(q);
    const sessionsList = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
    setSessions(sessionsList);
    setLoading(false);
  };

  const handleCreateSession = async (e) => {
    e.preventDefault();

    await addDoc(collection(db, 'sessions'), {
      title,
      description,
      skillFocus,
      hostId: currentUser.uid,
      hostName: userProfile.name,
      date: new Date(date),
      time,
      maxParticipants: parseInt(maxParticipants),
      registeredUsers: [currentUser.uid],
      status: 'upcoming',
      createdAt: new Date()
    });

    setTitle('');
    setDescription('');
    setSkillFocus('');
    setDate('');
    setTime('');
    setMaxParticipants(50);
    setShowForm(false);
    addNotification('Session created successfully!', 'success');
    fetchSessions();
  };

  const handleRegister = async (sessionId, currentRegistered) => {
    if (currentRegistered.includes(currentUser.uid)) {
      addNotification('You are already registered for this session', 'info');
      return;
    }

    await updateDoc(doc(db, 'sessions', sessionId), {
      registeredUsers: arrayUnion(currentUser.uid)
    });

    addNotification('Successfully registered for the session!', 'success');
    fetchSessions();
  };

  return (
    <Layout>
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-neutral-900 mb-2">Training Sessions</h1>
            <p className="text-neutral-600">Join bootcamps and skill workshops</p>
          </div>
          <button
            onClick={() => setShowForm(!showForm)}
            className="px-6 py-3 bg-gradient-to-r from-primary-500 to-primary-600 text-white rounded-xl font-semibold hover:from-primary-600 hover:to-primary-700 transition-all shadow-soft flex items-center gap-2"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            {showForm ? 'Cancel' : 'Host Session'}
          </button>
        </div>

        {showForm && (
          <form onSubmit={handleCreateSession} className="mb-8 p-6 bg-white rounded-2xl shadow-soft border border-neutral-200">
            <h2 className="text-xl font-semibold text-neutral-900 mb-4">Create New Session</h2>
            <div className="space-y-4">
              <input
                type="text"
                placeholder="Session Title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                className="w-full px-4 py-3 border-2 border-neutral-200 rounded-xl focus:border-primary-400 focus:outline-none transition-colors"
              />
              <textarea
                placeholder="Description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
                rows={3}
                className="w-full px-4 py-3 border-2 border-neutral-200 rounded-xl focus:border-primary-400 focus:outline-none transition-colors"
              />
              <input
                type="text"
                placeholder="Skill Focus (e.g., Python, React)"
                value={skillFocus}
                onChange={(e) => setSkillFocus(e.target.value)}
                required
                className="w-full px-4 py-3 border-2 border-neutral-200 rounded-xl focus:border-primary-400 focus:outline-none transition-colors"
              />
              <div className="grid md:grid-cols-3 gap-4">
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  required
                  className="w-full px-4 py-3 border-2 border-neutral-200 rounded-xl focus:border-primary-400 focus:outline-none transition-colors"
                />
                <input
                  type="time"
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  required
                  className="w-full px-4 py-3 border-2 border-neutral-200 rounded-xl focus:border-primary-400 focus:outline-none transition-colors"
                />
                <input
                  type="number"
                  placeholder="Max Participants"
                  value={maxParticipants}
                  onChange={(e) => setMaxParticipants(e.target.value)}
                  min="1"
                  className="w-full px-4 py-3 border-2 border-neutral-200 rounded-xl focus:border-primary-400 focus:outline-none transition-colors"
                />
              </div>
              <button
                type="submit"
                className="w-full px-6 py-3 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-xl font-semibold hover:from-green-600 hover:to-green-700 transition-all shadow-soft"
              >
                Create Session
              </button>
            </div>
          </form>
        )}

        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block w-12 h-12 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin"></div>
          </div>
        ) : sessions.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-2xl shadow-soft">
            <svg className="w-16 h-16 mx-auto text-neutral-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
            </svg>
            <p className="text-neutral-600">No sessions available yet</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-6">
            {sessions.map((session) => (
              <div key={session.id} className="p-6 bg-white rounded-2xl shadow-soft border border-neutral-200 hover:shadow-soft-lg transition-all">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex-1">
                    <h3 className="text-xl font-semibold text-neutral-900 mb-1">{session.title}</h3>
                    <p className="text-sm text-neutral-600">Hosted by {session.hostName}</p>
                  </div>
                  <span className="px-3 py-1 bg-primary-50 text-primary-700 text-xs font-semibold rounded-full border border-primary-200">
                    {session.skillFocus}
                  </span>
                </div>

                <p className="text-sm text-neutral-700 mb-4 line-clamp-2">{session.description}</p>

                <div className="flex items-center gap-4 text-sm text-neutral-600 mb-4">
                  <div className="flex items-center gap-1">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    {new Date(session.date.seconds * 1000).toLocaleDateString()}
                  </div>
                  <div className="flex items-center gap-1">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    {session.time}
                  </div>
                </div>

                <div className="flex items-center justify-between mb-4 p-3 bg-neutral-50 rounded-xl">
                  <span className="text-sm text-neutral-700 font-medium">
                    {session.registeredUsers?.length || 0} / {session.maxParticipants} registered
                  </span>
                  <div className="w-32 h-2 bg-neutral-200 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-gradient-to-r from-primary-400 to-primary-600 transition-all"
                      style={{ width: `${((session.registeredUsers?.length || 0) / session.maxParticipants) * 100}%` }}
                    ></div>
                  </div>
                </div>

                <button
                  onClick={() => handleRegister(session.id, session.registeredUsers || [])}
                  disabled={session.registeredUsers?.includes(currentUser.uid) || 
                           (session.registeredUsers?.length || 0) >= session.maxParticipants}
                  className={`w-full px-6 py-3 rounded-xl font-semibold transition-all shadow-soft ${
                    session.registeredUsers?.includes(currentUser.uid)
                      ? 'bg-green-50 text-green-700 border-2 border-green-300 cursor-default'
                      : (session.registeredUsers?.length || 0) >= session.maxParticipants
                      ? 'bg-neutral-100 text-neutral-500 cursor-not-allowed'
                      : 'bg-gradient-to-r from-primary-500 to-primary-600 text-white hover:from-primary-600 hover:to-primary-700'
                  }`}
                >
                  {session.registeredUsers?.includes(currentUser.uid) 
                    ? '✓ Registered' 
                    : (session.registeredUsers?.length || 0) >= session.maxParticipants 
                    ? 'Session Full' 
                    : 'Register Now'}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
};

export default Sessions;
