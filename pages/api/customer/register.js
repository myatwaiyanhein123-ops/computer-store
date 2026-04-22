//his API is used to Receive name, email, password,check this user account is already exsit,create new account in database

import db from "../../../lib/db";

export default async function handler(req, res)
//call API
 {
  if (req.method !== "POST") {
    return res.status(405).json({ message: "Method not allowed" });
  }
// POST create new account

  const { name, email, password } = req.body;
//get data form frontend register.js

  if (!name || !email || !password) {
    return res.json({ message: "Please fill all fields" });
  }
//check empyt input

  try {
    // 🔍 check if email exists
    const [existing] = await db.query(
      "SELECT * FROM customers WHERE email = ?",
      [email]
    );
// check the email is existing or not

    if (existing.length > 0) {
      return res.json({ message: "Email already exists" });
    }
// Prevent duplicate accounts

    
    const [result] = await db.query(
      "INSERT INTO customers (name, email, password) VALUES (?, ?, ?)",
      [name, email, password]
    );
//create new customer account

    res.json({
      message: "Register successful",
      customer: {
        id: result.insertId,
        name,
        email,
      },
    });
  //respone to customer create acc successful and save new data in our database
  
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Database error" });
  }
}