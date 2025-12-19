import React, { useState } from 'react';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '../utils/firebase';
import { useAuth } from '../contexts/AuthContext';

const ProfileEditor = ({ profile, onSave }) => {
  const { currentUser } = useAuth();
  const [name, setName] = useState(profile.name || '');
  const [campus, setCampus] = useState(profile.campus || '');
  const [city, setCity] = useState(profile.city || '');
  const [skills, setSkills] = useState(profile.skills?.join(', ') || '');
  const [availability, setAvailability] = useState(profile.availability || 3);
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      const userRef = doc(db, 'users', currentUser.uid);
      const updatedData = {
        name,
        campus,
        city,
        skills: skills.split(',').map(s => s.trim()).filter(s => s),
        availability: parseInt(availability)
      };
      await updateDoc(userRef, updatedData);
      onSave();
    } catch (error) {
      console.error('Error updating profile:', error);
    }
    setSaving(false);
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
      <h2 className="text-2xl font-bold mb-4 text-gray-900 dark:text-gray-100">Edit Profile</h2>
      <div className="space-y-4">
        <input
          type="text"
          placeholder="Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
        />
        <input
          type="text"
          placeholder="Campus"
          value={campus}
          onChange={(e) => setCampus(e.target.value)}
          className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
        />
        <input
          type="text"
          placeholder="City"
          value={city}
          onChange={(e) => setCity(e.target.value)}
          className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
        />
        <input
          type="text"
          placeholder="Skills (comma-separated)"
          value={skills}
          onChange={(e) => setSkills(e.target.value)}
          className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
        />
        <div>
          <label className="block text-sm text-gray-700 dark:text-gray-300 mb-2">
            Availability: {availability}/5
          </label>
          <input
            type="range"
            min="1"
            max="5"
            value={availability}
            onChange={(e) => setAvailability(e.target.value)}
            className="w-full"
          />
        </div>
        <button
          onClick={handleSave}
          disabled={saving}
          className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
        >
          {saving ? 'Saving...' : 'Save Changes'}
        </button>
      </div>
    </div>
  );
};

export default ProfileEditor;
