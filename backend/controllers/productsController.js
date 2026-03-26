const pool = require("../db/connection");
const { cloudinary } = require("../db/cloudinary");

// GET /api/products
const getAllProducts = async (req, res) => {
  try {
    const { category, search, min_price, max_price, page = 1, limit = 12 } = req.query;
    const offset = (page - 1) * limit;
    const params = [];
    let where = "WHERE p.is_active = TRUE";

    if (category) {
      params.push(category);
      where += ` AND c.slug = $${params.length}`;
    }
    if (search) {
      params.push(`%${search}%`);
      where += ` AND (p.name ILIKE $${params.length} OR p.description ILIKE $${params.length})`;
    }
    if (min_price) {
      params.push(min_price);
      where += ` AND p.price >= $${params.length}`;
    }
    if (max_price) {
      params.push(max_price);
      where += ` AND p.price <= $${params.length}`;
    }

    const countResult = await pool.query(
      `SELECT COUNT(*) FROM products p LEFT JOIN categories c ON p.category_id = c.id ${where}`,
      params
    );
    const total = parseInt(countResult.rows[0].count);

    params.push(limit, offset);
    const result = await pool.query(
      `SELECT p.*, c.name AS category_name, c.slug AS category_slug
       FROM products p
       LEFT JOIN categories c ON p.category_id = c.id
       ${where}
       ORDER BY p.created_at DESC
       LIMIT $${params.length - 1} OFFSET $${params.length}`,
      params
    );

    res.json({
      products: result.rows,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / limit),
    });
  } catch (err) {
    console.error("Get products error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
};

// GET /api/products/:id
const getProductById = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT p.*, c.name AS category_name, c.slug AS category_slug
       FROM products p
       LEFT JOIN categories c ON p.category_id = c.id
       WHERE p.id = $1`,
      [req.params.id]
    );
    if (result.rows.length === 0)
      return res.status(404).json({ error: "Product not found" });

    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: "Internal server error" });
  }
};

// POST /api/products  (admin)
const createProduct = async (req, res) => {
  try {
    const { name, description, price, stock, category_id } = req.body;

    if (!name || !price)
      return res.status(400).json({ error: "Name and price are required" });

    const image_url = req.file?.path || null;
    const image_public_id = req.file?.filename || null;

    const result = await pool.query(
      `INSERT INTO products (name, description, price, stock, category_id, image_url, image_public_id)
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
      [name, description || "", price, stock || 0, category_id || null, image_url, image_public_id]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error("Create product error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
};

// PUT /api/products/:id  (admin)
const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, price, stock, category_id, is_active } = req.body;

    const existing = await pool.query("SELECT * FROM products WHERE id = $1", [id]);
    if (existing.rows.length === 0)
      return res.status(404).json({ error: "Product not found" });

    const cur = existing.rows[0];
    let image_url = cur.image_url;
    let image_public_id = cur.image_public_id;

    if (req.file) {
      if (cur.image_public_id) await cloudinary.uploader.destroy(cur.image_public_id);
      image_url = req.file.path;
      image_public_id = req.file.filename;
    }

    const result = await pool.query(
      `UPDATE products SET name=$1, description=$2, price=$3, stock=$4,
       category_id=$5, image_url=$6, image_public_id=$7, is_active=$8
       WHERE id=$9 RETURNING *`,
      [
        name ?? cur.name,
        description ?? cur.description,
        price ?? cur.price,
        stock ?? cur.stock,
        category_id !== undefined ? category_id : cur.category_id,
        image_url,
        image_public_id,
        is_active !== undefined ? is_active : cur.is_active,
        id,
      ]
    );

    res.json(result.rows[0]);
  } catch (err) {
    console.error("Update product error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
};

// DELETE /api/products/:id  (admin)
const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const existing = await pool.query("SELECT * FROM products WHERE id = $1", [id]);
    if (existing.rows.length === 0)
      return res.status(404).json({ error: "Product not found" });

    const { image_public_id } = existing.rows[0];
    if (image_public_id) await cloudinary.uploader.destroy(image_public_id);

    await pool.query("DELETE FROM products WHERE id = $1", [id]);
    res.json({ message: "Product deleted" });
  } catch (err) {
    res.status(500).json({ error: "Internal server error" });
  }
};

module.exports = { getAllProducts, getProductById, createProduct, updateProduct, deleteProduct };
