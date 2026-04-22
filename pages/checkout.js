import { useRouter } from "next/router";
import { useState, useEffect } from "react";

export default function Checkout() {
  const router = useRouter();

  const [cart, setCart] = useState([]);
  const [total, setTotal] = useState(0);
  const [paymentImage, setPaymentImage] = useState(null);
  const [preview, setPreview] = useState(null);
  const [customer, setCustomer] = useState(null);
//in checkout cutomer need to have
//serCustomer mean customer account

  useEffect(() => {
    const savedCart = JSON.parse(localStorage.getItem("cart")) || [];
    const savedCustomer = JSON.parse(localStorage.getItem("customer"));

    if (!savedCustomer) {
      alert("Please login first");
      router.push("/customer-login");
      return;
    }
// if customer want to checkout he/she need to have account

    setCustomer(savedCustomer);
    setCart(savedCart);
// mean get cart+customerorder form localstorage(in our mechine)

    const totalPrice = savedCart.reduce(
      (sum, item) => sum + Number(item.price),
      0
    );
    setTotal(totalPrice);
  }, []);
// calculate total amount total*price

  // ✅ FIXED FUNCTION ONLY
  const handleConfirm = async () => {
    if (!paymentImage) {
      alert("Please upload payment slip");
      return;
    }
//check the customer upload payment ss or not

    const formData = new FormData();
    formData.append("file", paymentImage);
    formData.append("cart", JSON.stringify(cart));
    formData.append("total", total);
    formData.append("customer_id", customer.id);

    const res = await fetch("/api/checkout", {
      method: "POST",
      body: formData,
    });
// sent order+payment ss to our server (database)

    const data = await res.json();

    // ✅ FIX undefined
    alert(data?.message || "Payment successful!");

    localStorage.removeItem("cart");
    router.push("/homepage");
  };
// after customer order clear the cart so he/she can order again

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
          padding: "30px",
          borderRadius: "20px",
          textAlign: "center",
          width: "350px",
          boxShadow: "0 10px 25px rgba(0,0,0,0.5)",
        }}
      >
        <h2 style={{ marginBottom: "5px" }}>💳 Payment</h2>
        <p style={{ color: "#94a3b8" }}>Total: ฿ {total}</p>

        {/* QR */}
        <div
          style={{
            background: "#0f172a",
            padding: "15px",
            borderRadius: "15px",
            margin: "15px 0",
          }}
        >
          <img
            src="/qr.png"
            style={{
              width: "100%",
              borderRadius: "10px",
            }}
          />
        </div>
      
        <p style={{ color: "#94a3b8", marginBottom: "10px" }}>
          Scan QR and upload your payment slip
        </p>

        {/* Upload Button */}
        <label
          style={{
            display: "inline-block",
            padding: "10px 15px",
            background: "#38bdf8",
            borderRadius: "10px",
            cursor: "pointer",
            marginBottom: "10px",
            fontWeight: "bold",
          }}
        >
          📤 Click to Upload Slip
          <input
            type="file"
            hidden
            accept="image/*"
            onChange={(e) => {
              const file = e.target.files[0];
              setPaymentImage(file);
              setPreview(URL.createObjectURL(file));
            }}
          />
        </label>

        {/* File name */}
        {paymentImage && (
          <p style={{ fontSize: "14px", color: "#22c55e" }}>
            ✔ {paymentImage.name}
          </p>
        )}

        {/* Preview */}
        {preview && (
          <img
            src={preview}
            style={{
              width: "100%",
              marginTop: "10px",
              borderRadius: "12px",
              border: "1px solid #334155",
            }}
          />
        )}

        {/* Button */}
        <button
          onClick={handleConfirm}
          style={{
            background: "#22c55e",
            padding: "12px",
            width: "100%",
            border: "none",
            borderRadius: "12px",
            color: "white",
            marginTop: "15px",
            cursor: "pointer",
            fontWeight: "bold",
            fontSize: "16px",
          }}
        >
          Confirm Payment
        </button>
      </div>
    </div>
  );
}