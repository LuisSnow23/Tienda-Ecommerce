import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../store/CartContext";
import { useAuth } from "../store/AuthContext";
import { createOrder } from "../api";

export default function CartPage() {
  const { items, removeItem, updateQuantity, clearCart, total, count } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [address, setAddress] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleCheckout = async () => {
    if (!user) return navigate("/login");
    if (!address.trim()) return setError("Please enter a shipping address");
    setLoading(true);
    setError("");
    try {
      await createOrder({
        items: items.map((i) => ({ product_id: i.product.id, quantity: i.quantity })),
        shipping_address: address,
      });
      clearCart();
      navigate("/orders");
    } catch (err: any) {
      setError(err.response?.data?.error || "Failed to place order");
    } finally {
      setLoading(false);
    }
  };

  if (count === 0) return (
    <div className="page empty-state">
      <span>🛒</span>
      <p>Your cart is empty</p>
      <Link to="/products" className="btn btn-primary">Browse products</Link>
    </div>
  );

  return (
    <div className="page">
      <h1 className="page-title">Your Cart</h1>
      <div className="cart-layout">
        <div className="cart-items">
          {items.map(({ product, quantity }) => (
            <div key={product.id} className="cart-item">
              <div className="cart-item-img">
                {product.image_url
                  ? <img src={product.image_url} alt={product.name} />
                  : <span>📦</span>}
              </div>
              <div className="cart-item-info">
                <p className="cart-item-name">{product.name}</p>
                <p className="cart-item-price">${Number(product.price).toFixed(2)}</p>
              </div>
              <div className="qty-control">
                <button onClick={() => updateQuantity(product.id, quantity - 1)}>−</button>
                <span>{quantity}</span>
                <button onClick={() => updateQuantity(product.id, quantity + 1)}>+</button>
              </div>
              <p className="cart-item-subtotal">${(product.price * quantity).toFixed(2)}</p>
              <button className="btn-remove" onClick={() => removeItem(product.id)}>✕</button>
            </div>
          ))}
        </div>

        <div className="cart-summary">
          <h2>Order Summary</h2>
          <div className="summary-row"><span>Subtotal</span><span>${total.toFixed(2)}</span></div>
          <div className="summary-row"><span>Shipping</span><span>{total >= 50 ? "Free" : "$4.99"}</span></div>
          <div className="summary-row total"><span>Total</span><span>${(total >= 50 ? total : total + 4.99).toFixed(2)}</span></div>

          <div className="form-group">
            <label>Shipping address</label>
            <textarea
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="123 Main St, City, State, ZIP"
              rows={3}
            />
          </div>

          {error && <p className="form-error">{error}</p>}

          <button className="btn btn-primary btn-full" onClick={handleCheckout} disabled={loading}>
            {loading ? "Placing order…" : user ? "Place Order" : "Login to checkout"}
          </button>
        </div>
      </div>
    </div>
  );
}
