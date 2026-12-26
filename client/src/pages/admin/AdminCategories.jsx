import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Trash2 } from 'lucide-react';
import { getCategoriesRequest, createCategoryRequest, deleteCategoryRequest } from '../../api/categoryApi';
import Loader from '../../components/Loader';

export default function AdminCategories() {
  const [categories, setCategories] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [name, setName] = useState('');

  const load = () => {
    getCategoriesRequest()
      .then(({ data }) => setCategories(data.data.categories))
      .finally(() => setIsLoading(false));
  };

  useEffect(load, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    try {
      await createCategoryRequest({ name: name.trim() });
      setName('');
      toast.success('Category created');
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not create category');
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteCategoryRequest(id);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not remove category');
    }
  };

  return (
    <div>
      <h1 className="font-display text-2xl font-semibold text-ink">Categories</h1>

      <form onSubmit={handleCreate} className="mt-4 flex max-w-sm gap-2">
        <input
          placeholder="New category name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="input input-bordered input-sm w-full"
        />
        <button type="submit" className="btn btn-sm bg-brand text-white hover:bg-brand-dark">
          Add
        </button>
      </form>

      <div className="mt-6">
        {isLoading ? (
          <Loader />
        ) : (
          <ul className="divide-y divide-line rounded-lg border border-line bg-white">
            {categories.map((c) => (
              <li key={c._id} className="flex items-center justify-between px-4 py-2 text-sm">
                {c.name}
                <button onClick={() => handleDelete(c._id)} aria-label="Delete category" className="text-ink/40 hover:text-signal-coral">
                  <Trash2 className="h-4 w-4" />
                </button>
              </li>
            ))}
            {categories.length === 0 && <li className="p-6 text-center text-sm text-ink/50">No categories yet.</li>}
          </ul>
        )}
      </div>
    </div>
  );
}
