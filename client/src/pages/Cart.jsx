import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Minus, Plus, Trash2, X } from 'lucide-react';
import useCart from '../hooks/useCart';
import formatCurrency from '../utils/formatCurrency';
import EmptyState from '../components/EmptyState';
import Loader from '../components/Loader';

export default function Cart() {
  const { cart, isLoading, updateItem, removeItem, applyCoupon, removeCoupon } = useCart();
  const [couponInput, setCouponInput] = useState('');
  const navigate = useNavigate();

  if (isLoading) return <Loader fullScreen />;

  if (cart.items.length === 0) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <EmptyState
          title="Your cart is empty"
          description="Browse the catalog and add something you like."
          action={
            <Link to="/products" className="btn bg-brand text-white hover:bg-brand-dark">
              Shop products
            </Link>
          }
        />
      </div>
    );
  }

  const handleApplyCoupon = (e) => {
    e.preventDefault();
    if (couponInput.trim()) applyCoupon(couponInput.trim());
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <h1 className="font-display text-2xl font-semibold text-ink">Your cart</h1>

      <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-3">
        {/* Items */}
        <div className="lg:col-span-2">
          <div className="divide-y divide-line rounded-lg border border-line bg-white">
            {cart.items.map((item) => {
              const product = item.product;
              const price = product.price * (1 - (product.discount || 0) / 100);
              return (
                <div key={product._id} className="flex gap-4 p-4">
                  <div className="h-20 w-20 shrink-0 overflow-hidden rounded bg-surface">
                    {product.images?.[0]?.url ? (
                      <img src={product.images[0].url} alt={product.name} className="h-full w-full object-cover" />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center">
                        <span className="specline">No image</span>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-1 flex-col justify-between">
                    <div className="flex justify-between gap-2">
                      <div>
                        <Link to={`/products/${product.slug}`} className="font-display text-sm font-semibold text-ink hover:underline">
                          {product.name}
                        </Link>
                        <p className="specline mt-0.5">{formatCurrency(price)} each</p>
                      </div>
                      <button
                        onClick={() => removeItem(product._id)}
                        className="h-fit text-ink/40 hover:text-signal-coral"
                        aria-label="Remove item"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        className="btn btn-square btn-xs"
                        onClick={() => updateItem(product._id, { quantity: Math.max(1, item.quantity - 1) })}
                        aria-label="Decrease quantity"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="w-6 text-center text-sm font-mono">{item.quantity}</span>
                      <button
                        className="btn btn-square btn-xs"
                        onClick={() => updateItem(product._id, { quantity: item.quantity + 1 })}
                        aria-label="Increase quantity"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Summary */}
        <div>
          <div className="rounded-lg border border-line bg-white p-5">
            <h2 className="font-display text-sm font-semibold text-ink">Order summary</h2>

            {!cart.couponCode ? (
              <form onSubmit={handleApplyCoupon} className="mt-4 flex gap-2">
                <input
                  type="text"
                  placeholder="Coupon code"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  className="input input-bordered input-sm w-full"
                />
                <button type="submit" className="btn btn-sm">
                  Apply
                </button>
              </form>
            ) : (
              <div className="mt-4 flex items-center justify-between rounded bg-signal-teal/10 px-3 py-2 text-sm text-signal-teal">
                <span className="specline text-signal-teal">{cart.couponCode} applied</span>
                <button onClick={removeCoupon} aria-label="Remove coupon">
                  <X className="h-4 w-4" />
                </button>
              </div>
            )}

            {cart.couponError && (
              <p className="mt-2 text-xs text-signal-coral">{cart.couponError}</p>
            )}

            <dl className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-ink/60">Subtotal</dt>
                <dd className="font-mono">{formatCurrency(cart.summary.subtotal)}</dd>
              </div>
              {cart.summary.couponDiscount > 0 && (
                <div className="flex justify-between text-signal-teal">
                  <dt>Discount</dt>
                  <dd className="font-mono">-{formatCurrency(cart.summary.couponDiscount)}</dd>
                </div>
              )}
              <div className="flex justify-between">
                <dt className="text-ink/60">Shipping</dt>
                <dd className="font-mono">
                  {cart.summary.shipping === 0 ? 'Free' : formatCurrency(cart.summary.shipping)}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-ink/60">Tax</dt>
                <dd className="font-mono">{formatCurrency(cart.summary.tax)}</dd>
              </div>
              <div className="flex justify-between border-t border-line pt-2 text-base font-semibold">
                <dt>Total</dt>
                <dd className="font-mono">{formatCurrency(cart.summary.total)}</dd>
              </div>
            </dl>

            <button
              onClick={() => navigate('/checkout')}
              className="btn mt-5 w-full bg-brand text-white hover:bg-brand-dark"
            >
              Checkout
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
