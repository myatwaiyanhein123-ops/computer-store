
import { useEffect, useState } from "react";
import { useRouter } from "next/router";

export default function Home() {
  const [products, setProducts] = useState([]);
  const [preview, setPreview] = useState(null);
  const [form, setForm] = useState({
    id: null,
    name: "",
    price: "",
    stock: "",
    category: "",
    image: ""
  });
// useRouter navigate between pages
//setPreview ka image ko view tar ss
  const router = useRouter();

  const fetchProducts = async () => {
    const res = await fetch("/api/product");
    const data = await res.json();
    setProducts(data);
  };
// Api (product ko call) and then save to product

  useEffect(() => {
    fetchProducts();
  }, []);
// run the fetchProducts (fucntion)

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleFile = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setPreview(URL.createObjectURL(file));
// handleFile mean selete file form our phone or any device
// setPreview ka image ko a yin see ya upload ma thin khin

    const formData = new FormData();
    formData.append("file", file);

    const res = await fetch("/api/upload", {
      method: "POST",
      body: formData
    });
// send the file to server(database)

    const data = await res.json();

    setForm({
      ...form,
      image: data.filePath
    });
  };

  const resetForm = () => {
    setForm({
      id: null,
      name: "",
      price: "",
      stock: "",
      category: "",
      image: ""
    });
    setPreview(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const method = form.id ? "PUT" : "POST";

    await fetch("/api/product", {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form)
    });

    resetForm();
    fetchProducts();
  };
// put and post new it for crete new data or update the data

  const handleEdit = (p) => {
    setForm(p);
    setPreview(p.image);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
// setForm and setPreview mean clear the form after upload the data becasue to be ready to upload the new file

  const handleDelete = async (id) => {
    if (!confirm("Are you sure?")) return;

    await fetch("/api/product", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id })
    });

    fetchProducts();
  };
// handleDelete mean delete data form server
  return (
    <div style={styles.container}>
      <h1 style={styles.title}>🛒 Ko Hein And Brathar Computer Part Store</h1>

      {/* BUTTONS */}
      <div style={{ marginBottom: "20px", textAlign: "center" }}>
        <button
          onClick={() => router.push("/admin-report")}
          style={{
            padding: "10px 20px",
            background: "#22c55e",
            border: "none",
            borderRadius: "8px",
            color: "white",
            cursor: "pointer",
            fontWeight: "bold"
          }}
        >
          📊 Check Order Report
        </button>

        {/* ✅ LOGOFF BUTTON */}
        <button
          onClick={() => router.push("/homepage")}
          style={{
            padding: "10px 20px",
            background: "#ef4444",
            border: "none",
            borderRadius: "8px",
            color: "white",
            cursor: "pointer",
            fontWeight: "bold",
            marginLeft: "10px"
          }}
        >
          🚪 Logoff
        </button>
      </div>

      <div style={styles.formBox}>
        <h2>{form.id ? "Edit Product" : "Add Product"}</h2>

        <form onSubmit={handleSubmit}>
          <input name="name" value={form.name} placeholder="Name" onChange={handleChange} style={styles.input} />
          <input name="price" value={form.price} placeholder="Price" onChange={handleChange} style={styles.input} />
          <input name="stock" value={form.stock} placeholder="Stock" onChange={handleChange} style={styles.input} />
          <input name="category" value={form.category} placeholder="Category" onChange={handleChange} style={styles.input} />

          <input type="file" onChange={handleFile} style={styles.input} />

          {preview && (
            <img src={preview} style={styles.image} />
          )}

          <button type="submit" style={styles.button}>
            {form.id ? "Update Product" : "Add Product"}
          </button>
        </form>
      </div>

      <div style={styles.grid}>
        {products.map(p => (
          <div key={p.id} style={styles.card}>
            <img
              src={p.image || "https://via.placeholder.com/300x150"}
              onError={(e) => (e.target.src = "https://via.placeholder.com/300x150")}
              style={styles.image}
            />

            <h3>{p.name}</h3>
            <p style={styles.price}>฿ {Number(p.price).toLocaleString()}</p>
            <p>Stock: {p.stock}</p>
            <span style={styles.category}>{p.category}</span>

            <button onClick={() => handleEdit(p)} style={styles.editBtn}>Edit</button>
            <button onClick={() => handleDelete(p.id)} style={styles.deleteBtn}>Delete</button>
          </div>
        ))}
      </div>
    </div> 
  );
}

const styles = {
  container: {
    padding: "30px",
    backgroundColor: "#0f172a",
    minHeight: "100vh",
    color: "white"
  },
  title: {
    textAlign: "center",
    marginBottom: "30px"
  },
  formBox: {
    background: "#1e293b",
    padding: "20px",
    borderRadius: "10px",
    marginBottom: "30px",
    maxWidth: "400px"
  },
  input: {
    display: "block",
    width: "100%",
    padding: "10px",
    marginBottom: "10px",
    borderRadius: "5px",
    border: "none"
  },
  button: {
    width: "100%",
    padding: "10px",
    background: "#38bdf8",
    border: "none",
    borderRadius: "5px",
    cursor: "pointer"
  },
  editBtn: {
    marginTop: "10px",
    width: "100%",
    padding: "8px",
    background: "#22c55e",
    border: "none",
    borderRadius: "5px",
    color: "white"
  },
  deleteBtn: {
    marginTop: "5px",
    width: "100%",
    padding: "8px",
    background: "#ef4444",
    border: "none",
    borderRadius: "5px",
    color: "white"
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))",
    gap: "20px"
  },
  card: {
    background: "#1e293b",
    padding: "15px",
    borderRadius: "10px"
  },
  image: {
    width: "100%",
    height: "150px",
    objectFit: "cover",
    borderRadius: "8px",
    marginBottom: "10px"
  },
  price: {
    color: "#38bdf8",
    fontWeight: "bold"
  },
  category: {
    display: "inline-block",
    marginTop: "5px",
    padding: "5px 10px",
    background: "#334155",
    borderRadius: "5px",
    fontSize: "12px"
  }
};