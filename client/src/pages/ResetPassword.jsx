import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useParams, useNavigate, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import axiosInstance from '../api/axiosInstance';

export default function ResetPassword() {
  const { token } = useParams();
  const navigate = useNavigate();
  const [done, setDone] = useState(false);
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm();

  const password = watch('password');

  const onSubmit = async (formData) => {
    try {
      await axiosInstance.post(`/auth/reset-password/${token}`, { password: formData.password });
      setDone(true);
      toast.success('Password reset — please log in');
      setTimeout(() => navigate('/login'), 1500);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Reset link is invalid or has expired');
    }
  };

  if (done) {
    return (
      <div className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-md flex-col items-center justify-center px-4 text-center">
        <h1 className="font-display text-xl font-semibold text-ink">Password reset</h1>
        <p className="mt-2 text-sm text-ink/60">Redirecting you to log in…</p>
      </div>
    );
  }

  return (
    <div className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-md flex-col justify-center px-4 py-12">
      <h1 className="font-display text-2xl font-semibold text-ink">Reset your password</h1>
      <p className="mt-1 text-sm text-ink/60">Choose a new password below.</p>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-8 flex flex-col gap-4" noValidate>
        <div className="form-control">
          <label className="label" htmlFor="password">
            <span className="label-text">New password</span>
          </label>
          <input
            id="password"
            type="password"
            className={`input input-bordered w-full ${errors.password ? 'input-error' : ''}`}
            {...register('password', {
              required: 'Password is required',
              minLength: { value: 8, message: 'Password must be at least 8 characters' },
              pattern: { value: /\d/, message: 'Password must contain at least one number' },
            })}
          />
          {errors.password && <span className="mt-1 text-xs text-signal-coral">{errors.password.message}</span>}
        </div>

        <div className="form-control">
          <label className="label" htmlFor="confirmPassword">
            <span className="label-text">Confirm new password</span>
          </label>
          <input
            id="confirmPassword"
            type="password"
            className={`input input-bordered w-full ${errors.confirmPassword ? 'input-error' : ''}`}
            {...register('confirmPassword', {
              required: 'Please confirm your password',
              validate: (value) => value === password || 'Passwords do not match',
            })}
          />
          {errors.confirmPassword && (
            <span className="mt-1 text-xs text-signal-coral">{errors.confirmPassword.message}</span>
          )}
        </div>

        <button type="submit" disabled={isSubmitting} className="btn bg-brand text-white hover:bg-brand-dark">
          {isSubmitting ? 'Resetting…' : 'Reset password'}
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
