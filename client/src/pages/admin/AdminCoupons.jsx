import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Trash2 } from 'lucide-react';
import { getCouponsRequest, createCouponRequest, deleteCouponRequest } from '../../api/couponApi';
import Loader from '../../components/Loader';

const emptyForm = { code: '', discountType: 'percentage', discountValue: '', minPurchase: 0, expiresAt: '' };

export default function AdminCoupons() {
  const [coupons, setCoupons] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [form, setForm] = useState(emptyForm);

  const load = () => {
    getCouponsRequest()
      .then(({ data }) => setCoupons(data.data.coupons))
      .finally(() => setIsLoading(false));
  };

  useEffect(load, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await createCouponRequest({
        ...form,
        discountValue: Number(form.discountValue),
        minPurchase: Number(form.minPurchase),
      });
      setForm(emptyForm);
      toast.success('Coupon created');
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not create coupon');
    }
  };

  const handleDelete = async (id) => {
    await deleteCouponRequest(id);
    load();
  };

  return (
    <div>
      <h1 className="font-display text-2xl font-semibold text-ink">Coupons</h1>

      <form onSubmit={handleCreate} className="mt-4 grid max-w-xl grid-cols-2 gap-3 rounded-lg border border-line bg-white p-4">
        <input required placeholder="CODE" className="input input-bordered input-sm uppercase" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} />
        <select className="select select-bordered select-sm" value={form.discountType} onChange={(e) => setForm({ ...form, discountType: e.target.value })}>
          <option value="percentage">Percentage</option>
          <option value="fixed">Fixed amount</option>
        </select>
        <input required type="number" min="0" placeholder="Discount value" className="input input-bordered input-sm" value={form.discountValue} onChange={(e) => setForm({ ...form, discountValue: e.target.value })} />
        <input type="number" min="0" placeholder="Min purchase" className="input input-bordered input-sm" value={form.minPurchase} onChange={(e) => setForm({ ...form, minPurchase: e.target.value })} />
        <input required type="date" className="input input-bordered input-sm col-span-2" value={form.expiresAt} onChange={(e) => setForm({ ...form, expiresAt: e.target.value })} />
        <button type="submit" className="btn btn-sm col-span-2 bg-brand text-white hover:bg-brand-dark">
          Create coupon
        </button>
      </form>

      <div className="mt-6">
        {isLoading ? (
          <Loader />
        ) : (
          <div className="overflow-x-auto rounded-lg border border-line bg-white">
            <table className="table table-sm">
              <thead>
                <tr>
                  <th>Code</th>
                  <th>Discount</th>
                  <th>Used</th>
                  <th>Expires</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {coupons.map((c) => (
                  <tr key={c._id}>
                    <td className="specline">{c.code}</td>
                    <td>{c.discountType === 'percentage' ? `${c.discountValue}%` : `$${c.discountValue}`}</td>
                    <td>{c.usedCount}</td>
                    <td>{new Date(c.expiresAt).toLocaleDateString()}</td>
                    <td>
                      <button onClick={() => handleDelete(c._id)} aria-label="Delete coupon" className="text-ink/40 hover:text-signal-coral">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {coupons.length === 0 && <p className="p-6 text-center text-sm text-ink/50">No coupons yet.</p>}
          </div>
        )}
      </div>
    </div>
  );
}
