import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Trash2, Star } from 'lucide-react';
import {
  getAddressesRequest,
  createAddressRequest,
  updateAddressRequest,
  deleteAddressRequest,
} from '../api/addressApi';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';

const emptyForm = { fullName: '', phone: '', street: '', city: '', state: '', postalCode: '', country: '' };

export default function Addresses() {
  const [addresses, setAddresses] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [form, setForm] = useState(emptyForm);
  const [isSaving, setIsSaving] = useState(false);

  const load = () => {
    getAddressesRequest()
      .then(({ data }) => setAddresses(data.data.addresses))
      .finally(() => setIsLoading(false));
  };

  useEffect(load, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await createAddressRequest(form);
      setForm(emptyForm);
      toast.success('Address saved');
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not save address');
    } finally {
      setIsSaving(false);
    }
  };

  const handleSetDefault = async (id) => {
    await updateAddressRequest(id, { isDefault: true });
    load();
  };

  const handleDelete = async (id) => {
    await deleteAddressRequest(id);
    load();
  };

  if (isLoading) return <Loader fullScreen />;

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
      <h1 className="font-display text-2xl font-semibold text-ink">Saved addresses</h1>

      {addresses.length === 0 ? (
        <div className="mt-4">
          <EmptyState title="No saved addresses yet" description="Add one below." />
        </div>
      ) : (
        <div className="mt-4 divide-y divide-line rounded-lg border border-line bg-white">
          {addresses.map((a) => (
            <div key={a._id} className="flex items-start justify-between p-4">
              <div className="text-sm">
                <p className="font-medium text-ink">
                  {a.fullName} {a.isDefault && <span className="badge badge-xs badge-info ml-1">Default</span>}
                </p>
                <p className="mt-1 text-ink/60">
                  {a.street}, {a.city}
                  {a.state && `, ${a.state}`} {a.postalCode}, {a.country}
                </p>
                <p className="text-ink/60">{a.phone}</p>
              </div>
              <div className="flex gap-2">
                {!a.isDefault && (
                  <button onClick={() => handleSetDefault(a._id)} aria-label="Set as default" className="text-ink/40 hover:text-brand">
                    <Star className="h-4 w-4" />
                  </button>
                )}
                <button onClick={() => handleDelete(a._id)} aria-label="Delete address" className="text-ink/40 hover:text-signal-coral">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-6 grid grid-cols-1 gap-3 rounded-lg border border-line bg-white p-4 sm:grid-cols-2">
        <h2 className="font-display text-sm font-semibold text-ink sm:col-span-2">Add a new address</h2>
        <input required placeholder="Full name" className="input input-bordered input-sm" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
        <input required placeholder="Phone" className="input input-bordered input-sm" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
        <input required placeholder="Street address" className="input input-bordered input-sm sm:col-span-2" value={form.street} onChange={(e) => setForm({ ...form, street: e.target.value })} />
        <input required placeholder="City" className="input input-bordered input-sm" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
        <input placeholder="State / Province" className="input input-bordered input-sm" value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} />
        <input required placeholder="Postal code" className="input input-bordered input-sm" value={form.postalCode} onChange={(e) => setForm({ ...form, postalCode: e.target.value })} />
        <input required placeholder="Country" className="input input-bordered input-sm" value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} />
        <button type="submit" disabled={isSaving} className="btn btn-sm bg-brand text-white hover:bg-brand-dark sm:col-span-2">
          {isSaving ? 'Saving…' : 'Save address'}
        </button>
      </form>
    </div>
  );
}
