import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { getProducts, getCategories } from "../api";
import type { Product, Category } from "../types";
import ProductCard from "../components/product/ProductCard";

export default function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);

  const category = searchParams.get("category") || "";
  const search = searchParams.get("search") || "";
  const page = parseInt(searchParams.get("page") || "1");

  useEffect(() => {
    getCategories().then((r) => setCategories(r.data));
  }, []);

  useEffect(() => {
    setLoading(true);
    const params: Record<string, string | number> = { page, limit: 12 };
    if (category) params.category = category;
    if (search) params.search = search;

    getProducts(params)
      .then((r) => {
        setProducts(r.data.products);
        setTotal(r.data.total);
        setPages(r.data.pages);
      })
      .finally(() => setLoading(false));
  }, [category, search, page]);

  const setParam = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value); else next.delete(key);
    next.delete("page");
    setSearchParams(next);
  };

  return (
    <div className="page products-page">
      <aside className="filters-sidebar">
        <h3 className="filters-title">Filters</h3>

        <div className="filter-group">
          <label className="filter-label">Search</label>
          <input
            className="filter-input"
            placeholder="Search products..."
            defaultValue={search}
            onChange={(e) => setParam("search", e.target.value)}
          />
        </div>

        <div className="filter-group">
          <label className="filter-label">Category</label>
          <button
            className={`filter-chip ${!category ? "active" : ""}`}
            onClick={() => setParam("category", "")}
          >All</button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              className={`filter-chip ${category === cat.slug ? "active" : ""}`}
              onClick={() => setParam("category", cat.slug)}
            >
              {cat.name} <span className="chip-count">{cat.product_count}</span>
            </button>
          ))}
        </div>
      </aside>

      <main className="products-main">
        <div className="products-header">
          <p className="products-count">{total} products</p>
        </div>

        {loading ? (
          <div className="products-grid">
            {[...Array(8)].map((_, i) => <div key={i} className="skeleton-card" />)}
          </div>
        ) : products.length === 0 ? (
          <div className="empty-state">
            <span>😕</span>
            <p>No products found</p>
          </div>
        ) : (
          <div className="products-grid">
            {products.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        )}

        {pages > 1 && (
          <div className="pagination">
            {[...Array(pages)].map((_, i) => (
              <button
                key={i}
                className={`page-btn ${page === i + 1 ? "active" : ""}`}
                onClick={() => {
                  const next = new URLSearchParams(searchParams);
                  next.set("page", String(i + 1));
                  setSearchParams(next);
                }}
              >{i + 1}</button>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
