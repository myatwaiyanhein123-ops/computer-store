import db from "../../lib/db";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).end();
  }

  const { username, password } = req.body;

  const [rows] = await db.query(
    "SELECT * FROM users WHERE username=? AND password=?",
    [username, password]
  );

  if (rows.length > 0) {
    res.status(200).json({
      success: true,
      user: rows[0],
    });
  } else {
    res.status(401).json({
      success: false,
      message: "Invalid login",
    });
  }
}