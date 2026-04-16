import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

export default function AdminReport() {
  const [orders, setOrders] = useState([]);
  const [selectedImage, setSelectedImage] = useState(null);
  const [search, setSearch] = useState("");
  const router = useRouter();

  const fetchOrders = () => {
    fetch("/api/orders")
      .then((res) => res.json())
      .then((data) => setOrders(data.reverse()));
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  // ✅ UPDATE STATUS + SEND NOTIFICATION
  const updateStatus = async (order, newStatus) => {
    await fetch("/api/orders", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: order.id, status: newStatus }),
    });

    // 🔔 SEND NOTIFICATION WHEN DONE
    if (newStatus === "done") {
      const itemsText = order.items
        ?.map((i) => `${i.name} x${i.quantity}`)
        .join(", ");

      await fetch("/api/notifications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: order.user_id || 1,
          message: `✅ Your order #${order.id} is CONFIRMED!
Items: ${itemsText}`,
        }),
      });
    }

    fetchOrders();
  };

  // ❌ CANCEL ORDER + SEND NOTIFICATION
  const deleteOrder = async (order) => {
    if (!window.confirm("Are you sure you want to cancel this order?")) return;

    const itemsText = order.items
      ?.map((i) => `${i.name} x${i.quantity}`)
      .join(", ");

    // 🔔 SEND NOTIFICATION
    await fetch("/api/notifications", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        userId: order.user_id || 1,
        message: `❌ Your order #${order.id} has been CANCELLED
Items: ${itemsText}`,
      }),
    });

    await fetch("/api/orders", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: order.id }),
    });

    fetchOrders();
  };

  // 📄 PDF EXPORT
  const exportToPDF = () => {
    const doc = new jsPDF();

    doc.setFontSize(18);
    doc.text("Ko Hein And Brathar Computer Part Store", 14, 15);

    doc.setFontSize(12);
    doc.text("Order Report", 14, 22);

    doc.setFontSize(10);
    doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 28);

    const tableData = orders.map((o) => [
      o.id,
      o.customer_name,
      o.items?.map(i => `${i.name} x${i.quantity}`).join("\n"),
      `${Number(o.total).toLocaleString()} Baht`,
      o.status.toUpperCase(),
      new Date(o.created_at).toLocaleString(),
    ]);

    autoTable(doc, {
      startY: 35,
      head: [["ID", "Customer", "Items", "Total", "Status", "Date"]],
      body: tableData,
      theme: "striped",
    });

    doc.save("orders_report.pdf");
  };

  const totalRevenue = orders.reduce((sum, o) => sum + Number(o.total), 0);

  return (
    <div style={{ background: "#0f172a", minHeight: "100vh", padding: "20px", color: "white" }}>

      {/* BACK */}
      <button
        onClick={() => router.push("/admin")}
        style={{
          position: "absolute",
          left: "20px",
          top: "20px",
          padding: "10px",
          background: "#38bdf8",
          border: "none",
          borderRadius: "8px",
          color: "white",
          cursor: "pointer",
        }}
      >
        ⬅ Back
      </button>

      {/* PDF */}
      <button
        onClick={exportToPDF}
        style={{
          position: "absolute",
          right: "20px",
          top: "20px",
          padding: "10px 20px",
          background: "#ef4444",
          border: "none",
          borderRadius: "8px",
          color: "white",
          cursor: "pointer",
          fontWeight: "bold"
        }}
      >
        📄 Export PDF
      </button>

      {/* HEADER */}
      <div style={{ textAlign: "center", marginBottom: "25px" }}>
        <h1>📊 Order Report</h1>

        <input
          placeholder="🔍 Search customer..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{
            padding: "12px",
            borderRadius: "10px",
            border: "none",
            width: "300px",
            textAlign: "center",
          }}
        />
      </div>

      {/* STATS */}
      <div style={{ textAlign: "center", marginBottom: "20px" }}>
        <h3>Total Orders: {orders.length}</h3>
        <h3>Total Revenue: ฿ {totalRevenue.toLocaleString()}</h3>
      </div>

      {/* TABLE */}
      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead style={{ background: "#1e293b" }}>
          <tr>
            <th>ID</th>
            <th>Customer + Items</th>
            <th>Total</th>
            <th>Status</th>
            <th>Action</th>
          </tr>
        </thead>

        <tbody>
          {orders
            .filter((o) =>
              (o.customer_name || "")
                .toLowerCase()
                .includes(search.toLowerCase())
            )
            .map((o) => (
              <tr key={o.id} style={{ textAlign: "center", borderBottom: "1px solid #334155" }}>
                <td>{o.id}</td>

                <td>
                  <b>{o.customer_name || "Unknown"}</b>
                  <div style={{ fontSize: "12px", color: "#94a3b8" }}>
                    {o.items?.map((item, i) => (
                      <div key={i}>
                        - {item.name} × {item.quantity}
                      </div>
                    ))}
                  </div>
                </td>

                <td>฿ {Number(o.total).toLocaleString()}</td>

                <td>
                  <select
                    value={o.status}
                    onChange={(e) => updateStatus(o, e.target.value)}
                  >
                    <option value="pending">Pending</option>
                    <option value="done">Done</option>
                  </select>
                </td>

                <td>
                  <button
                    onClick={() => deleteOrder(o)}
                    style={{
                      background: "#ef4444",
                      border: "none",
                      padding: "6px 12px",
                      borderRadius: "6px",
                      color: "white",
                      cursor: "pointer",
                      fontWeight: "bold"
                    }}
                  >
                    Cancel
                  </button>
                </td>
              </tr>
            ))}
        </tbody>
      </table>

      {/* IMAGE PREVIEW */}
      {selectedImage && (
        <div
          onClick={() => setSelectedImage(null)}
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            width: "100%",
            height: "100%",
            background: "rgba(0,0,0,0.85)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <img
            src={selectedImage}
            style={{
              width: "400px",
              maxWidth: "90%",
              borderRadius: "12px"
            }}
          />
        </div>
      )}
    </div>
  );
}