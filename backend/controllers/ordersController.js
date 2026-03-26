const pool = require("../db/connection");

// POST /api/orders
const createOrder = async (req, res) => {
  const client = await pool.connect();
  try {
    const { items, shipping_address } = req.body;
    // items: [{ product_id, quantity }]

    if (!items || items.length === 0)
      return res.status(400).json({ error: "Order must have at least one item" });

    await client.query("BEGIN");

    let total = 0;
    const enrichedItems = [];

    for (const item of items) {
      const productRes = await client.query(
        "SELECT * FROM products WHERE id = $1 AND is_active = TRUE",
        [item.product_id]
      );
      if (productRes.rows.length === 0)
        throw new Error(`Product ${item.product_id} not found`);

      const product = productRes.rows[0];
      if (product.stock < item.quantity)
        throw new Error(`Not enough stock for "${product.name}"`);

      total += product.price * item.quantity;
      enrichedItems.push({ ...item, unit_price: product.price, product });
    }

    const orderRes = await client.query(
      "INSERT INTO orders (user_id, total, shipping_address) VALUES ($1, $2, $3) RETURNING *",
      [req.user.id, total, shipping_address || ""]
    );
    const order = orderRes.rows[0];

    for (const item of enrichedItems) {
      await client.query(
        "INSERT INTO order_items (order_id, product_id, quantity, unit_price) VALUES ($1, $2, $3, $4)",
        [order.id, item.product_id, item.quantity, item.unit_price]
      );
      await client.query(
        "UPDATE products SET stock = stock - $1 WHERE id = $2",
        [item.quantity, item.product_id]
      );
    }

    await client.query("COMMIT");
    res.status(201).json({ order, message: "Order placed successfully" });
  } catch (err) {
    await client.query("ROLLBACK");
    console.error("Create order error:", err);
    res.status(400).json({ error: err.message || "Failed to create order" });
  } finally {
    client.release();
  }
};

// GET /api/orders/my
const getMyOrders = async (req, res) => {
  try {
    const ordersRes = await pool.query(
      "SELECT * FROM orders WHERE user_id = $1 ORDER BY created_at DESC",
      [req.user.id]
    );

    const orders = await Promise.all(
      ordersRes.rows.map(async (order) => {
        const itemsRes = await pool.query(
          `SELECT oi.*, p.name, p.image_url FROM order_items oi
           LEFT JOIN products p ON oi.product_id = p.id
           WHERE oi.order_id = $1`,
          [order.id]
        );
        return { ...order, items: itemsRes.rows };
      })
    );

    res.json(orders);
  } catch (err) {
    res.status(500).json({ error: "Internal server error" });
  }
};

// GET /api/orders  (admin)
const getAllOrders = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT o.*, u.name AS user_name, u.email AS user_email
       FROM orders o LEFT JOIN users u ON o.user_id = u.id
       ORDER BY o.created_at DESC`
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: "Internal server error" });
  }
};

// PATCH /api/orders/:id/status  (admin)
const updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = ["pending", "processing", "shipped", "delivered", "cancelled"];
    if (!validStatuses.includes(status))
      return res.status(400).json({ error: "Invalid status" });

    const result = await pool.query(
      "UPDATE orders SET status = $1 WHERE id = $2 RETURNING *",
      [status, req.params.id]
    );
    if (result.rows.length === 0)
      return res.status(404).json({ error: "Order not found" });

    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: "Internal server error" });
  }
};

module.exports = { createOrder, getMyOrders, getAllOrders, updateOrderStatus };
