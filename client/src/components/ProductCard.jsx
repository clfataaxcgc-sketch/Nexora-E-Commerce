import { Link } from 'react-router-dom';
import { ShoppingCart } from 'lucide-react';
import formatCurrency from '../utils/formatCurrency';
import useCart from '../hooks/useCart';
import useAuth from '../hooks/useAuth';

export default function ProductCard({ product }) {
  const { name, slug, brand, price, discount, images, stock, ratingsAverage, sku } = product;
  const finalPrice = discount > 0 ? price * (1 - discount / 100) : price;
  const image = images?.[0]?.url;
  const { addItem } = useCart();
  const { isAuthenticated } = useAuth();

  const handleAddToCart = (e) => {
    e.preventDefault();
    e.stopPropagation();
    addItem(product._id, 1);
  };

  return (
    <Link
      to={`/products/${slug}`}
      className="group flex flex-col overflow-hidden rounded-lg border border-line bg-white transition-shadow hover:shadow-md"
    >
      <div className="relative aspect-square w-full overflow-hidden bg-surface">
        {image ? (
          <img
            src={image}
            alt={name}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-ink/30">
            <span className="specline">No image</span>
          </div>
        )}
        {discount > 0 && (
          <span className="absolute left-2 top-2 rounded bg-signal-coral px-2 py-0.5 text-xs font-semibold text-white">
            -{discount}%
          </span>
        )}
        {stock === 0 && (
          <span className="absolute inset-x-0 bottom-0 bg-ink/80 py-1 text-center text-xs font-medium text-white">
            Out of stock
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-1 p-4">
        <span className="specline">{brand}</span>
        <h3 className="line-clamp-2 font-display text-sm font-semibold text-ink">{name}</h3>

        {ratingsAverage > 0 && (
          <span className="text-xs text-ink/60">★ {ratingsAverage.toFixed(1)}</span>
        )}

        <div className="mt-auto flex items-end justify-between pt-2">
          <div className="flex items-baseline gap-2 font-mono">
            <span className="text-base font-medium text-ink">{formatCurrency(finalPrice)}</span>
            {discount > 0 && (
              <span className="text-xs text-ink/40 line-through">{formatCurrency(price)}</span>
            )}
          </div>
          <span className="specline">{sku}</span>
        </div>

        {isAuthenticated && stock > 0 && (
          <button
            onClick={handleAddToCart}
            className="btn btn-sm mt-3 gap-1.5 bg-brand text-white hover:bg-brand-dark"
          >
            <ShoppingCart className="h-4 w-4" /> Add to cart
          </button>
        )}
      </div>
    </Link>
  );
}
