// This API handles checkout + payment upload

import db from "../../lib/db";
import formidable from "formidable";
import fs from "fs";
import path from "path";
//db connect to database
//formidable handle file upload ss
//fs file system
//path handle file path in customer device

export const config = {
  api: {
    bodyParser: false,
  },
};
// badyParse flase? beacuase we need raw data from customer (ss payment)

export default async function handler(req, res) {
  const uploadDir = path.join(process.cwd(), "public/uploads");

  if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
  }
//to crate public/uploads to upload the image data

  const form = formidable({
    uploadDir,
    keepExtensions: true,
    filename: (name, ext, part) => {
      const original = part.originalFilename || "";
      const extension = path.extname(original) || ext || ".jpg"; // ✅ FIX EXTENSION
      return Date.now() + extension;
    },
  });
// save the image file in jpg/png only 
// Prevent duplicate names

  form.parse(req, async (err, fields, files) => {
    if (err) return res.status(500).json({ error: err.message });
// checking the erquire database fomr cart(order/totalpayemnt)

    try {
      const { cart, total, customer_id } = fields;

      if (!cart || !total || !customer_id) {
        return res.status(400).json({ error: "Missing data" });
      }

      const parsedCart = JSON.parse(cart);
      //Convert string → array

      
      let filePath = null;

      if (files.file && files.file[0]) {
        const file = files.file[0];
        const fileName = path.basename(file.filepath);
        filePath = `/uploads/${fileName}`;
      }
      // handle image upload the payment ss and save to database

      
      const [result] = await db.query(
        "INSERT INTO orders (total, payment_image, customer_id, status) VALUES (?, ?, ?, ?)",
        [total, filePath, customer_id, "pending"]
      );
      // createing new order database and the state is pending (beacause the admin need to comfirm the order)

      const orderId = result.insertId;
      // create new orderID

      
      for (let item of parsedCart) {
        await db.query(
          "INSERT INTO order_items (order_id, product_id, quantity) VALUES (?, ?, ?)",
          [orderId, item.id, item.quantity]
        );
      }
      //Loop the customer cart and save the customer each item order in our order databaes

      
      res.status(200).json({
        message: "Payment successful!",
      });
      // after all that send message the customer payment successful or smt

    } catch (error) {
      console.error(error);
      res.status(500).json({
        error: "Checkout failed",
      });
    }
    // catch the error if the upload image is wrong
  });
}