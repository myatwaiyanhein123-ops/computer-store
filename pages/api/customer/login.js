import db from "../../../lib/db";

export default async function handler(req, res) {
  try {
    if (req.method !== "POST") {
      return res.status(405).json({ message: "Method not allowed" });
    }

    const { email, password } = req.body;

    if (!email || !password) {
      return res.json({ message: "Please fill all fields" });
    }

    // ✅ FIX: use db.query safely
    const [rows] = await db.query(
      "SELECT * FROM customers WHERE email = ? AND password = ?",
      [email, password]
    );

    if (!rows || rows.length === 0) {
      return res.json({ message: "Invalid email or password" });
    }

    const customer = rows[0];

    return res.json({
      message: "Login successful",
      customer: {
        id: customer.id,
        name: customer.name,
        email: customer.email,
      },
    });

  } catch (error) {
    console.error("LOGIN ERROR:", error); // 👈 IMPORTANT
    return res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
}