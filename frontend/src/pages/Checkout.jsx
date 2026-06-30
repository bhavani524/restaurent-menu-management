import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { ordersApi } from '../api/endpoints';

const PAYMENT_METHODS = [
  { id: 'card', label: 'Card', hint: 'Visa, Mastercard, Rupay' },
  { id: 'upi', label: 'UPI', hint: 'Any UPI app' },
  { id: 'cash_on_delivery', label: 'Cash on delivery', hint: 'Pay when it arrives' },
];

export default function Checkout() {
  const { cart, refresh } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [address, setAddress] = useState({
    full_name: user?.username || '',
    phone: '',
    line1: '',
    city: '',
    postal_code: '',
    notes: '',
  });
  const [method, setMethod] = useState('card');
  const [card, setCard] = useState({ card_number: '', expiry: '', cvv: '', name_on_card: '' });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleAddressChange = (e) => setAddress((p) => ({ ...p, [e.target.name]: e.target.value }));
  const handleCardChange = (e) => setCard((p) => ({ ...p, [e.target.name]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const payload = { delivery_address: address, payment_method: method };
      if (method === 'card') payload.card_details = card;
      const order = await ordersApi.checkout(payload);
      await refresh();
      navigate(`/orders/${order.id}`, { state: { justPlaced: true } });
    } catch (err) {
      const detail = err?.response?.data?.detail;
      setError(detail || 'Checkout failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (cart.items.length === 0) {
    return (
      <div className="mx-auto max-w-md px-6 py-20 text-center">
        <p className="text-clay">Your plate is empty — add a few dishes first.</p>
        <button onClick={() => navigate('/')} className="mt-4 rounded-full bg-ink px-5 py-2 text-sm font-semibold text-cream">
          Back to menu
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <h1 className="font-display text-3xl font-medium">Checkout</h1>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1.4fr_1fr]">
        <form onSubmit={submit} className="space-y-8">
          {error && <p className="rounded-lg bg-chili/10 px-3 py-2 text-sm text-chili-dark">{error}</p>}

          <section>
            <h2 className="font-display text-xl font-medium">Delivery address</h2>
            <div className="mt-4 grid grid-cols-2 gap-4">
              <Field label="Full name" full>
                <input name="full_name" value={address.full_name} onChange={handleAddressChange} className="input" required />
              </Field>
              <Field label="Phone">
                <input name="phone" value={address.phone} onChange={handleAddressChange} className="input" required />
              </Field>
              <Field label="Postal code">
                <input name="postal_code" value={address.postal_code} onChange={handleAddressChange} className="input" required />
              </Field>
              <Field label="Address line" full>
                <input name="line1" value={address.line1} onChange={handleAddressChange} className="input" required />
              </Field>
              <Field label="City">
                <input name="city" value={address.city} onChange={handleAddressChange} className="input" required />
              </Field>
              <Field label="Delivery notes (optional)">
                <input name="notes" value={address.notes} onChange={handleAddressChange} className="input" />
              </Field>
            </div>
          </section>

          <section>
            <h2 className="font-display text-xl font-medium">Payment</h2>
            <div className="mt-4 grid grid-cols-3 gap-3">
              {PAYMENT_METHODS.map((m) => (
                <button
                  type="button"
                  key={m.id}
                  onClick={() => setMethod(m.id)}
                  className={[
                    'rounded-xl border px-3 py-3 text-left transition',
                    method === m.id ? 'border-saffron bg-saffron/10' : 'border-ink/10 hover:border-ink/30',
                  ].join(' ')}
                >
                  <p className="text-sm font-semibold">{m.label}</p>
                  <p className="text-xs text-clay">{m.hint}</p>
                </button>
              ))}
            </div>

            {method === 'card' && (
              <div className="mt-4 grid grid-cols-2 gap-4">
                <Field label="Name on card" full>
                  <input
                    name="name_on_card"
                    value={card.name_on_card}
                    onChange={handleCardChange}
                    className="input"
                    required
                  />
                </Field>
                <Field label="Card number" full>
                  <input
                    name="card_number"
                    value={card.card_number}
                    onChange={handleCardChange}
                    className="input"
                    placeholder="4111 1111 1111 1111"
                    required
                  />
                </Field>
                <Field label="Expiry">
                  <input
                    name="expiry"
                    value={card.expiry}
                    onChange={handleCardChange}
                    className="input"
                    placeholder="MM/YY"
                    required
                  />
                </Field>
                <Field label="CVV">
                  <input
                    name="cvv"
                    value={card.cvv}
                    onChange={handleCardChange}
                    className="input"
                    placeholder="123"
                    required
                  />
                </Field>
                <p className="col-span-2 text-xs text-clay">
                  This is a demo checkout — no real card network is contacted and nothing is stored.
                </p>
              </div>
            )}

            {method === 'upi' && (
              <p className="mt-3 text-sm text-clay">
                You'll get a payment request on your UPI app right after you place the order. (Simulated for this demo.)
              </p>
            )}

            {method === 'cash_on_delivery' && (
              <p className="mt-3 text-sm text-clay">Keep exact change handy — our rider will collect it at your door.</p>
            )}
          </section>

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-full bg-chili py-3.5 text-sm font-semibold text-white hover:bg-chili-dark disabled:opacity-60"
          >
            {submitting ? 'Placing your order…' : `Place order · ₹${cart.total.toFixed(2)}`}
          </button>
        </form>

        <aside className="h-fit rounded-2xl border border-ink/10 bg-white p-5">
          <h2 className="font-display text-lg font-medium">Order summary</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {cart.items.map((line) => (
              <li key={line.item.id} className="flex justify-between">
                <span className="text-clay">
                  {line.quantity} × {line.item.name}
                </span>
                <span>₹{line.line_total.toFixed(2)}</span>
              </li>
            ))}
          </ul>
          <div className="mt-3 space-y-1 border-t border-dashed border-ink/15 pt-3 text-sm text-clay">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span>₹{cart.subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span>Tax</span>
              <span>₹{cart.tax.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span>Delivery</span>
              <span>{cart.delivery_fee === 0 ? 'Free' : `₹${cart.delivery_fee.toFixed(2)}`}</span>
            </div>
          </div>
          <div className="mt-2 flex justify-between border-t border-ink/15 pt-2 font-display text-lg font-medium">
            <span>Total</span>
            <span>₹{cart.total.toFixed(2)}</span>
          </div>
        </aside>
      </div>
    </div>
  );
}

function Field({ label, children, full }) {
  return (
    <label className={full ? 'col-span-2 block' : 'block'}>
      <span className="mb-1 block text-sm font-medium text-clay">{label}</span>
      {children}
    </label>
  );
}
