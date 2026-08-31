"use client";

import { useEffect, useState, Suspense } from "react";
import { useAuth } from "@clerk/nextjs";
import { useSearchParams, useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { CreditCard, Shield, CheckCircle, ArrowLeft, Smartphone, Building, Lock } from "lucide-react";
import { api } from "@/lib/api";

function CheckoutContent() {
  const { getToken, isSignedIn } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialBookingId = searchParams.get("booking_id");
  const bookingTypeParam = searchParams.get("booking_type");
  const referenceIdParam = searchParams.get("reference_id");
  const amountParam = searchParams.get("amount");

  const [activeBookingId, setActiveBookingId] = useState<string | null>(initialBookingId);
  const [loading, setLoading] = useState(false);
  const [initializing, setInitializing] = useState(true);
  const [success, setSuccess] = useState(false);
  const [booking, setBooking] = useState<any>(null);
  const [paymentMethod, setPaymentMethod] = useState<"card" | "upi" | "netbanking">("card");
  const [upiId, setUpiId] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvv, setCardCvv] = useState("");

  useEffect(() => {
    if (!isSignedIn) {
      const redirectQuery = initialBookingId
        ? `booking_id=${initialBookingId}`
        : `booking_type=${bookingTypeParam || ""}&reference_id=${referenceIdParam || ""}&amount=${amountParam || ""}`;
      router.push(`/sign-in?redirect_url=/checkout?${redirectQuery}`);
      return;
    }

    let isMounted = true;

    async function initCheckout() {
      try {
        const token = await getToken();
        if (!token) return;

        if (initialBookingId) {
          const res = await api.getBooking(initialBookingId, token);
          if (isMounted && res.booking) {
            setBooking(res.booking);
            setActiveBookingId(res.booking.id);
          }
        } else if (bookingTypeParam && referenceIdParam && amountParam) {
          // Auto create booking if navigated directly from package/destination
          const res = await api.createBooking({
            booking_type: bookingTypeParam,
            reference_id: referenceIdParam,
            travel_date: new Date(Date.now() + 86400000).toISOString().split("T")[0],
            guests: 1,
            total_amount: Number(amountParam),
          }, token);
          if (isMounted && res.booking) {
            setBooking(res.booking);
            setActiveBookingId(res.booking.id);
          }
        }
      } catch (err) {
        console.error("Failed to initialize booking:", err);
      } finally {
        if (isMounted) setInitializing(false);
      }
    }

    initCheckout();

    return () => {
      isMounted = false;
    };
  }, [isSignedIn, initialBookingId, bookingTypeParam, referenceIdParam, amountParam]);

  const handleProcessPayment = async () => {
    if (!activeBookingId) {
      alert("No active booking found to process.");
      return;
    }
    setLoading(true);
    try {
      const token = await getToken();
      if (!token) throw new Error("Authentication token expired. Please re-login.");

      const methodName = paymentMethod === "card" ? "Credit / Debit Card" : paymentMethod === "upi" ? "UPI Payment" : "Net Banking";
      const { payment } = await api.initiatePayment(activeBookingId, token);
      await api.verifyPayment({
        payment_id: payment.id,
        payment_method: methodName,
      }, token);
      setSuccess(true);
    } catch (err: any) {
      alert(err.message || "Payment failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container-custom" style={{ padding: "3rem 1.5rem", maxWidth: "640px", margin: "0 auto" }}>
      {success ? (
        <div style={{ textAlign: "center", padding: "3rem 0" }}>
          <div style={{ width: "80px", height: "80px", background: "rgba(0,212,170,0.12)", border: "2px solid rgba(0,212,170,0.25)", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 1.5rem" }}>
            <CheckCircle size={40} color="#00D4AA" />
          </div>
          <h1 style={{ color: "white", fontSize: "2rem", fontWeight: 800, marginBottom: "0.75rem" }}>Booking Confirmed! 🎉</h1>
          <p style={{ color: "rgba(255,255,255,0.55)", marginBottom: "2rem" }}>
            Your booking is paid and confirmed. Your reservation receipt has been generated.
          </p>
          <div style={{ display: "flex", gap: "1rem", justifyContent: "center" }}>
            <button onClick={() => router.push("/bookings")} className="btn-primary">View My Bookings</button>
            <button onClick={() => router.push("/")} className="btn-secondary">Back to Home</button>
          </div>
        </div>
      ) : (
        <>
          <div style={{ display: "flex", alignItems: "center", gap: "1rem", marginBottom: "2rem" }}>
            <button onClick={() => router.back()} style={{ background: "none", border: "none", color: "rgba(255,255,255,0.6)", cursor: "pointer", display: "flex", alignItems: "center", gap: "0.4rem", fontSize: "0.875rem" }}>
              <ArrowLeft size={16} /> Back
            </button>
            <h1 style={{ color: "white", fontSize: "1.5rem", fontWeight: 800 }}>Complete Your Booking</h1>
          </div>

          {/* Booking summary */}
          {booking && (
            <div style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: "1rem", padding: "1.5rem", marginBottom: "1.5rem" }}>
              <h2 style={{ color: "white", fontWeight: 700, marginBottom: "1rem" }}>Booking Summary</h2>
              <div style={{ display: "flex", flexDirection: "column", gap: "0.625rem" }}>
                <div style={{ display: "flex", justifyContent: "space-between", color: "rgba(255,255,255,0.6)", fontSize: "0.875rem" }}>
                  <span>Booking Type</span><span style={{ color: "white", fontWeight: 600 }}>{booking.booking_type}</span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", color: "rgba(255,255,255,0.6)", fontSize: "0.875rem" }}>
                  <span>Travel Date</span><span style={{ color: "white" }}>{booking.travel_date ? new Date(booking.travel_date).toLocaleDateString("en-IN", { dateStyle: "long" }) : "—"}</span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", color: "rgba(255,255,255,0.6)", fontSize: "0.875rem" }}>
                  <span>Guests</span><span style={{ color: "white" }}>{booking.guests || 1} Guest(s)</span>
                </div>
                <div style={{ borderTop: "1px solid rgba(255,255,255,0.08)", paddingTop: "0.75rem", display: "flex", justifyContent: "space-between", color: "white", fontWeight: 800, fontSize: "1.25rem" }}>
                  <span>Total Amount</span><span style={{ color: "#60A5FA" }}>₹{Number(booking.total_amount)?.toLocaleString()}</span>
                </div>
              </div>
            </div>
          )}

          {/* Payment Method Selector */}
          <div style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: "1rem", padding: "1.5rem", marginBottom: "1.5rem" }}>
            <h2 style={{ color: "white", fontWeight: 700, marginBottom: "1rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <Lock size={18} color="#0066FF" /> Select Payment Method
            </h2>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "0.75rem", marginBottom: "1.5rem" }}>
              <button
                type="button"
                onClick={() => setPaymentMethod("card")}
                style={{
                  padding: "0.85rem 0.5rem",
                  borderRadius: "0.75rem",
                  border: `1.5px solid ${paymentMethod === "card" ? "#0066FF" : "rgba(255,255,255,0.1)"}`,
                  background: paymentMethod === "card" ? "rgba(0,102,255,0.12)" : "rgba(255,255,255,0.02)",
                  color: paymentMethod === "card" ? "#60A5FA" : "rgba(255,255,255,0.6)",
                  cursor: "pointer",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: "0.4rem",
                  fontSize: "0.8rem",
                  fontWeight: 600,
                }}
              >
                <CreditCard size={20} /> Card
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod("upi")}
                style={{
                  padding: "0.85rem 0.5rem",
                  borderRadius: "0.75rem",
                  border: `1.5px solid ${paymentMethod === "upi" ? "#0066FF" : "rgba(255,255,255,0.1)"}`,
                  background: paymentMethod === "upi" ? "rgba(0,102,255,0.12)" : "rgba(255,255,255,0.02)",
                  color: paymentMethod === "upi" ? "#60A5FA" : "rgba(255,255,255,0.6)",
                  cursor: "pointer",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: "0.4rem",
                  fontSize: "0.8rem",
                  fontWeight: 600,
                }}
              >
                <Smartphone size={20} /> UPI / QR
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod("netbanking")}
                style={{
                  padding: "0.85rem 0.5rem",
                  borderRadius: "0.75rem",
                  border: `1.5px solid ${paymentMethod === "netbanking" ? "#0066FF" : "rgba(255,255,255,0.1)"}`,
                  background: paymentMethod === "netbanking" ? "rgba(0,102,255,0.12)" : "rgba(255,255,255,0.02)",
                  color: paymentMethod === "netbanking" ? "#60A5FA" : "rgba(255,255,255,0.6)",
                  cursor: "pointer",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: "0.4rem",
                  fontSize: "0.8rem",
                  fontWeight: 600,
                }}
              >
                <Building size={20} /> NetBanking
              </button>
            </div>

            {paymentMethod === "card" && (
              <div style={{ display: "flex", flexDirection: "column", gap: "0.85rem" }}>
                <div>
                  <label style={{ color: "rgba(255,255,255,0.6)", fontSize: "0.8rem", display: "block", marginBottom: "0.35rem" }}>Card Number</label>
                  <input
                    type="text"
                    placeholder="4532 •••• •••• 8892"
                    value={cardNumber}
                    onChange={e => setCardNumber(e.target.value)}
                    className="input"
                  />
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
                  <div>
                    <label style={{ color: "rgba(255,255,255,0.6)", fontSize: "0.8rem", display: "block", marginBottom: "0.35rem" }}>Expiry Date</label>
                    <input
                      type="text"
                      placeholder="MM / YY"
                      value={cardExpiry}
                      onChange={e => setCardExpiry(e.target.value)}
                      className="input"
                    />
                  </div>
                  <div>
                    <label style={{ color: "rgba(255,255,255,0.6)", fontSize: "0.8rem", display: "block", marginBottom: "0.35rem" }}>CVV / CVC</label>
                    <input
                      type="password"
                      placeholder="•••"
                      maxLength={4}
                      value={cardCvv}
                      onChange={e => setCardCvv(e.target.value)}
                      className="input"
                    />
                  </div>
                </div>
              </div>
            )}

            {paymentMethod === "upi" && (
              <div>
                <label style={{ color: "rgba(255,255,255,0.6)", fontSize: "0.8rem", display: "block", marginBottom: "0.35rem" }}>Enter Virtual Payment Address (VPA / UPI ID)</label>
                <input
                  type="text"
                  placeholder="username@okhdfcbank / yourname@upi"
                  value={upiId}
                  onChange={e => setUpiId(e.target.value)}
                  className="input"
                />
              </div>
            )}

            {paymentMethod === "netbanking" && (
              <div>
                <label style={{ color: "rgba(255,255,255,0.6)", fontSize: "0.8rem", display: "block", marginBottom: "0.35rem" }}>Choose Bank</label>
                <select className="input">
                  <option value="HDFC">HDFC Bank</option>
                  <option value="ICICI">ICICI Bank</option>
                  <option value="SBI">State Bank of India</option>
                  <option value="AXIS">Axis Bank</option>
                  <option value="KOTAK">Kotak Mahindra Bank</option>
                </select>
              </div>
            )}

            <button
              onClick={handleProcessPayment}
              disabled={loading || !activeBookingId}
              className="btn-primary"
              style={{ width: "100%", justifyContent: "center", fontSize: "1rem", padding: "0.875rem", marginTop: "1.5rem" }}
            >
              {loading ? "Processing Secure Payment..." : `Pay ₹${Number(booking?.total_amount || 0).toLocaleString()} & Confirm`}
            </button>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", color: "rgba(255,255,255,0.35)", fontSize: "0.78rem", justifyContent: "center" }}>
            <Shield size={14} color="#00D4AA" /> 256-bit Bank-grade SSL Encrypted Payment
          </div>
        </>
      )}
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <>
      <Navbar />
      <main style={{ paddingTop: "70px", minHeight: "100vh" }}>
        <Suspense fallback={<div className="container-custom" style={{ padding: "4rem 0", textAlign: "center", color: "rgba(255,255,255,0.5)" }}>Loading checkout...</div>}>
          <CheckoutContent />
        </Suspense>
      </main>
      <Footer />
    </>
  );
}
