import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ordersApi } from '../api/endpoints';

const STATUS_STYLES = {
  pending: 'bg-clay-light text-ink',
  confirmed: 'bg-saffron/20 text-saffron-dark',
  preparing: 'bg-saffron/30 text-ink',
  out_for_delivery: 'bg-cardamom/20 text-cardamom',
  delivered: 'bg-cardamom text-white',
  cancelled: 'bg-chili/15 text-chili-dark',
};

const STATUS_LABEL = {
  pending: 'Pending',
  confirmed: 'Confirmed',
  preparing: 'Preparing',
  out_for_delivery: 'Out for delivery',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
};

export default function OrderHistory() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    ordersApi
      .list()
      .then(setOrders)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <h1 className="font-display text-3xl font-medium">Your orders</h1>

      {loading ? (
        <p className="mt-8 text-clay">Loading…</p>
      ) : orders.length === 0 ? (
        <p className="mt-8 text-clay">No orders yet. Once you check out, they'll show up here.</p>
      ) : (
        <ul className="mt-8 space-y-3">
          {orders.map((order) => (
            <li key={order.id}>
              <Link
                to={`/orders/${order.id}`}
                className="ticket-edge relative flex items-center justify-between rounded-xl border border-ink/10 bg-white px-5 py-4 pt-5 transition hover:shadow-md"
              >
                <div>
                  <p className="font-medium">Order #{order.id.slice(-6).toUpperCase()}</p>
                  <p className="text-sm text-clay">
                    {new Date(order.created_at).toLocaleString()} · {order.items.length} item
                    {order.items.length !== 1 ? 's' : ''}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-display font-medium">₹{Number(order.total).toFixed(2)}</p>
                  <span
                    className={`mt-1 inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${STATUS_STYLES[order.status] || ''}`}
                  >
                    {STATUS_LABEL[order.status] || order.status}
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
