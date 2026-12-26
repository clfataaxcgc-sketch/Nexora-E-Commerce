import { useState } from 'react';
import { CardElement, useStripe, useElements } from '@stripe/react-stripe-js';
import toast from 'react-hot-toast';

const cardElementOptions = {
  style: {
    base: {
      fontSize: '14px',
      color: '#14181F',
      fontFamily: '"Inter", sans-serif',
      '::placeholder': { color: '#94A3B8' },
    },
    invalid: { color: '#FF5630' },
  },
};

/**
 * Renders Stripe's CardElement and confirms the PaymentIntent created
 * server-side. Calls onPaymentSuccess() only after Stripe reports the
 * charge succeeded — the parent then creates the order.
 */
export default function StripePaymentForm({ clientSecret, onPaymentSuccess }) {
  const stripe = useStripe();
  const elements = useElements();
  const [isProcessing, setIsProcessing] = useState(false);
  const [cardError, setCardError] = useState('');

  const handlePay = async () => {
    if (!stripe || !elements) return;
    setIsProcessing(true);
    setCardError('');

    const { error, paymentIntent } = await stripe.confirmCardPayment(clientSecret, {
      payment_method: { card: elements.getElement(CardElement) },
    });

    if (error) {
      setCardError(error.message);
      setIsProcessing(false);
      return;
    }

    if (paymentIntent.status === 'succeeded') {
      onPaymentSuccess(paymentIntent.id);
    } else {
      toast.error('Payment was not completed');
      setIsProcessing(false);
    }
  };

  return (
    <div>
      <div className="rounded border border-line p-3">
        <CardElement options={cardElementOptions} onChange={(e) => setCardError(e.error?.message || '')} />
      </div>
      {cardError && <p className="mt-2 text-xs text-signal-coral">{cardError}</p>}

      <button
        type="button"
        onClick={handlePay}
        disabled={!stripe || isProcessing}
        className="btn mt-4 w-full bg-brand text-white hover:bg-brand-dark"
      >
        {isProcessing ? 'Processing…' : 'Pay now'}
      </button>
    </div>
  );
}
