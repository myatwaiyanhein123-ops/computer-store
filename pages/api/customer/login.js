//This API is used to: receive email+password,check customer in db,return the customer login result

import db from "../../../lib/db";

export default async function handler(req, res)
//call the API
 {
  try {
    if (req.method !== "POST") {
      return res.status(405).json({ message: "Method not allowed" });
    }

    const { email, password } = req.body;
    //get customer login info form frontend

    if (!email || !password) {
      return res.json({ message: "Please fill all fields" });
    }

    const [rows] = await db.query(
      "SELECT * FROM customers WHERE email = ? AND password = ?",
      [email, password]
    );
    //check the cusstomer login info in our database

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
    //return the customer login info when login successful
    
  } catch (error) {
    console.error("LOGIN ERROR:", error); // 👈 IMPORTANT
    return res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
}