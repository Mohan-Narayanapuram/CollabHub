import { arrayUnion, doc, updateDoc } from 'firebase/firestore';
import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { db } from '../utils/firebase';
import { useNotification } from './NotificationContainer';

const ReviewModal = ({ task, collaborator, onClose, onSubmit }) => {
  const { userProfile } = useAuth();
  const { addNotification } = useNotification();
  const [rating, setRating] = useState(5);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [feedback, setFeedback] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const review = {
        rating,
        feedback,
        createdAt: new Date()
      };

      await updateDoc(doc(db, 'tasks', task.id), {
        review,
        status: 'completed'
      });

      const collaboratorRef = doc(db, 'users', collaborator.uid);
      await updateDoc(collaboratorRef, {
        reviews: arrayUnion({
          taskId: task.id,
          rating,
          feedback,
          reviewerId: userProfile.uid,
          reviewerName: userProfile.name,
          createdAt: new Date()
        })
      });

      const newReviewCount = (collaborator.reviews?.length || 0) + 1;
      const currentTotal = (collaborator.rating || 0) * (collaborator.reviews?.length || 0);
      const newAverage = (currentTotal + rating) / newReviewCount;

      await updateDoc(collaboratorRef, {
        rating: newAverage
      });

      addNotification('Review submitted successfully!', 'success');
      onSubmit();
    } catch (error) {
      console.error('Error submitting review:', error);
      addNotification('Failed to submit review', 'error');
    }
    setSubmitting(false);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-soft-xl p-8 max-w-md w-full">
        <h2 className="text-2xl font-bold text-neutral-900 mb-2">Rate Your Experience</h2>
        <p className="text-neutral-600 mb-6">How was working with {collaborator.name}?</p>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-semibold text-neutral-700 mb-3">
              Your Rating
            </label>
            <div className="flex gap-2 justify-center">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  onMouseEnter={() => setHoveredRating(star)}
                  onMouseLeave={() => setHoveredRating(0)}
                  className="text-4xl transition-transform hover:scale-110"
                >
                  <span className={
                    star <= (hoveredRating || rating)
                      ? 'text-yellow-400'
                      : 'text-neutral-300'
                  }>
                    ★
                  </span>
                </button>
              ))}
            </div>
            <p className="text-center text-sm text-neutral-600 mt-2">
              {rating === 5 ? 'Excellent!' : rating === 4 ? 'Very Good' : rating === 3 ? 'Good' : rating === 2 ? 'Fair' : 'Needs Improvement'}
            </p>
          </div>

          <div>
            <label className="block text-sm font-semibold text-neutral-700 mb-2">
              Your Feedback
            </label>
            <textarea
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
              required
              rows={4}
              placeholder="Share your experience and thoughts..."
              className="w-full px-4 py-3 border-2 border-neutral-200 rounded-xl bg-white text-neutral-900 placeholder-neutral-400 focus:border-primary-400 focus:outline-none transition-colors"
            />
          </div>

          <div className="flex gap-3">
            <button
              type="submit"
              disabled={submitting}
              className="flex-1 px-6 py-3 bg-gradient-to-r from-primary-500 to-primary-600 text-white rounded-xl font-semibold hover:from-primary-600 hover:to-primary-700 disabled:opacity-50 transition-all shadow-soft"
            >
              {submitting ? 'Submitting...' : 'Submit Review'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-6 py-3 bg-neutral-100 text-neutral-700 rounded-xl font-semibold hover:bg-neutral-200 transition-colors"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ReviewModal;
