import { useState } from "react";
import { useRouter } from "next/router";

export default function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  //store user input 
  const router = useRouter();

  const handleLogin = async () => {
    if (!username || !password) {
      alert("Please fill all fields");
      return;
    }
// run the program and check the username and password is empty or not if emput show message

    const res = await fetch("/api/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ username, password }),
    });
// send login data to backend(database) and POST request authentication

    const data = await res.json();

    if (data.success) {
      localStorage.setItem("user", JSON.stringify(data.user));
// stringify mean can store login info in website local

      if (data.user.role === "admin") {
        router.push("/admin");
      } else {
        router.push("/homepage");
      }
  //if login info is admin go to admin page if customer info go to homepage

    } else {
      alert("Login failed");
    }
  };
// if login info wrong some message

  return (
    <div style={container}>
      <div style={card}>
        <h2 style={{ marginBottom: "5px" }}>🔐 Admin Login</h2>
        <p style={{ color: "#94a3b8", fontSize: "14px" }}>
          Enter admin credentials
        </p>

        {/* USERNAME */}
        <input
          placeholder="Enter username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          style={input}
        />

        {/* PASSWORD */}
        <input
          type="password"
          placeholder="Enter password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          style={input}
        />

        {/* BUTTON */}
        <button onClick={handleLogin} style={button}>
          Login
        </button>
      </div>
    </div>
  );
}

/* 🎨 STYLES */

const container = {
  background: "#0f172a",
  minHeight: "100vh",
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
};

const card = {
  background: "#1e293b",
  padding: "30px",
  borderRadius: "20px",
  width: "340px",
  textAlign: "center",
  boxShadow: "0 10px 30px rgba(0,0,0,0.6)",
  color: "white",
};

const input = {
  width: "100%",
  padding: "12px",
  marginTop: "12px",
  borderRadius: "10px",
  border: "1px solid #334155",
  background: "#0f172a",
  color: "white",
  outline: "none",
};

const button = {
  marginTop: "18px",
  width: "100%",
  padding: "12px",
  background: "#22c55e",
  border: "none",
  borderRadius: "12px",
  color: "white",
  fontWeight: "bold",
  cursor: "pointer",
};