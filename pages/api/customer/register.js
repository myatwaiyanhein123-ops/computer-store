import db from "../../../lib/db";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ message: "Method not allowed" });
  }

  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return res.json({ message: "Please fill all fields" });
  }

  try {
    // 🔍 check if email exists
    const [existing] = await db.query(
      "SELECT * FROM customers WHERE email = ?",
      [email]
    );

    if (existing.length > 0) {
      return res.json({ message: "Email already exists" });
    }

    // ✅ insert new customer
    const [result] = await db.query(
      "INSERT INTO customers (name, email, password) VALUES (?, ?, ?)",
      [name, email, password]
    );

    res.json({
      message: "Register successful",
      customer: {
        id: result.insertId,
        name,
        email,
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Database error" });
  }
}