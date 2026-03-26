import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { getProductById } from "../api";
import { useCart } from "../store/CartContext";
import type { Product } from "../types";

export default function ProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const { addItem } = useCart();

  useEffect(() => {
    if (!id) return;
    getProductById(Number(id))
      .then((r) => setProduct(r.data))
      .catch(() => setProduct(null))
      .finally(() => setLoading(false));
  }, [id]);

  const handleAddToCart = () => {
    if (!product) return;
    addItem(product, qty);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  if (loading) return <div className="page loading-page"><div className="spinner" /></div>;
  if (!product) return (
    <div className="page empty-state">
      <span>😕</span><p>Product not found</p>
      <Link to="/products" className="btn btn-primary">Back to products</Link>
    </div>
  );

  return (
    <div className="page">
      <div className="product-detail">
        <div className="detail-image">
          {product.image_url ? (
            <img src={product.image_url} alt={product.name} />
          ) : (
            <div className="detail-img-placeholder">📦</div>
          )}
        </div>

        <div className="detail-info">
          {product.category_name && (
            <Link to={`/products?category=${product.category_slug}`} className="detail-category">
              {product.category_name}
            </Link>
          )}
          <h1 className="detail-title">{product.name}</h1>
          <p className="detail-price">${Number(product.price).toFixed(2)}</p>
          <p className="detail-desc">{product.description}</p>

          <div className="detail-stock">
            {product.stock > 0
              ? <span className="in-stock">✓ In stock ({product.stock} available)</span>
              : <span className="no-stock">✗ Out of stock</span>}
          </div>

          {product.stock > 0 && (
            <div className="detail-actions">
              <div className="qty-control">
                <button onClick={() => setQty(Math.max(1, qty - 1))}>−</button>
                <span>{qty}</span>
                <button onClick={() => setQty(Math.min(product.stock, qty + 1))}>+</button>
              </div>
              <button className="btn btn-primary btn-lg" onClick={handleAddToCart}>
                {added ? "✓ Added!" : "Add to cart"}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
