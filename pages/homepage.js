import { useEffect, useState } from "react";
import { useRouter } from "next/router";

export default function Homepage() {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [customer, setCustomer] = useState(null);
//get product form api/card/cutomerinfo

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [showAbout, setShowAbout] = useState(false);
//seach data by dropdown category

  const [notification, setNotification] = useState("");

  // 🔔 NEW
  const [notifications, setNotifications] = useState([]);
  const [showBell, setShowBell] = useState(false);

  const router = useRouter();

  useEffect(() => {
    fetch("/api/product")
      .then((res) => res.json())
      .then((data) => setProducts(data));
// get product form backend database

    const savedCart = JSON.parse(localStorage.getItem("cart")) || [];
    setCart(savedCart);

// load the customer card form local store(browser)

    const savedCustomer = JSON.parse(localStorage.getItem("customer"));
// get customer name form login

    if (savedCustomer) {
      setCustomer(savedCustomer);
fetch(`/api/notifications?userId=${savedCustomer.id}`)
  .then((res) => {
    if (!res.ok) return [];
    return res.json();
  })
  .then((data) => setNotifications(data))
  .catch(() => setNotifications([]));
    }
  }, []);

  const addToCart = (product) => {
    const newCart = [...cart, product];
    setCart(newCart);
    localStorage.setItem("cart", JSON.stringify(newCart));

    setNotification(`${product.name} added to cart`);
    setTimeout(() => setNotification(""), 3000);
  };
// add item to cart
// and then save to local storage
// send noti too what customer just added to their card

  const removeFromCart = (index) => {
    const newCart = [...cart];
    newCart.splice(index, 1);
    setCart(newCart);
    localStorage.setItem("cart", JSON.stringify(newCart));
  };
// remove the item in cart if the customer dont want to buy anymore
// index 1 mean they need to remove 1 by 1 cant remove it all at the same time

  const handleCheckout = () => {
    const customer = JSON.parse(localStorage.getItem("customer"));

    if (!customer) {
      alert("Please login as customer before checkout");
      router.push("/customer-login");
      return;
    }
// eheck the customer login or not if not they need to login

    if (cart.length === 0) {
      alert("Cart is empty");
      return;
    }
// check the cart is empty 

    localStorage.setItem("cart", JSON.stringify(cart));
    router.push("/checkout");
  };
// after put item in the cart push ot checkout page

  const total = cart.reduce((sum, item) => sum + Number(item.price), 0);
// sum all the total pirce

  return (
    <div style={{ background: "#0f172a", minHeight: "100vh", padding: "20px", color: "white" }}>

      {/* 🔔 SLIDE NOTIFICATION */}
      {notification && (
        <div style={{
          position: "fixed",
          top: "20px",
          right: "20px",
          background: "#22c55e",
          color: "white",
          padding: "15px 25px",
          borderRadius: "10px",
          fontWeight: "bold",
          boxShadow: "0 5px 20px rgba(0,0,0,0.4)",
          zIndex: 9999
        }}>
          🛒 {notification}
        </div>
      )}

      {/* 🔔 BELL ICON */}
      {customer && (
        <div style={{ position: "absolute", top: "20px", left: "20px" }}>
          <div
            onClick={() => setShowBell(!showBell)}
            style={{
              cursor: "pointer",
              fontSize: "24px",
              position: "relative"
            }}
          >
            🔔

            {notifications.length > 0 && (
              <span style={{
                position: "absolute",
                top: "-5px",
                right: "-5px",
                background: "red",
                borderRadius: "50%",
                padding: "2px 6px",
                fontSize: "12px"
              }}>
                {notifications.length}
              </span>
            )}
          </div>

          {showBell && (
            <div style={{
              position: "absolute",
              right: 0,
              marginTop: "10px",
              background: "#1e293b",
              padding: "10px",
              borderRadius: "10px",
              width: "300px",
              maxHeight: "300px",
              overflowY: "auto",
              boxShadow: "0 5px 20px rgba(0,0,0,0.5)"
            }}>
              <h4>Notifications</h4>

              {notifications.length === 0 && <p>No notifications</p>}

              {notifications.map((n) => (
                <div key={n.id} style={{
                  background: "#334155",
                  padding: "8px",
                  marginBottom: "8px",
                  borderRadius: "6px",
                  fontSize: "13px"
                }}>
                  {n.message}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TOP BAR */}
      <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px", marginBottom: "10px" }}>
        <button onClick={() => setShowAbout(true)} style={btn("#6366f1")}>ℹ️ About</button>

        {customer ? (
          <>
            <span style={{ color: "#38bdf8", fontWeight: "bold" }}>
              👤 {customer.name}
            </span>
            <button
              onClick={() => {
                localStorage.removeItem("customer");
                setCustomer(null);
                router.push("/homepage");
              }}
              style={btn("#ef4444")}
            >
              Logout
            </button>
          </>
        //at top show the customer name if they login if not show nothing

        ) : (
          <>
            <button onClick={() => router.push("/login")} style={btn("#f59e0b")}>Admin</button>
            <button onClick={() => router.push("/customer-login")} style={btn("#38bdf8")}>Customer</button>
            <button onClick={() => router.push("/register")} style={btn("#22c55e")}>Register</button>
          </>
        )}
      </div>

      <h1 style={{ textAlign: "center", marginBottom: "10px" }}>
        🛒 Ko Hein And Brathar Computer Part Store
      </h1>

      <div style={{ display: "flex", gap: "20px" }}>

        {/* LEFT Search bar*/}
        <div style={{ flex: 3 }}>

          <div style={{ display: "flex", gap: "10px", marginBottom: "20px" }}>
            <input
              placeholder="Search products..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={inputStyle}
            />

            <select value={category} onChange={(e) => setCategory(e.target.value)} style={inputStyle}>
              <option value="All">All</option>
              <option value="CPU">CPU</option>
              <option value="GPU">GPU</option>
              <option value="RAM">RAM</option>
              <option value="Storage">Storage</option>
              <option value="Motherboard">Motherboard</option>
              <option value="PSU">PSU</option>
              <option value="Cooling">Cooling</option>
              <option value="Accessories">Accessories</option>
            </select>
          </div>
          
          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))",
            gap: "20px"
          }}>
            {products
              .filter((p) => {
                const matchSearch = p.name.toLowerCase().includes(search.toLowerCase());
                const matchCategory = category === "All" || p.category === category;
                return matchSearch && matchCategory;
              })
              .map((p) => (
                <div key={p.id} style={cardStyle}>
                  <img src={p.image || "/no-image.png"} style={imgStyle} />
                  <h4>{p.name}</h4>
                  <p>฿ {p.price}</p>
                  <p style={{ fontSize: "12px", opacity: 0.7 }}>Stock: {p.stock}</p>

                  <button onClick={() => addToCart(p)} style={cartBtn}>
                    Add to Cart
                  </button>
                </div>
              ))}
          </div>
        </div>

        {/* CART Design */}
        <div style={cartBox}>
          <h3>🛒 Cart ({cart.length})</h3>

          {cart.length === 0 && <p>No items</p>}

          {cart.map((item, index) => (
            <div key={index} style={{ marginBottom: "5px" }}>
              {item.name}
              <button onClick={() => removeFromCart(index)} style={removeBtn}>x</button>
            </div>
          ))}

          <hr />
          <h4>Total: ฿ {total}</h4>

          <button onClick={handleCheckout} disabled={!customer} style={checkoutBtn(customer)}>
            {customer ? "Checkout" : "Login First"}
          </button>
        </div>
      </div>

      {/* ABOUT US */}
      {showAbout && (
        <div style={modalBg}>
          <div style={modalBox}>
            <h3>About Us</h3>
            <p>📍 Pathum Thani</p>
            <p>📞 082-493-9575</p>
            <p>📧 myatwaiyanhein123@gmail.com</p>
            <button onClick={() => setShowAbout(false)} style={btn("#ef4444")}>Close</button>
          </div>
        </div>
      )}
    </div>
  );
}

/* styles (unchanged) */
const btn = (bg) => ({
  padding: "8px 15px",
  background: bg,
  border: "none",
  borderRadius: "6px",
  color: "white",
  cursor: "pointer"
});

const inputStyle = {
  padding: "10px",
  borderRadius: "8px",
  border: "none"
};

const cardStyle = {
  background: "#1e293b",
  padding: "15px",
  borderRadius: "12px"
};

const imgStyle = {
  width: "100%",
  height: "130px",
  objectFit: "cover",
  borderRadius: "8px",
  marginBottom: "10px"
};

const cartBtn = {
  width: "100%",
  padding: "8px",
  background: "#38bdf8",
  border: "none",
  borderRadius: "6px",
  color: "white",
  marginTop: "10px"
};

const cartBox = {
  flex: 1,
  background: "#1e293b",
  padding: "15px",
  borderRadius: "12px"
};

const removeBtn = {
  marginLeft: "10px",
  background: "red",
  color: "white",
  border: "none",
  padding: "2px 6px"
};

const checkoutBtn = (customer) => ({
  width: "100%",
  padding: "10px",
  background: customer ? "#22c55e" : "#64748b",
  border: "none",
  borderRadius: "8px",
  color: "white",
});

const modalBg = {
  position: "fixed",
  top: 0,
  left: 0,
  width: "100%",
  height: "100%",
  background: "rgba(0,0,0,0.7)",
  display: "flex",
  justifyContent: "center",
  alignItems: "center"
};

const modalBox = {
  background: "#1e293b",
  padding: "20px",
  borderRadius: "10px",
  textAlign: "center"
};