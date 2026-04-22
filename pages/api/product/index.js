//his API manages products db,GRUP operation

import db from "../../../lib/db";
import fs from "fs";
import path from "path";

export default async function handler(req, res) {
  try {
    // GET
    if (req.method === "GET") {
      const [rows] = await db.query("SELECT * FROM products");
      return res.status(200).json(rows);
    }

    // INSERT
    if (req.method === "POST") {
      const { name, price, stock, category, image } = req.body;

      await db.query(
        "INSERT INTO products (name, price, stock, category, image) VALUES (?, ?, ?, ?, ?)",
        [name, price, stock, category, image]
      );

      return res.status(200).json({ message: "Added!" });
    }

    // UPDATE + DELETE 
    if (req.method === "PUT") {
      const { id, name, price, stock, category, image } = req.body;

    
      const [rows] = await db.query(
        "SELECT image FROM products WHERE id = ?",
        [id]
      );

      const oldImage = rows[0]?.image;
        // get old image
     
      if (oldImage && oldImage !== image) {
        const filePath = path.join(
          process.cwd(),
          "public",
          oldImage.replace("/uploads/", "uploads/")
        );

        if (fs.existsSync(filePath)) {
          fs.unlinkSync(filePath);
        }
        //delete old iamge
      }

      await db.query(
        "UPDATE products SET name=?, price=?, stock=?, category=?, image=? WHERE id=?",
        [name, price, stock, category, image, id]
      );

      return res.status(200).json({ message: "Updated!" });
    }
    //update product

    // DELETE
    if (req.method === "DELETE") {
      const { id } = req.body;

    
      const [rows] = await db.query(
        "SELECT image FROM products WHERE id = ?",
        [id]
      );

      const image = rows[0]?.image;

      if (image) {
        const filePath = path.join(
          process.cwd(),
          "public",
          image.replace("/uploads/", "uploads/")
        );

        if (fs.existsSync(filePath)) {
          fs.unlinkSync(filePath);
        }
        // also delete image form our upblic/updata data
      }

      await db.query("DELETE FROM products WHERE id = ?", [id]);

      return res.status(200).json({ message: "Deleted!" });
    }

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Database error" });
  }
}