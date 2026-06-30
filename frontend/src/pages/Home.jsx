import React, { useEffect, useMemo, useState } from 'react';
import Hero from '../components/Hero';
import CategoryFilter from '../components/CategoryFilter';
import MenuCard from '../components/MenuCard';
import { menuApi } from '../api/endpoints';
import { useCart } from '../context/CartContext';

export default function Home({ searchQuery }) {
  const [items, setItems] = useState([]);
  const [activeCategory, setActiveCategory] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { addItem } = useCart();

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    menuApi
      .list(activeCategory)
      .then((data) => !cancelled && setItems(data))
      .catch(() => !cancelled && setError('Could not reach the kitchen. Is the backend running?'))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [activeCategory]);

  const visibleItems = useMemo(() => {
    if (!searchQuery) return items;
    const q = searchQuery.toLowerCase();
    return items.filter(
      (i) => i.name.toLowerCase().includes(q) || i.description?.toLowerCase().includes(q)
    );
  }, [items, searchQuery]);

  const handleAdd = async (item) => {
    try {
      await addItem(item.id, 1);
    } catch (err) {
      if (err?.response?.status === 401) {
        alert('Sign in first to add dishes to your plate.');
      }
    }
  };

  return (
    <div>
      <Hero />

      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <CategoryFilter active={activeCategory} onChange={setActiveCategory} />

        {error && <p className="mt-6 rounded-xl bg-chili/10 px-4 py-3 text-chili-dark">{error}</p>}

        {loading ? (
          <div className="grid grid-cols-1 gap-5 py-10 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-64 animate-pulse rounded-2xl bg-cream-dim" />
            ))}
          </div>
        ) : visibleItems.length === 0 ? (
          <p className="py-16 text-center text-clay">No dishes here yet — check back soon.</p>
        ) : (
          <div className="grid grid-cols-1 gap-5 py-10 sm:grid-cols-2 lg:grid-cols-3">
            {visibleItems.map((item) => (
              <MenuCard key={item.id} item={item} onAdd={handleAdd} />
            ))}
          </div>
        )}
      </div>

      <section id="how-it-works" className="border-t border-ink/10 bg-cream-dim">
        <div className="mx-auto grid max-w-6xl gap-8 px-6 py-14 sm:grid-cols-3">
          <Feature
            title="Fired on order"
            body="Nothing sits under a heat lamp. Your ticket goes to the kitchen the moment you check out."
          />
          <Feature
            title="Honest categories"
            body="Filter by Appetizers, Mains, Desserts, Drinks or Sides — no mystery combo platters."
          />
          <Feature
            title="Track every step"
            body="Watch your order move from confirmed to out for delivery from the Orders page."
          />
        </div>
      </section>
    </div>
  );
}

function Feature({ title, body }) {
  return (
    <div>
      <h3 className="font-display text-lg font-medium">{title}</h3>
      <p className="mt-1 text-sm text-clay">{body}</p>
    </div>
  );
}
