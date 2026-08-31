"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useAuth } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import { MapPin, Star, Wifi, Car, Coffee, Waves, ArrowLeft, Calendar, Users } from "lucide-react";
import { api } from "@/lib/api";

const demoHotels: Record<string, {
  name: string; destination: string; address: string;
  price_per_night: number; rating: number; star_rating: number;
  amenities: string[]; gradient: string; reviews: number;
  room_types: { name: string; price: number; capacity: number }[];
  description: string;
}> = {
  "1": {
    name: "The Leela Goa", destination: "Goa, India",
    address: "Mobor, Cavelossim, South Goa, Goa 403731",
    price_per_night: 8500, rating: 4.8, star_rating: 5,
    amenities: ["Free WiFi", "Swimming Pool", "Spa & Wellness", "Fine Dining", "Valet Parking", "Beach Access", "Gym", "Concierge"],
    gradient: "linear-gradient(135deg, #0066FF, #00D4AA)", reviews: 312,
    room_types: [
      { name: "Deluxe Room", price: 8500, capacity: 2 },
      { name: "Premier Room", price: 11500, capacity: 2 },
      { name: "Sea View Suite", price: 18000, capacity: 2 },
    ],
    description: "The Leela Goa is a luxury resort set amidst 75 acres of natural beauty on the banks of River Sal. Featuring a stunning beachfront location, the resort offers world-class amenities and impeccable service.",
  },
  "2": {
    name: "Snow Peak Resort", destination: "Manali, Himachal Pradesh",
    address: "Near Hadimba Temple, Old Manali Road, Manali 175131",
    price_per_night: 4200, rating: 4.5, star_rating: 4,
    amenities: ["Free WiFi", "Mountain View", "Bonfire", "Restaurant", "Travel Desk", "24/7 Room Service"],
    gradient: "linear-gradient(135deg, #6366f1, #8b5cf6)", reviews: 187,
    room_types: [
      { name: "Standard Room", price: 4200, capacity: 2 },
      { name: "Deluxe Mountain View", price: 6000, capacity: 2 },
      { name: "Family Suite", price: 9500, capacity: 4 },
    ],
    description: "Nestled in the heart of Manali with panoramic Himalayan views, Snow Peak Resort offers a cozy mountain retreat with modern amenities and warm hospitality.",
  },
};

const reviewsDemo = [
  { id: 1, user_name: "Rohit K.", rating: 5, comment: "Absolutely stunning property! The beach access and pool were incredible. Will definitely visit again.", created_at: "2026-07-15" },
  { id: 2, user_name: "Pooja M.", rating: 5, comment: "The spa experience was world-class. Staff was extremely friendly and helpful throughout our stay.", created_at: "2026-06-28" },
  { id: 3, user_name: "Arjun S.", rating: 4, comment: "Great location and beautiful rooms. Food could be slightly more varied. Overall an excellent stay.", created_at: "2026-06-10" },
];

