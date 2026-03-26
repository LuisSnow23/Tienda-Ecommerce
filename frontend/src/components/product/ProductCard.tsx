import { Link } from "react-router-dom";
import type { Product } from "../../types";
import { useCart } from "../../store/CartContext";

interface Props { product: Product; }

export default function ProductCard({ product }: Props) {
  const { addItem } = useCart();

  return (
    <div className="product-card">
      <Link to={`/products/${product.id}`} className="product-img-wrap">
        {product.image_url ? (
          <img src={product.image_url} alt={product.name} className="product-img" />
        ) : (
          <div className="product-img-placeholder">📦</div>
        )}
        {product.stock === 0 && <span className="out-of-stock">Out of stock</span>}
      </Link>

      <div className="product-info">
        {product.category_name && (
          <span className="product-category">{product.category_name}</span>
        )}
        <Link to={`/products/${product.id}`}>
          <h3 className="product-name">{product.name}</h3>
        </Link>
        <p className="product-desc">
          {product.description?.slice(0, 80)}{product.description?.length > 80 ? "…" : ""}
        </p>
        <div className="product-footer">
          <span className="product-price">${Number(product.price).toFixed(2)}</span>
          <button
            className="btn btn-primary btn-sm"
            disabled={product.stock === 0}
            onClick={() => addItem(product)}
          >
            Add to cart
          </button>
        </div>
      </div>
    </div>
  );
}
