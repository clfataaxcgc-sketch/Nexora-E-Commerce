import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ChevronLeft, Heart, PackageCheck, PackageX } from 'lucide-react';
import { getProductRequest } from '../api/productApi';
import { getWishlistRequest, addToWishlistRequest, removeFromWishlistRequest } from '../api/wishlistApi';
import formatCurrency from '../utils/formatCurrency';
import useCart from '../hooks/useCart';
import useAuth from '../hooks/useAuth';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';
import ProductReviews from '../components/ProductReviews';

export default function ProductDetails() {
  const { idOrSlug } = useParams();
  const [activeImage, setActiveImage] = useState(0);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const { addItem } = useCart();
  const { isAuthenticated } = useAuth();

  const { data, isLoading, isError } = useQuery({
    queryKey: ['product', idOrSlug],
    queryFn: () => getProductRequest(idOrSlug),
  });

  const productId = data?.data?.data?.product?._id;

  useEffect(() => {
    if (!isAuthenticated || !productId) return;
    getWishlistRequest().then(({ data }) => {
      setIsWishlisted(data.data.wishlist.products.some((p) => p._id === productId));
    });
  }, [isAuthenticated, productId]);

  const toggleWishlist = async () => {
    if (!productId) return;
    if (isWishlisted) {
      await removeFromWishlistRequest(productId);
    } else {
      await addToWishlistRequest(productId);
    }
    setIsWishlisted((v) => !v);
  };

  if (isLoading) return <Loader fullScreen />;

  if (isError || !data?.data?.data?.product) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <EmptyState
          title="Product not found"
          description="This item may have been removed or is no longer available."
          action={
            <Link to="/products" className="btn btn-sm">
              Back to shop
            </Link>
          }
        />
      </div>
    );
  }

  const product = data.data.data.product;
  const finalPrice = product.discount > 0 ? product.price * (1 - product.discount / 100) : product.price;
  const image = product.images?.[activeImage]?.url;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <Link to="/products" className="mb-6 inline-flex items-center gap-1 text-sm text-ink/60 hover:text-ink">
        <ChevronLeft className="h-4 w-4" /> Back to shop
      </Link>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-2">
        {/* Gallery */}
        <div>
          <div className="aspect-square w-full overflow-hidden rounded-lg border border-line bg-surface">
            {image ? (
              <img src={image} alt={product.name} className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-ink/30">
                <span className="specline">No image available</span>
              </div>
            )}
          </div>
          {product.images?.length > 1 && (
            <div className="mt-3 flex gap-2">
              {product.images.map((img, i) => (
                <button
                  key={img.url}
                  onClick={() => setActiveImage(i)}
                  className={`h-16 w-16 overflow-hidden rounded border ${
                    i === activeImage ? 'border-brand' : 'border-line'
                  }`}
                  aria-label={`View image ${i + 1}`}
                >
                  <img src={img.url} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info */}
        <div>
          <span className="specline">{product.brand} · {product.category}</span>
          <h1 className="mt-1 font-display text-2xl font-semibold text-ink sm:text-3xl">
            {product.name}
          </h1>

          {product.ratingsAverage > 0 && (
            <p className="mt-2 text-sm text-ink/60">
              ★ {product.ratingsAverage.toFixed(1)} ({product.ratingsCount} reviews)
            </p>
          )}

          <div className="mt-4 flex items-baseline gap-3 font-mono">
            <span className="text-3xl font-semibold text-ink">{formatCurrency(finalPrice)}</span>
            {product.discount > 0 && (
              <>
                <span className="text-lg text-ink/40 line-through">{formatCurrency(product.price)}</span>
                <span className="rounded bg-signal-coral/10 px-2 py-0.5 text-sm font-medium text-signal-coral">
                  -{product.discount}%
                </span>
              </>
            )}
          </div>

          <div className="mt-3 flex items-center gap-2 text-sm">
            {product.stock > 0 ? (
              <>
                <PackageCheck className="h-4 w-4 text-signal-teal" />
                <span className="text-signal-teal">In stock ({product.stock} available)</span>
              </>
            ) : (
              <>
                <PackageX className="h-4 w-4 text-signal-coral" />
                <span className="text-signal-coral">Out of stock</span>
              </>
            )}
          </div>

          <button
            className="btn mt-6 gap-2 bg-brand text-white hover:bg-brand-dark sm:w-auto sm:px-10"
            disabled={product.stock === 0}
            onClick={() => addItem(product._id, 1)}
          >
            Add to cart
          </button>
          {isAuthenticated && (
            <button
              onClick={toggleWishlist}
              className={`btn btn-outline ml-3 mt-6 gap-2 ${isWishlisted ? 'border-signal-coral text-signal-coral' : ''}`}
              aria-pressed={isWishlisted}
            >
              <Heart className="h-4 w-4" fill={isWishlisted ? 'currentColor' : 'none'} />
              {isWishlisted ? 'Saved' : 'Save'}
            </button>
          )}

          <p className="mt-6 whitespace-pre-line text-sm leading-relaxed text-ink/70">
            {product.description}
          </p>

          {product.specifications?.length > 0 && (
            <div className="mt-8">
              <h2 className="font-display text-sm font-semibold text-ink">Specifications</h2>
              <dl className="mt-3 divide-y divide-line rounded-lg border border-line font-mono text-sm">
                {product.specifications.map((spec) => (
                  <div key={spec.key} className="flex justify-between px-4 py-2">
                    <dt className="text-ink/50">{spec.key}</dt>
                    <dd className="text-ink">{spec.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}

          <div className="mt-6 flex flex-wrap gap-4 text-xs text-ink/50">
            <span className="specline">SKU: {product.sku}</span>
            <span className="specline">Warranty: {product.warranty}</span>
            {product.shippingInfo?.freeShipping && (
              <span className="specline text-signal-teal">Free shipping</span>
            )}
          </div>
        </div>
      </div>

      <ProductReviews productId={product._id} />
    </div>
  );
}
