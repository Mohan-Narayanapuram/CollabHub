import {
  addDoc,
  collection,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  where,
} from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { db } from '../utils/firebase';

const TaskChat = ({ taskId }) => {
  const { currentUser, userProfile } = useAuth();
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!taskId) return;

    const q = query(
      collection(db, 'messages'),
      where('taskId', '==', taskId),
      orderBy('createdAt', 'asc')
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const msgs = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setMessages(msgs);
        setError('');
      },
      (err) => {
        console.error('Chat listener error:', err);
        setError('Unable to load chat. Please check Firestore index and rules.');
      }
    );

    return unsubscribe;
  }, [taskId]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!newMessage.trim()) return;
    if (!currentUser || !userProfile) return;

    try {
      setSending(true);
      await addDoc(collection(db, 'messages'), {
        taskId,
        senderId: currentUser.uid,
        senderName: userProfile.name || 'Unknown',
        text: newMessage.trim(),
        createdAt: serverTimestamp(), // Firestore Timestamp
      });
      setNewMessage('');
      setError('');
    } catch (err) {
      console.error('Send message error:', err);
      setError('Failed to send message. Check Firestore rules and console errors.');
    } finally {
      setSending(false);
    }
  };

  const formatTime = (ts) => {
    if (!ts) return '';
    // ts is a Firestore Timestamp -> convert to JS Date, then to local time string. [web:112][web:121]
    const date = ts.toDate();
    return date.toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4">
      <h3 className="text-lg font-semibold mb-4 text-gray-900 dark:text-gray-100">Chat</h3>

      {error && (
        <div className="mb-3 text-sm text-red-700 bg-red-100 dark:bg-red-900 dark:text-red-200 rounded px-3 py-2">
          {error}
        </div>
      )}

      <div className="h-64 overflow-y-auto mb-4 space-y-2">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`p-2 rounded ${
              msg.senderId === currentUser?.uid
                ? 'bg-blue-100 dark:bg-blue-900 ml-8'
                : 'bg-gray-100 dark:bg-gray-700 mr-8'
            }`}
          >
            <div className="flex justify-between items-center mb-1">
              <div className="text-xs text-gray-600 dark:text-gray-400">
                {msg.senderName}
              </div>
              <div className="text-[10px] text-gray-500 dark:text-gray-400">
                {formatTime(msg.createdAt)}
              </div>
            </div>
            <div className="text-gray-900 dark:text-gray-100">{msg.text}</div>
          </div>
        ))}
        {messages.length === 0 && !error && (
          <p className="text-sm text-gray-500 dark:text-gray-400">No messages yet.</p>
        )}
      </div>

      <form onSubmit={handleSend} className="flex gap-2">
        <input
          type="text"
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          placeholder="Type a message..."
          className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
        />
        <button
          type="submit"
          disabled={sending}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
        >
          {sending ? 'Sending...' : 'Send'}
        </button>
      </form>
    </div>
  );
};

export default TaskChat;