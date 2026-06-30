import React, { useEffect, useState } from 'react';
import { useLocation, useParams } from 'react-router-dom';
import { ordersApi } from '../api/endpoints';

const STEPS = ['confirmed', 'preparing', 'out_for_delivery', 'delivered'];
const STEP_LABEL = {
  confirmed: 'Confirmed',
  preparing: 'Preparing',
  out_for_delivery: 'Out for delivery',
  delivered: 'Delivered',
};

export default function OrderDetail() {
  const { id } = useParams();
  const location = useLocation();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    ordersApi
      .detail(id)
      .then(setOrder)
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <p className="px-6 py-10 text-clay">Loading…</p>;
  if (!order) return <p className="px-6 py-10 text-clay">Order not found.</p>;

  const isCancelled = order.status === 'cancelled';
  const currentStepIndex = STEPS.indexOf(order.status);

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
      {location.state?.justPlaced && (
        <p className="mb-6 rounded-xl bg-cardamom/15 px-4 py-3 text-cardamom">
          Order placed! {order.payment_message}
        </p>
      )}

      <h1 className="font-display text-3xl font-medium">Order #{order.id.slice(-6).toUpperCase()}</h1>
      <p className="text-clay">{new Date(order.created_at).toLocaleString()}</p>

      {!isCancelled && (
        <div className="mt-8 flex items-center">
          {STEPS.map((step, i) => (
            <React.Fragment key={step}>
              <div className="flex flex-col items-center gap-1">
                <div
                  className={[
                    'flex h-8 w-8 items-center justify-center rounded-full text-xs font-semibold',
                    i <= currentStepIndex ? 'bg-cardamom text-white' : 'bg-cream-dim text-clay',
                  ].join(' ')}
                >
                  {i + 1}
                </div>
                <span className="w-20 text-center text-[11px] text-clay">{STEP_LABEL[step]}</span>
              </div>
              {i < STEPS.length - 1 && (
                <div className={`mb-5 h-0.5 flex-1 ${i < currentStepIndex ? 'bg-cardamom' : 'bg-cream-dim'}`} />
              )}
            </React.Fragment>
          ))}
        </div>
      )}

      {isCancelled && (
        <p className="mt-6 rounded-xl bg-chili/10 px-4 py-3 text-chili-dark">This order was cancelled.</p>
      )}

      <div className="ticket-edge relative mt-10 rounded-2xl border border-ink/10 bg-white p-6 pt-7">
        <h2 className="font-display text-lg font-medium">Receipt</h2>
        <ul className="mt-3 space-y-2 text-sm">
          {order.items.map((line, i) => (
            <li key={i} className="flex justify-between">
              <span className="text-clay">
                {line.quantity} × {line.name}
              </span>
              <span>₹{Number(line.line_total).toFixed(2)}</span>
            </li>
          ))}
        </ul>
        <div className="mt-3 space-y-1 border-t border-dashed border-ink/15 pt-3 text-sm text-clay">
          <div className="flex justify-between">
            <span>Subtotal</span>
            <span>₹{Number(order.subtotal).toFixed(2)}</span>
          </div>
          <div className="flex justify-between">
            <span>Tax</span>
            <span>₹{Number(order.tax).toFixed(2)}</span>
          </div>
          <div className="flex justify-between">
            <span>Delivery</span>
            <span>{order.delivery_fee === 0 ? 'Free' : `₹${Number(order.delivery_fee).toFixed(2)}`}</span>
          </div>
        </div>
        <div className="mt-2 flex justify-between border-t border-ink/15 pt-2 font-display text-lg font-medium">
          <span>Total</span>
          <span>₹{Number(order.total).toFixed(2)}</span>
        </div>

        <div className="mt-5 border-t border-ink/10 pt-4 text-sm">
          <p className="font-medium">Delivering to</p>
          <p className="text-clay">
            {order.delivery_address.full_name} · {order.delivery_address.phone}
          </p>
          <p className="text-clay">
            {order.delivery_address.line1}, {order.delivery_address.city} {order.delivery_address.postal_code}
          </p>
        </div>

        <div className="mt-4 flex items-center justify-between text-sm">
          <span className="text-clay">Payment ({order.payment.method.replace('_', ' ')})</span>
          <span
            className={
              order.payment.status === 'paid'
                ? 'font-medium text-cardamom'
                : order.payment.status === 'failed'
                  ? 'font-medium text-chili'
                  : 'font-medium text-clay'
            }
          >
            {order.payment.status}
          </span>
        </div>
      </div>
    </div>
  );
}
