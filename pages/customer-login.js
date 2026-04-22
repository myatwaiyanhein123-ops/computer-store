import { useState } from "react";
import { useRouter } from "next/router";

export default function CustomerLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
// user input username and password

  const router = useRouter();

  const handleLogin = async () => {
    if (!email || !password) {
      alert("Please enter email and password");
      return;
    }
// check email and password empyt

    const res = await fetch("/api/customer/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email, password }),
    });
// send email+password to backend page 
// method post mean login request form our backend

    const data = await res.json();

    if (data.customer) {
      localStorage.setItem("customer", JSON.stringify(data.customer));
      router.push("/homepage");
    } else {
      alert(data.message);
    }
  };
//mean backend will reture it correct eamil and password login successful
//stringify mean we can save our account in web broswer the customer can decide to save or not

  return (
    <div
      style={{
        background: "#0f172a",
        minHeight: "100vh",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        color: "white",
      }}
    >
      <div
        style={{
          background: "#1e293b",
          padding: "40px",
          borderRadius: "15px",
          width: "350px",
          boxShadow: "0 0 20px rgba(0,0,0,0.5)",
        }}
      >
        <h2 style={{ textAlign: "center", marginBottom: "20px" }}>
          👤 Customer Login
        </h2>

        {/* EMAIL */}
        <input
          type="email"
          placeholder="Enter your email"
          autoComplete="off" // ❌ no autofill
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          style={{
            width: "100%",
            padding: "10px",
            marginBottom: "15px",
            borderRadius: "6px",
            border: "none",
            outline: "none",
          }}
        />

        {/* PASSWORD */}
        <input
          type="password"
          placeholder="Enter your password"
          autoComplete="new-password" // ❌ no autofill
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          style={{
            width: "100%",
            padding: "10px",
            marginBottom: "20px",
            borderRadius: "6px",
            border: "none",
            outline: "none",
          }}
        />

        {/* LOGIN BUTTON */}
        <button
          onClick={handleLogin}
          style={{
            width: "100%",
            padding: "10px",
            background: "#38bdf8",
            border: "none",
            borderRadius: "8px",
            color: "white",
            cursor: "pointer",
            fontWeight: "bold",
          }}
        >
          Login
        </button>

        {/* REGISTER LINK */}
        <p style={{ marginTop: "15px", textAlign: "center", color: "#94a3b8" }}>
          Don’t have an account?{" "}
          <span
            onClick={() => router.push("/register")}
            style={{ color: "#22c55e", cursor: "pointer" }}
          >
            Register
          </span>
        </p>
      </div>
    </div>
  );
}