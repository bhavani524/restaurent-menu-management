import React from 'react';

const CATEGORIES = ['All', 'Appetizers', 'Mains', 'Desserts', 'Drinks', 'Sides'];

export default function CategoryFilter({ active, onChange }) {
  return (
    <div id="menu" className="flex gap-2 overflow-x-auto scrollbar-none pb-1 pt-6">
      {CATEGORIES.map((cat) => {
        const isActive = active === cat;
        return (
          <button
            key={cat}
            onClick={() => onChange(cat)}
            className={[
              'shrink-0 rounded-full px-4 py-2 text-sm font-medium transition border',
              isActive
                ? 'bg-ink text-cream border-ink'
                : 'bg-transparent text-ink border-ink/15 hover:border-ink/40',
            ].join(' ')}
          >
            {cat}
          </button>
        );
      })}
    </div>
  );
}
