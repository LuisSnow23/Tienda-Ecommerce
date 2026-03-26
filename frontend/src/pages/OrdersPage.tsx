import { useEffect, useState } from "react";
import { getMyOrders } from "../api";
import type { Order } from "../types";

const STATUS_COLOR: Record<string, string> = {
  pending: "#f59e0b",
  processing: "#3b82f6",
  shipped: "#8b5cf6",
  delivered: "#22c55e",
  cancelled: "#ef4444",
};

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getMyOrders().then((r) => setOrders(r.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="page loading-page"><div className="spinner" /></div>;

  if (orders.length === 0) return (
    <div className="page empty-state">
      <span>📦</span><p>No orders yet</p>
    </div>
  );

  return (
    <div className="page">
      <h1 className="page-title">My Orders</h1>
      <div className="orders-list">
        {orders.map((order) => (
          <div key={order.id} className="order-card">
            <div className="order-header">
              <div>
                <p className="order-id">Order #{order.id}</p>
                <p className="order-date">{new Date(order.created_at).toLocaleDateString()}</p>
              </div>
              <span className="order-status" style={{ color: STATUS_COLOR[order.status], borderColor: STATUS_COLOR[order.status] + "44", background: STATUS_COLOR[order.status] + "18" }}>
                {order.status}
              </span>
              <p className="order-total">${Number(order.total).toFixed(2)}</p>
            </div>
            {order.items && (
              <div className="order-items">
                {order.items.map((item) => (
                  <div key={item.id} className="order-item">
                    {item.image_url && <img src={item.image_url} alt={item.name} />}
                    <span>{item.name}</span>
                    <span className="order-item-qty">×{item.quantity}</span>
                    <span>${(item.unit_price * item.quantity).toFixed(2)}</span>
                  </div>
                ))}
              </div>
            )}
            {order.shipping_address && (
              <p className="order-address">📍 {order.shipping_address}</p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
