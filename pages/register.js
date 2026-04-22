import { useState } from "react";
import { useRouter } from "next/router";

export default function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
// store user input in form

  const router = useRouter();
// use for chagen the source after customer register account

  const handleRegister = async () => {
    if (!name || !email || !password) {
      alert("Please fill all fields");
      return;
    }
// run the program and check the name/email/password are empty or not

    const res = await fetch("/api/customer/register", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ name, email, password }),
    });
//POST create new user account in our database and send the infomation to the backend

    const data = await res.json();
// and then wait for the respone after create the account

    if (data.customer) {
      localStorage.setItem("customer", JSON.stringify(data.customer));
      router.push("/homepage");
// if account create successful route to the homepage

    } else {
      alert(data.message);
    }
  };
// if fail show message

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
          📝 Register
        </h2>

        {/* NAME */}
        <input
          type="text"
          placeholder="Enter your name"
          autoComplete="off"
          value={name}
          onChange={(e) => setName(e.target.value)}
          style={{
            width: "100%",
            padding: "10px",
            marginBottom: "15px",
            borderRadius: "6px",
            border: "none",
            outline: "none",
          }}
        />

        {/* EMAIL */}
        <input
          type="email"
          placeholder="Enter your email"
          autoComplete="off"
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
          autoComplete="new-password"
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

        {/* BUTTON */}
        <button
          onClick={handleRegister}
          style={{
            width: "100%",
            padding: "10px",
            background: "#22c55e",
            border: "none",
            borderRadius: "8px",
            color: "white",
            cursor: "pointer",
            fontWeight: "bold",
          }}
        >
          Register
        </button>

        {/* LOGIN LINK */}
        <p style={{ marginTop: "15px", textAlign: "center", color: "#94a3b8" }}>
          Already have an account?{" "}
          <span
            onClick={() => router.push("/customer-login")}
            style={{ color: "#38bdf8", cursor: "pointer" }}
          >
            Login
          </span>
        </p>
      </div>
    </div>
  );
}