import { useEffect, useState } from 'react';
import { getWishlistRequest, removeFromWishlistRequest } from '../api/wishlistApi';
import ProductCard from '../components/ProductCard';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';
import { Link } from 'react-router-dom';

export default function Wishlist() {
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    getWishlistRequest()
      .then(({ data }) => setProducts(data.data.wishlist.products))
      .finally(() => setIsLoading(false));
  }, []);

  if (isLoading) return <Loader fullScreen />;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <h1 className="font-display text-2xl font-semibold text-ink">Your wishlist</h1>

      {products.length === 0 ? (
        <div className="mt-6">
          <EmptyState
            title="Your wishlist is empty"
            description="Tap the heart on any product to save it here."
            action={
              <Link to="/products" className="btn btn-sm">
                Browse products
              </Link>
            }
          />
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
