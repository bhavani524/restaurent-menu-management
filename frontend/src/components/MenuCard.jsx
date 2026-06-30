import React, { useState } from 'react';

export default function MenuCard({ item, onAdd, onEdit, onDelete, isStaff }) {
  const [justAdded, setJustAdded] = useState(false);

  const handleAdd = async () => {
    await onAdd(item);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1200);
  };

  return (
    <div
      className={[
        'ticket-edge relative flex flex-col overflow-hidden rounded-2xl border border-ink/10 bg-white pt-3 shadow-sm transition hover:shadow-md',
        !item.available && 'opacity-60',
      ].join(' ')}
    >
      {item.image_url && (
        <div className="mx-3 mb-3 aspect-[4/3] overflow-hidden rounded-xl bg-cream-dim">
          <img
            src={item.image_url.startsWith('http') ? item.image_url : `${import.meta.env.VITE_API_BASE?.replace('/api', '') || 'http://localhost:8000'}${item.image_url}`}
            alt={item.name}
            className="h-full w-full object-cover"
            loading="lazy"
          />
        </div>
      )}

      <div className="flex flex-1 flex-col gap-1 px-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-display text-lg font-medium leading-snug">{item.name}</h3>
          <span className="shrink-0 font-display text-lg font-medium text-chili">
            ₹{Number(item.price).toFixed(0)}
          </span>
        </div>
        {item.description && (
          <p className="text-sm leading-snug text-clay">{item.description}</p>
        )}
      </div>

      <div className="mt-3 flex items-center justify-between gap-2 border-t border-dashed border-ink/15 px-4 py-3">
        <span className="rounded-full bg-cream-dim px-2.5 py-1 text-xs font-medium uppercase tracking-wide text-clay">
          {item.category}
        </span>

        {isStaff ? (
          <div className="flex gap-2">
            <button
              onClick={() => onEdit(item)}
              className="rounded-full px-3 py-1.5 text-xs font-semibold text-ink hover:bg-ink/5"
            >
              Edit
            </button>
            <button
              onClick={() => onDelete(item.id)}
              className="rounded-full px-3 py-1.5 text-xs font-semibold text-chili hover:bg-chili/10"
            >
              Delete
            </button>
          </div>
        ) : (
          <button
            onClick={handleAdd}
            disabled={!item.available}
            className={[
              'rounded-full px-4 py-1.5 text-xs font-semibold transition',
              justAdded
                ? 'bg-cardamom text-white'
                : 'bg-ink text-cream hover:bg-ink/85 disabled:cursor-not-allowed disabled:bg-clay-light disabled:text-clay',
            ].join(' ')}
          >
            {!item.available ? 'Sold out' : justAdded ? 'Added ✓' : 'Add to plate'}
          </button>
        )}
      </div>
    </div>
  );
}
