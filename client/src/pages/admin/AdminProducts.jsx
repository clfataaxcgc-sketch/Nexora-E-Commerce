import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Pencil, Plus, Trash2, X, Upload, Loader2 } from 'lucide-react';
import {
  getAdminProductsRequest,
  createProductRequest,
  updateProductRequest,
  deleteProductRequest,
} from '../../api/productApi';
import { uploadProductImagesRequest } from '../../api/uploadApi';
import formatCurrency from '../../utils/formatCurrency';
import Loader from '../../components/Loader';

const emptyForm = {
  name: '',
  brand: '',
  category: '',
  price: '',
  discount: 0,
  stock: '',
  sku: '',
  description: '',
  warranty: '',
};

export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [images, setImages] = useState([]); // [{ url, publicId }]
  const [isUploading, setIsUploading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const loadProducts = () => {
    setIsLoading(true);
    getAdminProductsRequest({ limit: 50 })
      .then(({ data }) => setProducts(data.data.products))
      .finally(() => setIsLoading(false));
  };

  useEffect(loadProducts, []);

  const openCreateForm = () => {
    setForm(emptyForm);
    setImages([]);
    setEditingId(null);
    setShowForm(true);
  };

  const openEditForm = (product) => {
    setForm({
      name: product.name,
      brand: product.brand,
      category: product.category,
      price: product.price,
      discount: product.discount,
      stock: product.stock,
      sku: product.sku,
      description: product.description,
      warranty: product.warranty,
    });
    setImages(product.images || []);
    setEditingId(product._id);
    setShowForm(true);
  };

  const handleFileSelect = async (e) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setIsUploading(true);
    try {
      const { data } = await uploadProductImagesRequest(files);
      setImages((prev) => [...prev, ...data.data.images]);
      toast.success('Images uploaded');
    } catch (err) {
      toast.error(
        err.response?.data?.message ||
          'Upload failed — check CLOUDINARY_* credentials in server/.env'
      );
    } finally {
      setIsUploading(false);
      e.target.value = '';
    }
  };

  const removeImage = (publicId) => {
    setImages((prev) => prev.filter((img) => img.publicId !== publicId));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    const payload = {
      ...form,
      price: Number(form.price),
      discount: Number(form.discount),
      stock: Number(form.stock),
      images,
    };

    try {
      if (editingId) {
        await updateProductRequest(editingId, payload);
        toast.success('Product updated');
      } else {
        await createProductRequest(payload);
        toast.success('Product created');
      }
      setShowForm(false);
      loadProducts();
    } catch (err) {
      const apiErrors = err.response?.data?.errors;
      toast.error(apiErrors?.[0] || err.response?.data?.message || 'Could not save product');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Remove this product? It will be hidden from the storefront.')) return;
    try {
      await deleteProductRequest(id);
      toast.success('Product removed');
      loadProducts();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not remove product');
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl font-semibold text-ink">Products</h1>
        <button onClick={openCreateForm} className="btn btn-sm gap-1.5 bg-brand text-white hover:bg-brand-dark">
          <Plus className="h-4 w-4" /> New product
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="mt-4 rounded-lg border border-line bg-white p-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-sm font-semibold text-ink">
              {editingId ? 'Edit product' : 'New product'}
            </h2>
            <button type="button" onClick={() => setShowForm(false)} aria-label="Close form">
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <input required placeholder="Name" className="input input-bordered input-sm" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            <input required placeholder="Brand" className="input input-bordered input-sm" value={form.brand} onChange={(e) => setForm({ ...form, brand: e.target.value })} />
            <input required placeholder="Category" className="input input-bordered input-sm" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
            <input required placeholder="SKU" className="input input-bordered input-sm" value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} />
            <input required type="number" min="0" step="0.01" placeholder="Price" className="input input-bordered input-sm" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
            <input type="number" min="0" max="100" placeholder="Discount %" className="input input-bordered input-sm" value={form.discount} onChange={(e) => setForm({ ...form, discount: e.target.value })} />
            <input required type="number" min="0" placeholder="Stock" className="input input-bordered input-sm" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} />
            <input placeholder="Warranty" className="input input-bordered input-sm" value={form.warranty} onChange={(e) => setForm({ ...form, warranty: e.target.value })} />
          </div>
          <textarea required placeholder="Description" className="textarea textarea-bordered textarea-sm mt-3 w-full" rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />

          <div className="mt-3">
            <label className="label-text text-sm font-medium text-ink">Product images</label>
            <div className="mt-2 flex flex-wrap gap-2">
              {images.map((img) => (
                <div key={img.publicId || img.url} className="group relative h-16 w-16 overflow-hidden rounded border border-line">
                  <img src={img.url} alt="" className="h-full w-full object-cover" />
                  <button
                    type="button"
                    onClick={() => removeImage(img.publicId)}
                    className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 group-hover:opacity-100"
                    aria-label="Remove image"
                  >
                    <X className="h-4 w-4 text-white" />
                  </button>
                </div>
              ))}
              <label className="flex h-16 w-16 cursor-pointer flex-col items-center justify-center gap-1 rounded border border-dashed border-line text-ink/40 hover:border-brand hover:text-brand">
                {isUploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
                <span className="text-[10px]">{isUploading ? 'Uploading' : 'Upload'}</span>
                <input type="file" accept="image/*" multiple className="hidden" onChange={handleFileSelect} disabled={isUploading} />
              </label>
            </div>
            <p className="mt-2 text-xs text-ink/40">
              Requires real CLOUDINARY_* credentials in server/.env — otherwise upload will fail.
            </p>
          </div>

          <button type="submit" disabled={isSaving} className="btn btn-sm mt-3 bg-brand text-white hover:bg-brand-dark">
            {isSaving ? 'Saving…' : editingId ? 'Save changes' : 'Create product'}
          </button>
        </form>
      )}

      <div className="mt-6">
        {isLoading ? (
          <Loader />
        ) : (
          <div className="overflow-x-auto rounded-lg border border-line bg-white">
            <table className="table table-sm">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>SKU</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Status</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {products.map((p) => (
                  <tr key={p._id}>
                    <td className="max-w-[200px] truncate">{p.name}</td>
                    <td className="specline">{p.sku}</td>
                    <td className="font-mono">{formatCurrency(p.price)}</td>
                    <td>{p.stock}</td>
                    <td>
                      <span className={`badge badge-sm ${p.isActive ? 'badge-success' : 'badge-ghost'}`}>
                        {p.isActive ? 'Active' : 'Hidden'}
                      </span>
                    </td>
                    <td>
                      <div className="flex gap-2">
                        <button onClick={() => openEditForm(p)} aria-label="Edit" className="text-ink/50 hover:text-brand">
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button onClick={() => handleDelete(p._id)} aria-label="Delete" className="text-ink/50 hover:text-signal-coral">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {products.length === 0 && <p className="p-6 text-center text-sm text-ink/50">No products yet.</p>}
          </div>
        )}
      </div>
    </div>
  );
}
