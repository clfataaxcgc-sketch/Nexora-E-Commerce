import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import axiosInstance from '../api/axiosInstance';

export default function ForgotPassword() {
  const [submitted, setSubmitted] = useState(false);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm();

  const onSubmit = async (formData) => {
    // Always shows the same success state regardless of outcome — the
    // API itself never reveals whether an email exists (see server).
    try {
      await axiosInstance.post('/auth/forgot-password', formData);
    } finally {
      setSubmitted(true);
    }
  };

  if (submitted) {
    return (
      <div className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-md flex-col items-center justify-center px-4 text-center">
        <h1 className="font-display text-xl font-semibold text-ink">Check your email</h1>
        <p className="mt-2 text-sm text-ink/60">
          If an account exists for that email, we've sent a link to reset your password.
        </p>
        <Link to="/login" className="btn mt-6">
          Back to login
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-md flex-col justify-center px-4 py-12">
      <h1 className="font-display text-2xl font-semibold text-ink">Forgot your password?</h1>
      <p className="mt-1 text-sm text-ink/60">Enter your email and we'll send you a reset link.</p>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-8 flex flex-col gap-4" noValidate>
        <div className="form-control">
          <label className="label" htmlFor="email">
            <span className="label-text">Email</span>
          </label>
          <input
            id="email"
            type="email"
            className={`input input-bordered w-full ${errors.email ? 'input-error' : ''}`}
            {...register('email', { required: 'Email is required' })}
          />
          {errors.email && <span className="mt-1 text-xs text-signal-coral">{errors.email.message}</span>}
        </div>

        <button type="submit" disabled={isSubmitting} className="btn bg-brand text-white hover:bg-brand-dark">
          {isSubmitting ? 'Sending…' : 'Send reset link'}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-ink/60">
        <Link to="/login" className="font-medium text-brand hover:underline">
          Back to login
        </Link>
      </p>
    </div>
  );
}
