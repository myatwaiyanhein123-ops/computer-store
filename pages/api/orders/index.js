import db from "../../../lib/db";

export default async function handler(req, res) {
  try {
    // 🔥 GET ORDERS + ITEMS
    if (req.method === "GET") {
      const [orders] = await db.query(`
        SELECT 
          orders.id,
          orders.total,
          orders.payment_image,
          orders.created_at,
          orders.status,
          customers.name AS customer_name
        FROM orders
        LEFT JOIN customers ON orders.customer_id = customers.id
        ORDER BY orders.id DESC
      `);

      for (let order of orders) {
        const [items] = await db.query(`
          SELECT 
            products.name,
            order_items.quantity
          FROM order_items
          JOIN products ON order_items.product_id = products.id
          WHERE order_items.order_id = ?
        `, [order.id]);

        order.items = items;
      }

      return res.status(200).json(orders);
    }

    // 🔥 UPDATE STATUS
    if (req.method === "PUT") {
      const { id, status } = req.body;

      await db.query(
        "UPDATE orders SET status = ? WHERE id = ?",
        [status, id]
      );

      return res.status(200).json({ message: "Status updated!" });
    }

    // ❌ DELETE ORDER (🔥 THIS FIXES YOUR PROBLEM)
    if (req.method === "DELETE") {
      const { id } = req.body;

      // delete order items first (IMPORTANT)
      await db.query(
        "DELETE FROM order_items WHERE order_id = ?",
        [id]
      );

      // delete order
      await db.query(
        "DELETE FROM orders WHERE id = ?",
        [id]
      );

      return res.status(200).json({ message: "Order deleted!" });
    }

    // ❗ fallback (IMPORTANT to avoid your previous error)
    return res.status(405).json({ message: "Method not allowed" });

  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Database error" });
  }
}