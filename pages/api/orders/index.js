//This API manages orders system Get all orders + items form db,update order status,delete order

import db from "../../../lib/db";

export default async function handler(req, res) {
  try {
    // 🔥 GET ORDERS + ITEMS
    if (req.method === "GET")
      //get all orders
      {
      const [orders] = await db.query(`
        SELECT 
          orders.id,
          orders.total,
          orders.payment_image AS paymentImage,
          orders.created_at,
          orders.status,
          customers.name AS customer_name
        FROM orders
        LEFT JOIN customers ON orders.customer_id = customers.id
        ORDER BY orders.id DESC
      `);
        //get order form db ,join wiht customer table to get customer name, and show latest order first

      for (let order of orders) {
        const [items] = await db.query(`
          SELECT 
            products.name,
            order_items.quantity
          FROM order_items
          JOIN products ON order_items.product_id = products.id
          WHERE order_items.order_id = ?
        `, [order.id]);
      
        //get item form the order and then join the product

        order.items = items;
        //and then attach item to order

      }

      return res.status(200).json(orders);
    }

   
    if (req.method === "PUT") {
      const { id, status } = req.body;

      await db.query(
        "UPDATE orders SET status = ? WHERE id = ?",
        [status, id]
      );
      // update order status
      return res.status(200).json({ message: "Status updated!" });
    }

    
    if (req.method === "DELETE") {
      const { id } = req.body;

      
      await db.query(
        "DELETE FROM order_items WHERE order_id = ?",
        [id]
      );
      // delete order items first (IMPORTANT)
     
      await db.query(
        "DELETE FROM orders WHERE id = ?",
        [id]
      );
       // waiting and delete order

      return res.status(200).json({ message: "Order deleted!" });
    }

    // fallback (IMPORTANT to avoid your previous error)
    return res.status(405).json({ message: "Method not allowed" });

  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Database error" });
  }
}