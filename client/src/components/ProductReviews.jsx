import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Star } from 'lucide-react';
import { getProductReviewsRequest, createReviewRequest } from '../api/reviewApi';
import useAuth from '../hooks/useAuth';
import EmptyState from '../components/EmptyState';

export default function ProductReviews({ productId }) {
  const { isAuthenticated } = useAuth();
  const [reviews, setReviews] = useState([]);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const loadReviews = () => {
    getProductReviewsRequest(productId).then(({ data }) => setReviews(data.data.reviews));
  };

  useEffect(() => {
    loadReviews();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [productId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!comment.trim()) return;
    setIsSubmitting(true);
    try {
      await createReviewRequest(productId, { rating, comment });
      setComment('');
      setRating(5);
      loadReviews();
      toast.success('Review submitted');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not submit review');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="mt-12 border-t border-line pt-8">
      <h2 className="font-display text-xl font-semibold text-ink">
        Reviews {reviews.length > 0 && `(${reviews.length})`}
      </h2>

      {isAuthenticated && (
        <form onSubmit={handleSubmit} className="mt-4 rounded-lg border border-line bg-white p-4">
          <div className="flex items-center gap-1" role="radiogroup" aria-label="Rating">
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setRating(n)}
                aria-label={`${n} star${n > 1 ? 's' : ''}`}
                aria-pressed={rating === n}
              >
                <Star
                  className={`h-5 w-5 ${n <= rating ? 'fill-brand text-brand' : 'text-line'}`}
                />
              </button>
            ))}
          </div>
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Share your thoughts on this product…"
            className="textarea textarea-bordered mt-3 w-full"
            rows={3}
            maxLength={1000}
          />
          <button type="submit" disabled={isSubmitting} className="btn btn-sm mt-2 bg-brand text-white hover:bg-brand-dark">
            {isSubmitting ? 'Submitting…' : 'Submit review'}
          </button>
          <p className="mt-2 text-xs text-ink/40">
            Only customers with a delivered order for this product can review it.
          </p>
        </form>
      )}

      <div className="mt-6 space-y-4">
        {reviews.length === 0 && (
          <EmptyState title="No reviews yet" description="Be the first to share your experience." />
        )}
        {reviews.map((review) => (
          <div key={review._id} className="border-b border-line pb-4">
            <div className="flex items-center gap-2">
              <div className="flex">
                {[1, 2, 3, 4, 5].map((n) => (
                  <Star
                    key={n}
                    className={`h-3.5 w-3.5 ${n <= review.rating ? 'fill-brand text-brand' : 'text-line'}`}
                  />
                ))}
              </div>
              <span className="text-sm font-medium text-ink">{review.user?.name || 'Anonymous'}</span>
            </div>
            <p className="mt-1 text-sm text-ink/70">{review.comment}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
