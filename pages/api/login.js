//This API handles user login authentication
import db from "../../lib/db";
// connect to database

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).end();
  }
// request the authentication customer infomation login 

  const { username, password } = req.body;
//Get login data sent from frontend by customer

  const [rows] = await db.query(
    "SELECT * FROM users WHERE username=? AND password=?",
    [username, password]
  );
// check the customer account exist or not

  if (rows.length > 0) {
    res.status(200).json({
      success: true,
      user: rows[0],
    });
  //found successful loing

  } else {
    res.status(401).json({
      success: false,
      message: "Invalid login",
    });
  }
  //not found fail login
}