export default function HotelDetailClient({ id }: { id: string }) {
  const { getToken, isSignedIn } = useAuth();
  const router = useRouter();
  const [hotel, setHotel] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [selectedRoom, setSelectedRoom] = useState(0);
  const [guests, setGuests] = useState(2);
  const todayStr = new Date().toISOString().split("T")[0];
  const tomorrowStr = new Date(Date.now() + 86400000).toISOString().split("T")[0];
  const [checkIn, setCheckIn] = useState(todayStr);
  const [checkOut, setCheckOut] = useState(tomorrowStr);
  const [booking, setBooking] = useState(false);
  const [review, setReview] = useState({ rating: 5, comment: "" });
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewSuccess, setReviewSuccess] = useState(false);

  useEffect(() => {
    let isMounted = true;
    api.getHotel(id)
      .then((res: any) => {
        if (isMounted && res.hotel) {
          setHotel(res.hotel);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (isMounted) setLoading(false);
      });
    return () => { isMounted = false; };
  }, [id]);

  if (loading) {
    return (
      <div style={{ textAlign: "center", padding: "6rem 0", color: "rgba(255,255,255,0.4)" }}>
        Loading hotel details...
      </div>
    );
  }

  if (!hotel) {
    return (
      <div style={{ textAlign: "center", padding: "6rem 0" }}>
        <h2 style={{ color: "white", marginBottom: "1rem" }}>Hotel Not Found</h2>
        <p style={{ color: "rgba(255,255,255,0.5)", marginBottom: "2rem" }}>The requested hotel is unavailable or has been deleted.</p>
        <Link href="/hotels" className="btn-primary">Browse All Hotels</Link>
      </div>
    );
  }

  const roomTypes = Array.isArray(hotel.room_types) && hotel.room_types.length > 0
    ? hotel.room_types
    : [{ name: "Standard Room", price: Number(hotel.price_per_night), capacity: 2 }];

  const selectedRoomData = roomTypes[selectedRoom] || roomTypes[0];
  const hotelAmenities = Array.isArray(hotel.amenities) ? hotel.amenities : ["WiFi", "Room Service", "Housekeeping"];
  const bgImage = (Array.isArray(hotel.images) && hotel.images[0]) || hotel.image_url;

  const effectiveCheckIn = checkIn || todayStr;
  const effectiveCheckOut = checkOut || tomorrowStr;
  const nights = Math.max(1, Math.ceil((new Date(effectiveCheckOut).getTime() - new Date(effectiveCheckIn).getTime()) / (1000 * 60 * 60 * 24)));
  const total = selectedRoomData.price * nights;

  const handleBook = async () => {
    if (!isSignedIn) { router.push(`/sign-in?redirect_url=/hotels/${id}`); return; }
    setBooking(true);
    try {
      const token = await getToken();
      const res = await api.createBooking({
        booking_type: "Hotel",
        reference_id: id,
        travel_date: effectiveCheckIn,
        guests,
        total_amount: total,
      }, token!);
      router.push(`/checkout?booking_id=${res.booking.id}`);
    } catch (err: any) {
      alert(err.message || "Booking failed. Please try again.");
    } finally {
      setBooking(false);
    }
  };

  const handleReview = async () => {
    if (!isSignedIn) { router.push("/sign-in"); return; }
    setSubmittingReview(true);
    try {
      const token = await getToken();
      await api.submitReview(id, review, token!);
      setReviewSuccess(true);
    } catch (err: any) {
      alert(err.message || "Failed to submit review.");
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div>
      {/* Hero */}
      <div style={{
        height: "380px",
        background: bgImage ? `url(${bgImage}) center/cover no-repeat` : "linear-gradient(135deg, #0066FF, #00D4AA)",
        position: "relative",
        display: "flex",
        alignItems: "flex-end"
      }}>
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to bottom, rgba(0,0,0,0.1), rgba(0,0,0,0.75))" }} />
        <div className="container-custom" style={{ position: "relative", paddingBottom: "2rem" }}>
          <Link href="/hotels" style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem", color: "rgba(255,255,255,0.7)", textDecoration: "none", fontSize: "0.875rem", marginBottom: "1rem" }}>
            <ArrowLeft size={15} /> Back to Hotels
          </Link>
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.5rem", color: "#FBBF24" }}>
            {"★".repeat(hotel.star_rating || 4)}
          </div>
          <h1 style={{ color: "white", fontSize: "clamp(1.75rem, 4vw, 2.75rem)", fontWeight: 900, letterSpacing: "-0.03em" }}>{hotel.name}</h1>
          <div style={{ display: "flex", alignItems: "center", gap: "1rem", marginTop: "0.75rem" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "0.4rem", color: "rgba(255,255,255,0.75)", fontSize: "0.875rem" }}>
              <MapPin size={14} /> {hotel.destination?.name || "India"}
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "0.3rem", color: "#FBBF24", fontSize: "0.875rem", fontWeight: 600 }}>
              <Star size={14} fill="currentColor" /> {hotel.rating || 4.8}
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="container-custom" style={{ padding: "2.5rem 1.5rem" }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 350px", gap: "2rem" }}>
          {/* Left */}
          <div>
            {/* About */}
            <div style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: "1rem", padding: "1.75rem", marginBottom: "1.5rem" }}>
              <h2 style={{ color: "white", fontWeight: 700, fontSize: "1.2rem", marginBottom: "0.875rem" }}>About {hotel.name}</h2>
              <p style={{ color: "rgba(255,255,255,0.65)", lineHeight: 1.75, fontSize: "0.95rem" }}>{hotel.description}</p>
              <p style={{ color: "rgba(255,255,255,0.4)", fontSize: "0.8rem", marginTop: "0.75rem", display: "flex", alignItems: "center", gap: "0.4rem" }}>
                <MapPin size={12} /> {hotel.address || hotel.destination?.name || "India"}
              </p>
            </div>

            {/* Amenities */}
            <div style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: "1rem", padding: "1.75rem", marginBottom: "1.5rem" }}>
              <h2 style={{ color: "white", fontWeight: 700, fontSize: "1.2rem", marginBottom: "1.25rem" }}>Amenities</h2>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(150px, 1fr))", gap: "0.75rem" }}>
                {hotelAmenities.map((a: string) => (
                  <div key={a} style={{ display: "flex", alignItems: "center", gap: "0.5rem", color: "rgba(255,255,255,0.7)", fontSize: "0.875rem" }}>
                    <div style={{ width: "8px", height: "8px", background: "#00D4AA", borderRadius: "50%" }} />
                    {a}
                  </div>
                ))}
              </div>
            </div>

            {/* Room types */}
            <div style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: "1rem", padding: "1.75rem", marginBottom: "1.5rem" }}>
              <h2 style={{ color: "white", fontWeight: 700, fontSize: "1.2rem", marginBottom: "1.25rem" }}>Room Types</h2>
              <div style={{ display: "flex", flexDirection: "column", gap: "0.875rem" }}>
                {roomTypes.map((room: any, i: number) => (
                  <div key={room.name || i} onClick={() => setSelectedRoom(i)} style={{
                    padding: "1.25rem",
                    border: `1px solid ${selectedRoom === i ? "#0066FF" : "rgba(255,255,255,0.08)"}`,
                    borderRadius: "0.875rem",
                    background: selectedRoom === i ? "rgba(0,102,255,0.08)" : "rgba(255,255,255,0.02)",
                    cursor: "pointer", transition: "all 0.2s",
                    display: "flex", justifyContent: "space-between", alignItems: "center",
                  }}>
                    <div>
                      <div style={{ color: "white", fontWeight: 600 }}>{room.name}</div>
                      <div style={{ color: "rgba(255,255,255,0.45)", fontSize: "0.8rem" }}>Up to {room.capacity || 2} guests</div>
                    </div>
                    <div style={{ textAlign: "right" }}>
                      <div style={{ color: "white", fontWeight: 800, fontSize: "1.15rem" }}>₹{Number(room.price).toLocaleString()}</div>
                      <div style={{ color: "rgba(255,255,255,0.4)", fontSize: "0.75rem" }}>per night</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Reviews */}
            <div style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: "1rem", padding: "1.75rem" }}>
              <h2 style={{ color: "white", fontWeight: 700, fontSize: "1.2rem", marginBottom: "1.25rem" }}>
                Guest Reviews
                <span style={{ color: "rgba(255,255,255,0.4)", fontWeight: 400, fontSize: "0.9rem", marginLeft: "0.75rem" }}>({hotel.reviews})</span>
              </h2>
              <div style={{ display: "flex", flexDirection: "column", gap: "1rem", marginBottom: "1.5rem" }}>
                {reviewsDemo.map(r => (
                  <div key={r.id} style={{ padding: "1rem", background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.05)", borderRadius: "0.75rem" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.5rem" }}>
                      <span style={{ color: "white", fontWeight: 600, fontSize: "0.9rem" }}>{r.user_name}</span>
                      <div style={{ display: "flex", gap: "0.2rem" }}>
                        {[...Array(5)].map((_, i) => <Star key={i} size={12} color="#FBBF24" fill={i < r.rating ? "#FBBF24" : "none"} />)}
                      </div>
                    </div>
                    <p style={{ color: "rgba(255,255,255,0.6)", fontSize: "0.875rem", lineHeight: 1.6 }}>{r.comment}</p>
                  </div>
                ))}
              </div>

              {/* Submit review */}
              {!reviewSuccess ? (
                <div style={{ borderTop: "1px solid rgba(255,255,255,0.06)", paddingTop: "1.5rem" }}>
                  <h3 style={{ color: "white", fontWeight: 600, marginBottom: "1rem" }}>Write a Review</h3>
                  <div style={{ marginBottom: "0.875rem" }}>
                    <label style={{ color: "rgba(255,255,255,0.55)", fontSize: "0.8rem", display: "block", marginBottom: "0.5rem" }}>Rating</label>
                    <div style={{ display: "flex", gap: "0.375rem" }}>
                      {[1, 2, 3, 4, 5].map(s => (
                        <button key={s} onClick={() => setReview(r => ({ ...r, rating: s }))}
                          style={{ background: "none", border: "none", cursor: "pointer", padding: "0.25rem" }}>
                          <Star size={24} color="#FBBF24" fill={s <= review.rating ? "#FBBF24" : "none"} />
                        </button>
                      ))}
                    </div>
                  </div>
                  <textarea
                    placeholder="Share your experience..."
                    value={review.comment}
                    onChange={e => setReview(r => ({ ...r, comment: e.target.value }))}
                    className="input"
                    rows={3}
                    style={{ resize: "vertical", marginBottom: "0.875rem" }}
                  />
                  <button onClick={handleReview} disabled={submittingReview} className="btn-primary" style={{ fontSize: "0.875rem" }}>
                    {submittingReview ? "Submitting..." : "Submit Review"}
                  </button>
                </div>
              ) : (
                <div style={{ background: "rgba(0,212,170,0.08)", border: "1px solid rgba(0,212,170,0.15)", borderRadius: "0.75rem", padding: "1rem", color: "#34D399", fontSize: "0.9rem" }}>
                  ✓ Thank you! Your review has been submitted successfully.
                </div>
              )}
            </div>
          </div>

          {/* Booking sidebar */}
          <aside style={{ position: "sticky", top: "90px", alignSelf: "start" }}>
            <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: "1rem", padding: "1.75rem" }}>
              <div style={{ marginBottom: "1.25rem" }}>
                <span style={{ fontSize: "2rem", fontWeight: 800, color: "white" }}>₹{selectedRoomData.price.toLocaleString()}</span>
                <span style={{ color: "rgba(255,255,255,0.45)", fontSize: "0.875rem" }}>/night</span>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: "0.875rem", marginBottom: "1.25rem" }}>
                <div>
                  <label style={{ color: "rgba(255,255,255,0.55)", fontSize: "0.78rem", fontWeight: 600, display: "block", marginBottom: "0.375rem" }}>
                    <Calendar size={13} style={{ display: "inline", marginRight: "0.3rem" }} /> Check-in
                  </label>
                  <input type="date" value={checkIn} onChange={e => setCheckIn(e.target.value)} className="input" min={new Date().toISOString().split("T")[0]} />
                </div>
                <div>
                  <label style={{ color: "rgba(255,255,255,0.55)", fontSize: "0.78rem", fontWeight: 600, display: "block", marginBottom: "0.375rem" }}>
                    <Calendar size={13} style={{ display: "inline", marginRight: "0.3rem" }} /> Check-out
                  </label>
                  <input type="date" value={checkOut} onChange={e => setCheckOut(e.target.value)} className="input" min={checkIn || new Date().toISOString().split("T")[0]} />
                </div>
                <div>
                  <label style={{ color: "rgba(255,255,255,0.55)", fontSize: "0.78rem", fontWeight: 600, display: "block", marginBottom: "0.375rem" }}>
                    <Users size={13} style={{ display: "inline", marginRight: "0.3rem" }} /> Guests
                  </label>
                  <select value={guests} onChange={e => setGuests(Number(e.target.value))} className="input">
                    {[1, 2, 3, 4].map(n => <option key={n} value={n}>{n} Guest{n > 1 ? "s" : ""}</option>)}
                  </select>
                </div>
              </div>

              {checkIn && checkOut && (
                <div style={{ background: "rgba(0,102,255,0.06)", border: "1px solid rgba(0,102,255,0.12)", borderRadius: "0.75rem", padding: "1rem", marginBottom: "1.25rem" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", color: "rgba(255,255,255,0.55)", fontSize: "0.875rem", marginBottom: "0.5rem" }}>
                    <span>₹{selectedRoomData.price.toLocaleString()} × {nights} night{nights > 1 ? "s" : ""}</span>
                    <span>₹{(selectedRoomData.price * nights).toLocaleString()}</span>
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between", color: "rgba(255,255,255,0.55)", fontSize: "0.875rem", marginBottom: "0.75rem" }}>
                    <span>Taxes & fees (18%)</span>
                    <span>₹{Math.round(total * 0.18).toLocaleString()}</span>
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between", color: "white", fontWeight: 800, borderTop: "1px solid rgba(255,255,255,0.08)", paddingTop: "0.75rem" }}>
                    <span>Total</span>
                    <span>₹{Math.round(total * 1.18).toLocaleString()}</span>
                  </div>
                </div>
              )}

              <button onClick={handleBook} disabled={booking} className="btn-primary" style={{ width: "100%", justifyContent: "center", fontSize: "1rem", padding: "0.875rem" }}>
                {booking ? "Processing..." : isSignedIn ? "Book Now" : "Sign In to Book"}
              </button>

              <p style={{ color: "rgba(255,255,255,0.3)", fontSize: "0.75rem", textAlign: "center", marginTop: "0.875rem" }}>
                Free cancellation up to 24 hours before check-in
              </p>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
