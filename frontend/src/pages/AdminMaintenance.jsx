import React, { useEffect, useState } from "react";
import API from "../services/api";
import Navbar from "../components/Navbar";
import "./AdminMaintenance.css";

const AdminMaintenance = () => {
  const [bills, setBills] = useState([]);
  const [loading, setLoading] = useState(false);
  const [expandedResidents, setExpandedResidents] = useState({});
  const [message, setMessage] = useState("");

  const [month, setMonth] = useState("");
  const [amount, setAmount] = useState("");
  const [dueDate, setDueDate] = useState("");

  const currentMonth = new Date().toISOString().slice(0, 7);

  // Fetch all bills
  const fetchBills = async () => {
    setLoading(true);
    try {
      const res = await API.get("/maintenance");
      setBills(res.data);
    } catch (err) {
      console.error(err);
      setMessage("Failed to fetch bills");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBills();
  }, []);

  // Mark a bill as paid
  const markPaid = async (id) => {
    const ref = prompt("Payment reference / note:");
    if (ref === null) return;

    try {
      await API.patch(`/maintenance/${id}/offline`, { paymentReference: ref });
      setBills((prev) =>
        prev.map((b) =>
          b._id === id
            ? { ...b, status: "paid", paidAt: new Date(), paymentReference: ref }
            : b
        )
      );
      setMessage("Marked as paid successfully!");
      setTimeout(() => setMessage(""), 3000);
    } catch (err) {
      console.error(err);
      setMessage("Failed to mark paid");
      setTimeout(() => setMessage(""), 3000);
    }
  };

  const toggleExpand = (id) =>
    setExpandedResidents((prev) => ({ ...prev, [id]: !prev[id] }));

  // Group bills by resident
  const grouped = bills.reduce((acc, bill) => {
  // ✅ prevent crash if user is null
  if (!bill.user) return acc;

  if (!acc[bill.user._id]) {
    acc[bill.user._id] = { resident: bill.user, bills: [] };
  }

  acc[bill.user._id].bills.push(bill);
  return acc;
}, {});

  Object.values(grouped).forEach((group) => {
    group.bills.sort((a, b) => {
      if (!!a.paidAt === !!b.paidAt)
        return new Date(b.month) - new Date(a.month);
      return a.paidAt ? 1 : -1;
    });
  });

  // Generate bills
  const generateBills = async () => {
    if (!month || !amount || !dueDate) {
      setMessage("Please fill all fields");
      setTimeout(() => setMessage(""), 3000);
      return;
    }

    try {
      await API.post("/maintenance/generate", { month, amount, dueDate });
      fetchBills();
      setMonth("");
      setAmount("");
      setDueDate("");
      setMessage("Bills generated successfully!");
      setTimeout(() => setMessage(""), 3000);
    } catch (err) {
      console.error(err);
      setMessage("Failed to generate bills");
      setTimeout(() => setMessage(""), 3000);
    }
  };

  return (
    <div >
      <Navbar userRole="admin" />
      <div className="admin-maintenance-container">
        <h2 className="pagetitle">Maintenance Records</h2>

        {message && <div className="alert-box">{message}</div>}

       
        <div className="generatebills">
          <h4>Generate Monthly Bills</h4>
          <div className="formrow">
            <label>Month:</label>
            <input
              type="month"
              value={month}
              onChange={(e) => setMonth(e.target.value)}
              placeholder="Month"
            />
             <label>Amount:</label>
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="Amount"
            />
             <label>Due Date:</label>
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              placeholder="Due Date"
            />
            <button onClick={generateBills} className="generate-btn">
              Generate
            </button>
          </div>
        </div>

        {loading ? (
          <div className="loader">Loading bills...</div>
        ) : (
          <div>
             <h4 style={{fontWeight:"600"}}>Records :</h4>
            <table className="customtable">
              <thead>
                <tr>
                  <th ></th>
                  <th>Resident</th>
                  <th>Wing-Flat</th>
                  <th>Current Month</th>
                  <th>Status</th>
                  <th>Total Unpaid</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {Object.values(grouped).map((group) => {
                  const current = group.bills.find(
                    (b) => b.month === currentMonth
                  );
                  const hasUnpaid = group.bills.some((b) => !b.paidAt);
                  const totalUnpaid = group.bills
                    .filter((b) => !b.paidAt)
                    .reduce((sum, b) => sum + b.amount, 0);

                  return (
                    <React.Fragment key={group.resident._id}>
                      <tr
                        className="resident-row"
                        onClick={() => toggleExpand(group.resident._id)}
                      >
                        <td className="expand-icon">
                          {expandedResidents[group.resident._id] ? "▼" : "▶"}
                        </td>
                        <td>{group.resident.name}</td>
                        <td>
                          {group.resident.wing}-{group.resident.flatNumber}
                        </td>
                        <td>{current ? `₹${current.amount}` : "-"}</td>
                        <td
                          className={`status-cell ${
                            hasUnpaid ? "unpaid" : "paid"
                          }`}
                        >
                          {hasUnpaid ? "Unpaid" : "Paid"}
                        </td>
                        <td>₹{totalUnpaid}</td>
                        <td>
                          {current ? (
                            current.status !== "paid" ? (
                              <button
                                className="mark-paid-btn"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  markPaid(current._id);
                                }}
                              >
                                Mark Paid
                              </button>
                            ) : (
                              <span className="paid-text">Paid</span>
                            )
                          ) : (
                            "-"
                          )}
                        </td>
                      </tr>

                      {expandedResidents[group.resident._id] &&
                        group.bills.map((bill) => (
                          <tr key={bill._id} className="expanded-bill">
                            <td></td>
                            <td colSpan={2}>{bill.month}</td>
                            <td>₹{bill.amount}</td>
                            <td className={bill.paidAt ? "paid-text" : "unpaid-text"}>
                                  {bill.paidAt ? "Paid" : "Unpaid"}
                                </td>
                            <td colSpan={2}>
                              Paid At:{" "}
                              {bill.paidAt
                                ? new Date(bill.paidAt).toLocaleDateString()
                                : "-"}
                            </td>
                          </tr>
                        ))}
                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminMaintenance;