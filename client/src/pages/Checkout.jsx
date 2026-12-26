import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { loadStripe } from '@stripe/stripe-js';
import { Elements } from '@stripe/react-stripe-js';
import useCart from '../hooks/useCart';
import { createOrderRequest } from '../api/orderApi';
import { createPaymentIntentRequest } from '../api/paymentApi';
import formatCurrency from '../utils/formatCurrency';
import EmptyState from '../components/EmptyState';
import StripePaymentForm from '../components/StripePaymentForm';

const stripeKey = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY;
// loadStripe with a placeholder key resolves to null rather than throwing,
// so Elements just won't render a working form until a real key is set.
const stripePromise = stripeKey ? loadStripe(stripeKey) : null;

export default function Checkout() {
  const { cart, refreshCart } = useCart();
  const navigate = useNavigate();
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [shippingAddress, setShippingAddress] = useState(null);
  const [clientSecret, setClientSecret] = useState(null);
  const [isStartingPayment, setIsStartingPayment] = useState(false);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm();

  if (cart.items.length === 0) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <EmptyState
          title="Your cart is empty"
          description="Add something to your cart before checking out."
          action={
            <Link to="/products" className="btn btn-sm">
              Shop products
            </Link>
          }
        />
      </div>
    );
  }

  const placeOrder = async (address, method, paymentIntentId) => {
    try {
      const { data } = await createOrderRequest({
        shippingAddress: address,
        paymentMethod: method,
        ...(paymentIntentId && { paymentIntentId }),
      });
      await refreshCart();
      toast.success('Order placed');
      navigate(`/orders/${data.data.order._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not place order');
    }
  };

  // Step 1: collect + validate the address. For COD, place the order
  // immediately. For Stripe, create a PaymentIntent and move to step 2.
  const onAddressSubmit = async (formData) => {
    const address = {
      fullName: formData.fullName,
      phone: formData.phone,
      street: formData.street,
      city: formData.city,
      state: formData.state,
      postalCode: formData.postalCode,
      country: formData.country,
    };

    if (paymentMethod === 'cod') {
      await placeOrder(address, 'cod');
      return;
    }

    setIsStartingPayment(true);
    try {
      const { data } = await createPaymentIntentRequest();
      setClientSecret(data.data.clientSecret);
      setShippingAddress(address);
    } catch (err) {
      toast.error(
        err.response?.data?.message ||
          'Could not start payment — check STRIPE_SECRET_KEY in server/.env'
      );
    } finally {
      setIsStartingPayment(false);
    }
  };

  const inputClass = (field) => `input input-bordered w-full ${errors[field] ? 'input-error' : ''}`;

  // Step 2: Stripe card entry, shown after the PaymentIntent is created.
  if (clientSecret && shippingAddress) {
    return (
      <div className="mx-auto max-w-md px-4 py-10 sm:px-6">
        <h1 className="font-display text-2xl font-semibold text-ink">Pay with card</h1>
        <p className="mt-1 text-sm text-ink/60">Total: {formatCurrency(cart.summary.total)}</p>

        <div className="mt-6">
          {stripePromise ? (
            <Elements stripe={stripePromise} options={{ clientSecret }}>
              <StripePaymentForm
                clientSecret={clientSecret}
                onPaymentSuccess={(paymentIntentId) => placeOrder(shippingAddress, 'stripe', paymentIntentId)}
              />
            </Elements>
          ) : (
            <p className="rounded border border-signal-coral/30 bg-signal-coral/5 p-4 text-sm text-signal-coral">
              Stripe isn't configured — set VITE_STRIPE_PUBLISHABLE_KEY in client/.env.
            </p>
          )}
        </div>

        <button onClick={() => setClientSecret(null)} className="btn btn-ghost btn-sm mt-4">
          Back
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <h1 className="font-display text-2xl font-semibold text-ink">Checkout</h1>

      <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-3">
        <form onSubmit={handleSubmit(onAddressSubmit)} className="lg:col-span-2" noValidate>
          <h2 className="font-display text-sm font-semibold text-ink">Shipping address</h2>
          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <input placeholder="Full name" className={inputClass('fullName')} {...register('fullName', { required: true })} />
            <input placeholder="Phone" className={inputClass('phone')} {...register('phone', { required: true })} />
            <input placeholder="Street address" className={`sm:col-span-2 ${inputClass('street')}`} {...register('street', { required: true })} />
            <input placeholder="City" className={inputClass('city')} {...register('city', { required: true })} />
            <input placeholder="State / Province" className="input input-bordered w-full" {...register('state')} />
            <input placeholder="Postal code" className={inputClass('postalCode')} {...register('postalCode', { required: true })} />
            <input placeholder="Country" className={inputClass('country')} {...register('country', { required: true })} />
          </div>

          <h2 className="mt-6 font-display text-sm font-semibold text-ink">Payment method</h2>
          <div className="mt-3 flex flex-col gap-2">
            <label className="flex cursor-pointer items-center gap-2 rounded border border-line p-3">
              <input
                type="radio"
                name="paymentMethod"
                checked={paymentMethod === 'cod'}
                onChange={() => setPaymentMethod('cod')}
                className="radio radio-sm"
              />
              <span className="text-sm">Cash on delivery</span>
            </label>
            <label className="flex cursor-pointer items-center gap-2 rounded border border-line p-3">
              <input
                type="radio"
                name="paymentMethod"
                checked={paymentMethod === 'stripe'}
                onChange={() => setPaymentMethod('stripe')}
                className="radio radio-sm"
              />
              <span className="text-sm">Card (Stripe)</span>
            </label>
          </div>

          <button
            type="submit"
            disabled={isSubmitting || isStartingPayment}
            className="btn mt-6 w-full bg-brand text-white hover:bg-brand-dark"
          >
            {isSubmitting || isStartingPayment
              ? 'Processing…'
              : paymentMethod === 'cod'
              ? `Place order — ${formatCurrency(cart.summary.total)}`
              : 'Continue to payment'}
          </button>
        </form>

        <div className="rounded-lg border border-line bg-white p-5 h-fit">
          <h2 className="font-display text-sm font-semibold text-ink">Order summary</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {cart.items.map((item) => (
              <li key={item.product._id} className="flex justify-between text-ink/70">
                <span className="line-clamp-1">{item.product.name} × {item.quantity}</span>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex justify-between border-t border-line pt-3 text-base font-semibold">
            <span>Total</span>
            <span className="font-mono">{formatCurrency(cart.summary.total)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
