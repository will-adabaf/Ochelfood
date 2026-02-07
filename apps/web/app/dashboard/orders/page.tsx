'use client';

import { useMemo, useState } from 'react';
import { useAuth } from '@/lib/auth';
import { useUserProfile, useStoreByOwner, useOrders } from '@/lib/firestore';
import { updateOrderStatus } from '@/lib/orders';

const statuses = ['received', 'accepted', 'preparing', 'out_for_delivery', 'delivered', 'cancelled'];

export default function DashboardOrdersPage() {
  const { user } = useAuth();
  const { profile } = useUserProfile(user?.uid);
  const { store } = useStoreByOwner(user?.uid);
  const isAdmin = profile?.role === 'admin';
  const { orders } = useOrders(user?.uid, store?.id, isAdmin);
  const [updating, setUpdating] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<Record<string, boolean>>({});
  const [bulkUpdating, setBulkUpdating] = useState(false);
  const [showSelectedOnly, setShowSelectedOnly] = useState(false);

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      if (statusFilter !== 'all' && order.status !== statusFilter) return false;
      if (query && !order.id.toLowerCase().includes(query.toLowerCase())) return false;
      if (showSelectedOnly && !selected[order.id]) return false;
      return true;
    });
  }, [orders, statusFilter, query, showSelectedOnly, selected]);

  const changeStatus = async (orderId: string, newStatus: string) => {
    setUpdating(orderId);
    try {
      await updateOrderStatus(orderId, newStatus);
    } finally {
      setUpdating('');
    }
  };

  const toggleSelected = (orderId: string) => {
    setSelected((prev) => ({ ...prev, [orderId]: !prev[orderId] }));
  };

  const selectedIds = useMemo(
    () => Object.entries(selected).filter(([, v]) => v).map(([k]) => k),
    [selected]
  );

  const allVisibleSelected = useMemo(() => {
    if (filteredOrders.length === 0) return false;
    return filteredOrders.every((order) => selected[order.id]);
  }, [filteredOrders, selected]);

  const toggleSelectAllVisible = () => {
    if (filteredOrders.length === 0) return;
    if (allVisibleSelected) {
      setSelected((prev) => {
        const next = { ...prev };
        filteredOrders.forEach((order) => {
          delete next[order.id];
        });
        return next;
      });
    } else {
      setSelected((prev) => {
        const next = { ...prev };
        filteredOrders.forEach((order) => {
          next[order.id] = true;
        });
        return next;
      });
    }
  };

  const bulkUpdate = async (newStatus: string) => {
    if (selectedIds.length === 0) return;
    setBulkUpdating(true);
    try {
      await Promise.all(selectedIds.map((id) => updateOrderStatus(id, newStatus)));
      setSelected({});
    } finally {
      setBulkUpdating(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-[var(--font-display)]">Orders</h1>
          <p className="text-sm text-[var(--muted)]">Manage incoming orders for your storefront.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={toggleSelectAllVisible}
            disabled={filteredOrders.length === 0}
            className="rounded-full border border-[var(--stroke)] px-4 py-2 text-sm disabled:opacity-50"
          >
            {allVisibleSelected ? 'Clear selection' : 'Select all'}
          </button>
          <button
            onClick={() => setShowSelectedOnly((prev) => !prev)}
            className={`rounded-full border border-[var(--stroke)] px-4 py-2 text-sm ${showSelectedOnly ? 'bg-[var(--bg-2)]' : ''}`}
          >
            {showSelectedOnly ? 'Showing selected' : 'Only show selected'}
          </button>
          <button
            onClick={() => bulkUpdate('accepted')}
            disabled={bulkUpdating || selectedIds.length === 0}
            className="rounded-full border border-[var(--stroke)] px-4 py-2 text-sm disabled:opacity-50"
          >
            Accept selected
          </button>
          <button
            onClick={() => bulkUpdate('preparing')}
            disabled={bulkUpdating || selectedIds.length === 0}
            className="rounded-full border border-[var(--stroke)] px-4 py-2 text-sm disabled:opacity-50"
          >
            Prep selected
          </button>
          <button
            onClick={() => bulkUpdate('out_for_delivery')}
            disabled={bulkUpdating || selectedIds.length === 0}
            className="rounded-full border border-[var(--stroke)] px-4 py-2 text-sm disabled:opacity-50"
          >
            Out selected
          </button>
          <button
            onClick={() => bulkUpdate('delivered')}
            disabled={bulkUpdating || selectedIds.length === 0}
            className="rounded-full border border-[var(--stroke)] px-4 py-2 text-sm disabled:opacity-50"
          >
            Delivered selected
          </button>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by order ID"
            className="rounded-full border border-[var(--stroke)] px-4 py-2 text-sm"
          />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-full border border-[var(--stroke)] px-4 py-2 text-sm"
          >
            <option value="all">All statuses</option>
            {statuses.map((status) => (
              <option key={status} value={status}>{status}</option>
            ))}
          </select>
        </div>
      </div>
      <div className="space-y-4">
        {filteredOrders.length === 0 ? (
          <p className="text-sm text-[var(--muted)]">No orders yet.</p>
        ) : null}
        {filteredOrders.map((order) => (
          <div key={order.id} className="rounded-2xl bg-white/80 border border-[var(--stroke)] p-4">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={!!selected[order.id]}
                    onChange={() => toggleSelected(order.id)}
                  />
                  <p className="font-semibold">Order #{order.id.slice(0, 6).toUpperCase()}</p>
                </div>
                <p className="text-sm text-[var(--muted)]">{order.deliveryAddress}</p>
                <div className="flex flex-wrap gap-2 mt-2 text-xs text-[var(--muted)]">
                  <span className="rounded-full bg-[var(--bg-2)] px-2 py-1">{order.customerPhone}</span>
                  <span className="rounded-full bg-[var(--bg-2)] px-2 py-1">Items: {order.items.length}</span>
                  <span className="rounded-full bg-[var(--bg-2)] px-2 py-1">Status: {order.status}</span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <div className="hidden lg:flex items-center gap-1">
                  {['accepted', 'preparing', 'out_for_delivery', 'delivered'].map((status) => (
                    <button
                      key={status}
                      onClick={() => changeStatus(order.id, status)}
                      disabled={updating === order.id}
                      className="rounded-full border border-[var(--stroke)] px-3 py-1 text-xs disabled:opacity-50"
                    >
                      {status === 'out_for_delivery' ? 'Out' : status === 'preparing' ? 'Prep' : status === 'accepted' ? 'Accept' : 'Delivered'}
                    </button>
                  ))}
                </div>
                <select
                  value={order.status}
                  onChange={(e) => changeStatus(order.id, e.target.value)}
                  className="rounded-full border border-[var(--stroke)] px-3 py-2 text-sm"
                  disabled={updating === order.id}
                >
                  {statuses.map((status) => (
                    <option key={status} value={status}>{status}</option>
                  ))}
                </select>
                <span className="text-sm font-semibold">${order.pricing.total.toFixed(2)}</span>
                <button
                  onClick={() => setExpanded((prev) => ({ ...prev, [order.id]: !prev[order.id] }))}
                  className="text-xs text-[var(--muted)] underline"
                >
                  {expanded[order.id] ? 'Hide' : 'View'} details
                </button>
              </div>
            </div>
            {expanded[order.id] ? (
              <div className="mt-4 rounded-xl bg-white border border-[var(--stroke)] p-4">
                <div className="grid gap-3 md:grid-cols-2">
                  <div>
                    <p className="text-xs uppercase tracking-[0.2em] text-[var(--muted)]">Customer</p>
                    <p className="text-sm">{order.customerPhone}</p>
                    <p className="text-sm text-[var(--muted)]">{order.deliveryAddress}</p>
                    {order.notes ? <p className="text-sm text-[var(--muted)]">Notes: {order.notes}</p> : null}
                  </div>
                  <div>
                    <p className="text-xs uppercase tracking-[0.2em] text-[var(--muted)]">Pricing</p>
                    <div className="text-sm text-[var(--muted)] space-y-1">
                      <p>Subtotal: ${order.pricing.subtotal.toFixed(2)}</p>
                      <p>Discount: -${order.pricing.discount.toFixed(2)}</p>
                      <p>Delivery: ${order.pricing.deliveryFee.toFixed(2)}</p>
                      <p className="font-semibold text-[var(--ink)]">Total: ${order.pricing.total.toFixed(2)}</p>
                    </div>
                  </div>
                </div>
                <div className="mt-4">
                  <p className="text-xs uppercase tracking-[0.2em] text-[var(--muted)]">Items</p>
                  <div className="mt-2 space-y-2 text-sm">
                    {order.items.map((item) => (
                      <div key={item.productId} className="flex items-center justify-between">
                        <span>{item.nameSnapshot} × {item.qty}</span>
                        <span>${(item.priceSnapshot * item.qty).toFixed(2)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : null}
          </div>
        ))}
      </div>
    </div>
  );
}
