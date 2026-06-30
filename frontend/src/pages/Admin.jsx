import React, { useEffect, useState } from 'react';
import MenuCard from '../components/MenuCard';
import ItemForm from '../components/ItemForm';
import { menuApi, ordersApi } from '../api/endpoints';

const ORDER_STATUSES = ['pending', 'confirmed', 'preparing', 'out_for_delivery', 'delivered', 'cancelled'];

export default function Admin() {
  const [tab, setTab] = useState('menu');

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <h1 className="font-display text-3xl font-medium">Kitchen admin</h1>

      <div className="mt-6 flex gap-2 border-b border-ink/10">
        {[
          ['menu', 'Menu items'],
          ['orders', 'Orders'],
        ].map(([id, label]) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={[
              'px-4 py-2 text-sm font-medium',
              tab === id ? 'border-b-2 border-ink text-ink' : 'text-clay',
            ].join(' ')}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'menu' ? <MenuAdmin /> : <OrdersAdmin />}
    </div>
  );
}

function MenuAdmin() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);

  const load = () => menuApi.list('All').then(setItems).finally(() => setLoading(false));

  useEffect(() => {
    load();
  }, []);

  const handleSave = async (payload) => {
    if (editing) await menuApi.update(editing.id, payload);
    else await menuApi.create(payload);
    setShowForm(false);
    setEditing(null);
    load();
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Remove this dish from the menu?')) return;
    await menuApi.remove(id);
    load();
  };

  return (
    <div>
      <div className="flex justify-end py-6">
        <button
          onClick={() => {
            setEditing(null);
            setShowForm(true);
          }}
          className="rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-cream hover:bg-ink/85"
        >
          + Add dish
        </button>
      </div>

      {loading ? (
        <p className="text-clay">Loading…</p>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <MenuCard
              key={item.id}
              item={item}
              isStaff
              onEdit={(i) => {
                setEditing(i);
                setShowForm(true);
              }}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}

      {showForm && (
        <ItemForm
          item={editing}
          onSave={handleSave}
          onClose={() => {
            setShowForm(false);
            setEditing(null);
          }}
        />
      )}
    </div>
  );
}

function OrdersAdmin() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => ordersApi.list().then(setOrders).finally(() => setLoading(false));

  useEffect(() => {
    load();
  }, []);

  const handleStatusChange = async (id, status) => {
    await ordersApi.updateStatus(id, status);
    load();
  };

  if (loading) return <p className="py-6 text-clay">Loading…</p>;

  return (
    <div className="py-6">
      {orders.length === 0 ? (
        <p className="text-clay">No orders yet.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-ink/10 text-clay">
                <th className="py-2 pr-4">Order</th>
                <th className="py-2 pr-4">Customer</th>
                <th className="py-2 pr-4">Total</th>
                <th className="py-2 pr-4">Payment</th>
                <th className="py-2 pr-4">Status</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.id} className="border-b border-ink/5">
                  <td className="py-3 pr-4 font-medium">#{order.id.slice(-6).toUpperCase()}</td>
                  <td className="py-3 pr-4">{order.username}</td>
                  <td className="py-3 pr-4">₹{Number(order.total).toFixed(2)}</td>
                  <td className="py-3 pr-4">
                    {order.payment.method} ·{' '}
                    <span className={order.payment.status === 'paid' ? 'text-cardamom' : 'text-chili'}>
                      {order.payment.status}
                    </span>
                  </td>
                  <td className="py-3 pr-4">
                    <select
                      value={order.status}
                      onChange={(e) => handleStatusChange(order.id, e.target.value)}
                      className="input w-auto py-1"
                    >
                      {ORDER_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s.replace('_', ' ')}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
