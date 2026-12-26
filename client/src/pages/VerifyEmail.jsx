import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { CheckCircle2, XCircle } from 'lucide-react';
import axiosInstance from '../api/axiosInstance';
import Loader from '../components/Loader';

export default function VerifyEmail() {
  const { token } = useParams();
  const [status, setStatus] = useState('loading'); // loading | success | error
  const [message, setMessage] = useState('');

  useEffect(() => {
    axiosInstance
      .get(`/auth/verify-email/${token}`)
      .then(({ data }) => {
        setStatus('success');
        setMessage(data.message);
      })
      .catch((err) => {
        setStatus('error');
        setMessage(err.response?.data?.message || 'Verification failed');
      });
  }, [token]);

  return (
    <div className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-md flex-col items-center justify-center px-4 text-center">
      {status === 'loading' && <Loader label="Verifying your email" />}

      {status === 'success' && (
        <>
          <CheckCircle2 className="h-12 w-12 text-signal-teal" />
          <h1 className="mt-4 font-display text-xl font-semibold text-ink">Email verified</h1>
          <p className="mt-2 text-sm text-ink/60">{message}</p>
          <Link to="/login" className="btn mt-6 bg-brand text-white hover:bg-brand-dark">
            Log in
          </Link>
        </>
      )}

      {status === 'error' && (
        <>
          <XCircle className="h-12 w-12 text-signal-coral" />
          <h1 className="mt-4 font-display text-xl font-semibold text-ink">Verification failed</h1>
          <p className="mt-2 text-sm text-ink/60">{message}</p>
          <Link to="/" className="btn mt-6">
            Back to home
          </Link>
        </>
      )}
    </div>
  );
}
