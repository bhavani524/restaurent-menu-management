import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

export default function CartDrawer() {
  const { cart, isOpen, setIsOpen, setQuantity, loading } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  if (!isOpen) return null;

  const handleCheckout = () => {
    setIsOpen(false);
    navigate('/checkout');
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <button
        aria-label="Close cart"
        onClick={() => setIsOpen(false)}
        className="absolute inset-0 bg-ink/40"
      />
      <div className="relative flex h-full w-full max-w-md flex-col bg-cream shadow-2xl animate-rise">
        <div className="flex items-center justify-between border-b border-ink/10 px-5 py-4">
          <h2 className="font-display text-xl font-medium">Your plate</h2>
          <button
            onClick={() => setIsOpen(false)}
            className="rounded-full p-1.5 text-clay hover:bg-ink/5"
            aria-label="Close"
          >
            ✕
          </button>
        </div>

        {!user ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 text-center">
            <p className="text-clay">Sign in to start building your order.</p>
            <button
              onClick={() => {
                setIsOpen(false);
                navigate('/login');
              }}
              className="rounded-full bg-ink px-5 py-2 text-sm font-semibold text-cream"
            >
              Sign in
            </button>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto px-5 py-4">
              {cart.items.length === 0 && (
                <p className="py-12 text-center text-clay">
                  Nothing here yet — go add something delicious.
                </p>
              )}
              <ul className="space-y-4">
                {cart.items.map((line) => (
                  <li key={line.item.id} className="flex gap-3">
                    <div className="flex-1">
                      <p className="font-medium leading-tight">{line.item.name}</p>
                      <p className="text-sm text-clay">₹{Number(line.item.price).toFixed(0)} each</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setQuantity(line.item.id, line.quantity - 1)}
                        className="h-7 w-7 rounded-full border border-ink/15 text-sm hover:bg-ink/5"
                      >
                        −
                      </button>
                      <span className="w-5 text-center text-sm">{line.quantity}</span>
                      <button
                        onClick={() => setQuantity(line.item.id, line.quantity + 1)}
                        className="h-7 w-7 rounded-full border border-ink/15 text-sm hover:bg-ink/5"
                      >
                        +
                      </button>
                    </div>
                    <span className="w-16 shrink-0 text-right font-medium">
                      ₹{line.line_total.toFixed(0)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="border-t border-dashed border-ink/15 px-5 py-4">
              <div className="flex justify-between text-sm text-clay">
                <span>Subtotal</span>
                <span>₹{cart.subtotal.toFixed(2)}</span>
              </div>
              <div className="mt-1 flex justify-between text-sm text-clay">
                <span>Tax</span>
                <span>₹{cart.tax.toFixed(2)}</span>
              </div>
              <div className="mt-1 flex justify-between text-sm text-clay">
                <span>Delivery</span>
                <span>{cart.delivery_fee === 0 ? 'Free' : `₹${cart.delivery_fee.toFixed(2)}`}</span>
              </div>
              {cart.subtotal > 0 && cart.subtotal < cart.free_delivery_threshold && (
                <p className="mt-1 text-xs text-cardamom">
                  Add ₹{(cart.free_delivery_threshold - cart.subtotal).toFixed(0)} more for free delivery
                </p>
              )}
              <div className="mt-2 flex justify-between font-display text-lg font-medium">
                <span>Total</span>
                <span>₹{cart.total.toFixed(2)}</span>
              </div>
              <button
                onClick={handleCheckout}
                disabled={cart.items.length === 0 || loading}
                className="mt-4 w-full rounded-full bg-chili py-3 text-sm font-semibold text-white transition hover:bg-chili-dark disabled:cursor-not-allowed disabled:bg-clay-light"
              >
                Checkout
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
