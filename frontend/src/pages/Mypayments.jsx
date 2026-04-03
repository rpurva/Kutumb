import React, { useEffect, useState } from "react";
import API from "../services/api";

function MyPayments() {
  const [payments, setPayments] = useState([]);

  const fetchPayments = async () => {
    try {
      const res = await API.get("/payments/my-payments");
      setPayments(res.data);
    } catch (err) {
      alert("Failed to fetch payments");
    }
  };

  useEffect(() => {
    fetchPayments();
  }, []);

  return (
    <div style={{ maxWidth: "800px", margin: "30px auto" }}>
      <h2>My Payment History</h2>

      {payments.map((payment) => (
        <div
          key={payment._id}
          style={{
            border: "1px solid #ddd",
            padding: "15px",
            borderRadius: "8px",
            marginBottom: "15px",
          }}
        >
          <p><strong>Amount:</strong> ₹{payment.amount}</p>
          <p><strong>Date:</strong> {new Date(payment.createdAt).toLocaleDateString()}</p>
          <p><strong>Transaction ID:</strong> {payment.paymentId}</p>

          <p><strong>Bills Paid:</strong></p>
          <ul>
            {payment.bills.map((bill) => (
              <li key={bill._id}>
                {bill.month} — ₹{bill.amount}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

// export default MyPayments;
// We are building a Society Maintenance Management System called "Kutumb".

// Tech Stack:
// - Backend: Node.js + Express + MongoDB
// - Frontend: React
// - Authentication: JWT
// - Payments: Razorpay (NOT installed yet, we will install now)

// Current Features Completed:
// - Admin can generate monthly maintenance bills
// - Admin can view all bills
// - Admin can mark offline payments as paid
// - User can view current month bill
// - User can see outstanding bills
// - Multi-bill selection system created on frontend
// - Payment model created to store transactions
// - Webhook logic written (not tested yet)
// - PDF receipt generation code written
// - Email sending code written using nodemailer

// Pending Work:
// - Install Razorpay
// - Configure Razorpay keys
// - Setup webhook correctly
// - Test online payment flow
// - Connect payment to multi-bill system properly
// - Test PDF + email after successful payment

// Please continue from Razorpay installation step and guide me step-by-step like a beginner.






// We are building Kutumb society maintenance system using MERN.
// Payment system code is written but Razorpay is not installed yet.
// Please guide me step-by-step from installing Razorpay and configuring it.
// Explain like beginner.
