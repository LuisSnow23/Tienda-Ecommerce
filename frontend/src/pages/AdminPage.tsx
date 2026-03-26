import { useEffect, useState, useRef } from "react";
import { getProducts, getCategories, createProduct, updateProduct, deleteProduct, getAllOrders, updateOrderStatus } from "../api";
import type { Product, Category, Order } from "../types";

export default function AdminPage() {
  const [tab, setTab] = useState<"products" | "orders">("products");
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Product | null>(null);
  const [form, setForm] = useState({ name: "", description: "", price: "", stock: "", category_id: "" });
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    Promise.all([getProducts({ limit: 100 }), getCategories(), getAllOrders()])
      .then(([pr, cr, or]) => {
        setProducts(pr.data.products);
        setCategories(cr.data);
        setOrders(or.data);
      })
      .finally(() => setLoading(false));
  }, []);

  const resetForm = () => {
    setForm({ name: "", description: "", price: "", stock: "", category_id: "" });
    setEditing(null);
    setImageFile(null);
    setError("");
    if (fileRef.current) fileRef.current.value = "";
  };

  const handleEdit = (p: Product) => {
    setEditing(p);
    setForm({ name: p.name, description: p.description || "", price: String(p.price), stock: String(p.stock), category_id: String(p.category_id || "") });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => { if (v) fd.append(k, v); });
      if (imageFile) fd.append("image", imageFile);

      if (editing) {
        const res = await updateProduct(editing.id, fd);
        setProducts((prev) => prev.map((p) => p.id === editing.id ? res.data : p));
      } else {
        const res = await createProduct(fd);
        setProducts((prev) => [res.data, ...prev]);
      }
      resetForm();
    } catch (err: any) {
      setError(err.response?.data?.error || "Failed to save product");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Delete this product?")) return;
    await deleteProduct(id);
    setProducts((prev) => prev.filter((p) => p.id !== id));
  };

  const handleStatusChange = async (id: number, status: string) => {
    const res = await updateOrderStatus(id, status);
    setOrders((prev) => prev.map((o) => o.id === id ? res.data : o));
  };

  if (loading) return <div className="page loading-page"><div className="spinner" /></div>;

  return (
    <div className="page admin-page">
      <h1 className="page-title">Admin Panel</h1>

      <div className="admin-tabs">
        <button className={`tab-btn ${tab === "products" ? "active" : ""}`} onClick={() => setTab("products")}>Products ({products.length})</button>
        <button className={`tab-btn ${tab === "orders" ? "active" : ""}`} onClick={() => setTab("orders")}>Orders ({orders.length})</button>
      </div>

      {tab === "products" && (
        <div className="admin-layout">
          {/* Form */}
          <div className="admin-form-card">
            <h2>{editing ? "Edit Product" : "New Product"}</h2>
            <form onSubmit={handleSubmit}>
              {error && <p className="form-error">{error}</p>}
              {["name", "description", "price", "stock"].map((field) => (
                <div className="form-group" key={field}>
                  <label>{field.charAt(0).toUpperCase() + field.slice(1)}</label>
                  {field === "description"
                    ? <textarea value={(form as any)[field]} onChange={(e) => setForm({ ...form, [field]: e.target.value })} rows={3} />
                    : <input type={field === "price" || field === "stock" ? "number" : "text"} value={(form as any)[field]} onChange={(e) => setForm({ ...form, [field]: e.target.value })} required={field === "name"} />
                  }
                </div>
              ))}
              <div className="form-group">
                <label>Category</label>
                <select value={form.category_id} onChange={(e) => setForm({ ...form, category_id: e.target.value })}>
                  <option value="">No category</option>
                  {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Image</label>
                <input ref={fileRef} type="file" accept="image/*" onChange={(e) => setImageFile(e.target.files?.[0] || null)} />
              </div>
              <div className="form-actions">
                {editing && <button type="button" className="btn btn-ghost" onClick={resetForm}>Cancel</button>}
                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? "Saving…" : editing ? "Update" : "Create"}</button>
              </div>
            </form>
          </div>

          {/* Table */}
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead><tr><th>Image</th><th>Name</th><th>Price</th><th>Stock</th><th>Category</th><th>Actions</th></tr></thead>
              <tbody>
                {products.map((p) => (
                  <tr key={p.id}>
                    <td><div className="table-img">{p.image_url ? <img src={p.image_url} alt={p.name} /> : "📦"}</div></td>
                    <td>{p.name}</td>
                    <td>${Number(p.price).toFixed(2)}</td>
                    <td>{p.stock}</td>
                    <td>{p.category_name || "—"}</td>
                    <td>
                      <button className="btn btn-ghost btn-sm" onClick={() => handleEdit(p)}>Edit</button>
                      <button className="btn btn-danger btn-sm" onClick={() => handleDelete(p.id)}>Del</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === "orders" && (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead><tr><th>#</th><th>Customer</th><th>Total</th><th>Status</th><th>Date</th></tr></thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id}>
                  <td>#{o.id}</td>
                  <td>{o.user_name || "—"}<br /><small>{o.user_email}</small></td>
                  <td>${Number(o.total).toFixed(2)}</td>
                  <td>
                    <select value={o.status} onChange={(e) => handleStatusChange(o.id, e.target.value)} className="status-select">
                      {["pending","processing","shipped","delivered","cancelled"].map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </td>
                  <td>{new Date(o.created_at).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
