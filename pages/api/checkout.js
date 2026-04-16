import db from "../../lib/db";
import formidable from "formidable";
import fs from "fs";
import path from "path";

export const config = {
  api: {
    bodyParser: false,
  },
};

export default async function handler(req, res) {
  const uploadDir = path.join(process.cwd(), "public/uploads");

  if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
  }

  const form = formidable({
    uploadDir,
    keepExtensions: true,
    filename: (name, ext, part) => {
      const original = part.originalFilename || "";
      const extension = path.extname(original) || ext || ".jpg"; // ✅ FIX EXTENSION
      return Date.now() + extension;
    },
  });

  form.parse(req, async (err, fields, files) => {
    if (err) return res.status(500).json({ error: err.message });

    try {
      const { cart, total, customer_id } = fields;

      if (!cart || !total || !customer_id) {
        return res.status(400).json({ error: "Missing data" });
      }

      const parsedCart = JSON.parse(cart);

      // ✅ HANDLE IMAGE
      let filePath = null;

      if (files.file && files.file[0]) {
        const file = files.file[0];
        const fileName = path.basename(file.filepath);
        filePath = `/uploads/${fileName}`;
      }

      // ✅ INSERT ORDER
      const [result] = await db.query(
        "INSERT INTO orders (total, payment_image, customer_id, status) VALUES (?, ?, ?, ?)",
        [total, filePath, customer_id, "pending"]
      );

      const orderId = result.insertId;

      // ✅ INSERT ITEMS
      for (let item of parsedCart) {
        await db.query(
          "INSERT INTO order_items (order_id, product_id, quantity) VALUES (?, ?, ?)",
          [orderId, item.id, item.quantity]
        );
      }

      // ✅ RESPONSE (FIXED)
      res.status(200).json({
        message: "Payment successful!",
      });

    } catch (error) {
      console.error(error);
      res.status(500).json({
        error: "Checkout failed",
      });
    }
  });
}