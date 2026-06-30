import React, { useEffect, useState } from 'react';

const CATEGORIES = ['Appetizers', 'Mains', 'Desserts', 'Drinks', 'Sides'];

const EMPTY = {
  name: '',
  description: '',
  price: '',
  category: 'Mains',
  available: true,
  image: null,
};

export default function ItemForm({ item, onSave, onClose }) {
  const [form, setForm] = useState(EMPTY);
  const [previewUrl, setPreviewUrl] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (item) {
      setForm({ ...EMPTY, ...item, image: null });
      setPreviewUrl(item.image_url || '');
    } else {
      setForm(EMPTY);
      setPreviewUrl('');
    }
  }, [item]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  };

  const handleFile = (e) => {
    const file = e.target.files[0];
    setForm((prev) => ({ ...prev, image: file || null }));
    if (file) setPreviewUrl(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.name.trim()) return setError('Name is required.');
    const priceNum = parseFloat(form.price);
    if (Number.isNaN(priceNum) || priceNum <= 0) return setError('Price must be greater than 0.');

    setSaving(true);
    try {
      await onSave({ ...form, price: priceNum });
    } catch (err) {
      setError(err?.response?.data?.detail || 'Could not save the item.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4">
      <form
        onSubmit={handleSubmit}
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-cream p-6 shadow-2xl"
      >
        <h2 className="font-display text-2xl font-medium">
          {item ? 'Edit dish' : 'Add a new dish'}
        </h2>

        {error && (
          <p className="mt-3 rounded-lg bg-chili/10 px-3 py-2 text-sm text-chili-dark">{error}</p>
        )}

        <div className="mt-4 space-y-4">
          <Field label="Name">
            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              className="input"
              required
            />
          </Field>

          <Field label="Description">
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              rows={3}
              className="input"
            />
          </Field>

          <div className="grid grid-cols-2 gap-4">
            <Field label="Price (₹)">
              <input
                type="number"
                step="0.01"
                name="price"
                value={form.price}
                onChange={handleChange}
                className="input"
                required
              />
            </Field>
            <Field label="Category">
              <select name="category" value={form.category} onChange={handleChange} className="input">
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </Field>
          </div>

          <Field label="Photo">
            <input type="file" accept="image/*" onChange={handleFile} className="text-sm" />
          </Field>

          {previewUrl && (
            <img src={previewUrl} alt="Preview" className="h-32 w-full rounded-xl object-cover" />
          )}

          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="available" checked={form.available} onChange={handleChange} />
            Available on the menu
          </label>
        </div>

        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-full px-5 py-2.5 text-sm font-semibold text-ink hover:bg-ink/5"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-cream hover:bg-ink/85 disabled:opacity-60"
          >
            {saving ? 'Saving…' : 'Save dish'}
          </button>
        </div>
      </form>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium text-clay">{label}</span>
      {children}
    </label>
  );
}
