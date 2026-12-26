import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Search } from 'lucide-react';
import { getProductsRequest } from '../api/productApi';
import ProductCard from '../components/ProductCard';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';

const sortOptions = [
  { value: 'newest', label: 'Newest' },
  { value: 'priceAsc', label: 'Price: low to high' },
  { value: 'priceDesc', label: 'Price: high to low' },
  { value: 'rating', label: 'Top rated' },
];

export default function ProductList() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [searchInput, setSearchInput] = useState(searchParams.get('search') || '');

  const page = parseInt(searchParams.get('page') || '1', 10);
  const sort = searchParams.get('sort') || 'newest';
  const search = searchParams.get('search') || '';

  const { data, isLoading, isError } = useQuery({
    queryKey: ['products', { page, sort, search }],
    queryFn: () => getProductsRequest({ page, limit: 12, sort, search: search || undefined }),
  });

  const products = data?.data?.data?.products ?? [];
  const pagination = data?.data?.data?.pagination;

  const updateParams = (updates) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(updates).forEach(([key, value]) => {
      if (value) next.set(key, value);
      else next.delete(key);
    });
    setSearchParams(next);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    updateParams({ search: searchInput, page: null });
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="font-display text-2xl font-semibold text-ink">Shop electronics</h1>

        <form onSubmit={handleSearchSubmit} className="flex w-full max-w-sm gap-2 sm:w-auto">
          <label htmlFor="product-search" className="sr-only">
            Search products
          </label>
          <input
            id="product-search"
            type="search"
            placeholder="Search products…"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            className="input input-bordered w-full"
          />
          <button type="submit" className="btn btn-square" aria-label="Search">
            <Search className="h-4 w-4" />
          </button>
        </form>
      </div>

      <div className="mt-4 flex items-center justify-between">
        <span className="specline">
          {pagination ? `${pagination.total} result${pagination.total === 1 ? '' : 's'}` : ' '}
        </span>
        <select
          value={sort}
          onChange={(e) => updateParams({ sort: e.target.value, page: null })}
          className="select select-bordered select-sm"
          aria-label="Sort products"
        >
          {sortOptions.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      <div className="mt-6">
        {isLoading && <Loader />}

        {isError && (
          <EmptyState
            title="Couldn't load products"
            description="Something went wrong reaching the catalog. Try refreshing the page."
          />
        )}

        {!isLoading && !isError && products.length === 0 && (
          <EmptyState
            title="No products found"
            description={search ? `Nothing matched "${search}". Try a different search.` : 'Check back soon.'}
          />
        )}

        {!isLoading && products.length > 0 && (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {products.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}
      </div>

      {pagination && pagination.pages > 1 && (
        <div className="mt-8 flex items-center justify-center gap-2">
          <button
            className="btn btn-sm"
            disabled={page <= 1}
            onClick={() => updateParams({ page: String(page - 1) })}
          >
            Previous
          </button>
          <span className="specline px-2">
            Page {page} of {pagination.pages}
          </span>
          <button
            className="btn btn-sm"
            disabled={page >= pagination.pages}
            onClick={() => updateParams({ page: String(page + 1) })}
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
