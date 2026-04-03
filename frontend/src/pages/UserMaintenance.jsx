import React, { useEffect, useState } from "react";
import API from "../services/api";
import "./UserMaintenance.css"; 
import Navbar from '../components/Navbar';

function MyMaintenance() {
  const [bills, setBills] = useState([]);
  const [selectedBills, setSelectedBills] = useState([]);
  const [showHistory, setShowHistory] = useState(false);

  useEffect(() => {
    API.get("/maintenance/my").then((res) => setBills(res.data));
  }, []);

  const isPaid = (b) => !!b.paidAt;

  const toggleBill = (id) => {
    setSelectedBills((prev) =>
      prev.includes(id) ? prev.filter((b) => b !== id) : [...prev, id]
    );
  };

  const paySelectedBills = async () => {
  try {
    const res = await API.post("/payment/create-order", { amount: total });

    const options = {
      key: "rzp_test_SUjlqM4T2CDkac",
      amount: res.data.amount,
      currency: "INR",
      name: "Maintenance",
      description: "Payment",
      order_id: res.data.id,
      handler: async function (response) {
        // ✅ Send payment info to backend
        await API.post("/payment/verify-maintenance", {
          billIds: selectedBills,
          razorpay_payment_id: response.razorpay_payment_id,
          razorpay_order_id: response.razorpay_order_id,
          razorpay_signature: response.razorpay_signature,
        });

        // ✅ Refetch bills from backend
        const billsRes = await API.get("/maintenance/my");
        setBills(billsRes.data);

        setSelectedBills([]);
        alert("Payment Successful 🎉");
      },
    };

    const rzp = new window.Razorpay(options);
    rzp.open();
  } catch {
    alert("Payment failed");
  }
};
  const total = bills
    .filter((b) => selectedBills.includes(b._id))
    .reduce((sum, b) => sum + b.amount, 0);

  const unpaid = bills.filter((b) => !isPaid(b));
  const paid = bills.filter(isPaid);

  return (
    <div>  <Navbar userRole="user" />
    <div className="container">
      <h2 className="title">💳 Maintenance Dashboard</h2>

      {/* Outstanding */}
      <h3 className="section">Outstanding Bills</h3>

      <div className="grid">
        {unpaid.map((bill) => (
          <div key={bill._id} className="card">
            <div className="card-header">
              <span>{bill.month}</span>
              <span className="badge unpaid">Unpaid</span>
            </div>

            <h2 className="amount">₹{bill.amount}</h2>

            <label>
              <input
                type="checkbox"
                checked={selectedBills.includes(bill._id)}
                onChange={() => toggleBill(bill._id)}
              />
              Select
            </label>
          </div>
        ))}
      </div>

      {/* Payment Bar */}
      {selectedBills.length > 0 && (
        <div className="paybar">
          <span>Total: ₹{total}</span>
          <button onClick={paySelectedBills}>Pay Now</button>
        </div>
      )}

      {/* History */}
      {paid.length > 0 && (
        <>
          <button
            className="toggle"
            onClick={() => setShowHistory(!showHistory)}
          >
            {showHistory ? "Hide" : "Show"} Payment History
          </button>

          {showHistory && (
            <div className="grid">
              {paid.map((bill) => (
                <div key={bill._id} className="card">
                  <div className="card-header">
                    <span>{bill.month}</span>
                    <span className="badge paid">Paid</span>
                  </div>

                  <h2 className="amount">₹{bill.amount}</h2>

                  <p className="date">
                    {new Date(bill.paidAt).toLocaleDateString()}
                  </p>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
    </div>
  );
}

export default MyMaintenance;