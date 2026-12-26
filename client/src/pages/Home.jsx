import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight, Truck, ShieldCheck, RotateCcw } from 'lucide-react';
import { getProductsRequest } from '../api/productApi';
import ProductCard from '../components/ProductCard';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';

const perks = [
  { icon: Truck, label: 'Free shipping over $50' },
  { icon: ShieldCheck, label: 'Manufacturer warranty on every item' },
  { icon: RotateCcw, label: '30-day returns' },
];

export default function Home() {
  const { data, isLoading, isError } = useQuery({
    queryKey: ['products', { page: 1, limit: 8, sort: 'newest' }],
    queryFn: () => getProductsRequest({ page: 1, limit: 8, sort: 'newest' }),
  });

  const products = data?.data?.data?.products ?? [];

  return (
    <div>
      {/* Hero */}
      <section className="border-b border-line bg-white">
        <div className="mx-auto flex max-w-6xl flex-col items-start gap-6 px-4 py-16 sm:px-6 sm:py-24">
          <span className="specline rounded border border-line px-2 py-1">
            New arrivals weekly
          </span>
          <h1 className="max-w-2xl font-display text-4xl font-semibold leading-tight text-ink sm:text-5xl">
            Electronics, specified precisely.
          </h1>
          <p className="max-w-lg text-base text-ink/60">
            Every listing ships with full specs, real stock counts, and a warranty you can
            actually read. No guesswork — just the part you need.
          </p>
          <Link
            to="/products"
            className="btn bg-brand text-white hover:bg-brand-dark gap-2"
          >
            Browse the catalog <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      {/* Perks */}
      <section className="border-b border-line bg-surface">
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-4 px-4 py-8 sm:grid-cols-3 sm:px-6">
          {perks.map(({ icon: Icon, label }) => (
            <div key={label} className="flex items-center gap-3">
              <Icon className="h-5 w-5 shrink-0 text-brand" />
              <span className="text-sm font-medium text-ink/80">{label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Latest products */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="font-display text-xl font-semibold text-ink">Latest arrivals</h2>
          <Link to="/products" className="text-sm font-medium text-brand hover:underline">
            View all
          </Link>
        </div>

        {isLoading && <Loader />}

        {isError && (
          <EmptyState
            title="Couldn't load products"
            description="Something went wrong reaching the catalog. Try refreshing the page."
          />
        )}

        {!isLoading && !isError && products.length === 0 && (
          <EmptyState
            title="No products yet"
            description="Once an admin adds inventory, it'll show up here."
          />
        )}

        {!isLoading && products.length > 0 && (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {products.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
