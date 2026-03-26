import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getProducts, getCategories } from "../api";
import type { Product, Category } from "../types";
import ProductCard from "../components/product/ProductCard";

export default function HomePage() {
  const [featured, setFeatured] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([getProducts({ limit: 8 }), getCategories()])
      .then(([productsRes, catRes]) => {
        setFeatured(productsRes.data.products);
        setCategories(catRes.data);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="page">
      {/* Hero */}
      <section className="hero">
        <div className="hero-content">
          <p className="hero-eyebrow">New arrivals 2024</p>
          <h1 className="hero-title">Shop the<br />wave of style</h1>
          <p className="hero-sub">Curated products for modern living. Free shipping on orders over $50.</p>
          <Link to="/products" className="btn btn-primary btn-lg">Browse all products</Link>
        </div>
        <div className="hero-visual">
          <div className="hero-blob" />
          <span className="hero-emoji">🛍️</span>
        </div>
      </section>

      {/* Categories */}
      <section className="section">
        <h2 className="section-title">Shop by category</h2>
        <div className="categories-grid">
          {categories.map((cat) => (
            <Link key={cat.id} to={`/products?category=${cat.slug}`} className="category-chip">
              {cat.name}
              <span className="chip-count">{cat.product_count}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured products */}
      <section className="section">
        <div className="section-header">
          <h2 className="section-title">Featured products</h2>
          <Link to="/products" className="section-link">View all →</Link>
        </div>
        {loading ? (
          <div className="loading-grid">
            {[...Array(4)].map((_, i) => <div key={i} className="skeleton-card" />)}
          </div>
        ) : (
          <div className="products-grid">
            {featured.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        )}
      </section>
    </div>
  );
}
