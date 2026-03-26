import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../store/AuthContext";
import { useCart } from "../../store/CartContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const { count } = useCart();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="nav-logo">
          <span className="logo-mark">SW</span>
          <span className="logo-name">ShopWave</span>
        </Link>

        <div className="nav-links">
          <Link to="/products" className="nav-link">Products</Link>
          {user?.role === "admin" && (
            <Link to="/admin" className="nav-link nav-admin">Admin</Link>
          )}
        </div>

        <div className="nav-actions">
          <Link to="/cart" className="cart-btn">
            <span>🛒</span>
            {count > 0 && <span className="cart-badge">{count}</span>}
          </Link>

          {user ? (
            <div className="nav-user">
              <span className="nav-username">{user.name.split(" ")[0]}</span>
              <Link to="/orders" className="btn btn-ghost">Orders</Link>
              <button className="btn btn-ghost" onClick={handleLogout}>Logout</button>
            </div>
          ) : (
            <div className="nav-auth">
              <Link to="/login" className="btn btn-ghost">Login</Link>
              <Link to="/register" className="btn btn-primary">Sign up</Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
