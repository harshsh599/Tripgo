"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import { Bus, Plane, Train, Car, ArrowRight, Users } from "lucide-react";
import { api } from "@/lib/api";

const transportTypes = [
  { id: "Bus", label: "Bus", icon: Bus, color: "#FF6B35" },
  { id: "Flight", label: "Flight", icon: Plane, color: "#0066FF" },
  { id: "Train", label: "Train", icon: Train, color: "#00D4AA" },
  { id: "Taxi", label: "Taxi", icon: Car, color: "#FBBF24" },
];

const typeColorMap: Record<string, string> = { Bus: "#FF6B35", Flight: "#0066FF", Train: "#00D4AA", Taxi: "#FBBF24" };

export default function TransportClient() {
  const { getToken, isSignedIn } = useAuth();
  const router = useRouter();
  const [transportList, setTransportList] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeType, setActiveType] = useState("Bus");

  useEffect(() => {
    let isMounted = true;
    api.getTransport(activeType ? `type=${activeType}` : "")
      .then((res: any) => {
        if (isMounted && res.transport) {
          setTransportList(res.transport);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (isMounted) setLoading(false);
      });
    return () => { isMounted = false; };
  }, [activeType]);

  const filtered = transportList.filter(t => t.type === activeType);

  const handleBook = async (transport: any) => {
    if (!isSignedIn) { router.push("/sign-in"); return; }
    try {
      const token = await getToken();
      const res = await api.createBooking({
        booking_type: "Transport",
        reference_id: transport.id,
        travel_date: new Date().toISOString().split("T")[0],
        guests: 1,
        total_amount: Number(transport.price),
      }, token!);
      router.push(`/checkout?booking_id=${res.booking.id}`);
    } catch (err: any) {
      alert(err.message || "Booking failed.");
    }
  };

  const IconComponent = transportTypes.find(t => t.id === activeType)?.icon || Bus;

  return (
    <div>
      {/* Header */}
      <div style={{ padding: "3.5rem 0 2.5rem", background: "linear-gradient(to bottom, #0A0E1A, #050810)", borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
        <div className="container-custom" style={{ textAlign: "center" }}>
          <h1 className="section-title" style={{ marginBottom: "0.75rem" }}>
            Book <span className="gradient-text">Transport</span>
          </h1>
          <p className="section-subtitle">Compare buses, flights, trains, and taxis for your trip.</p>
        </div>
      </div>

      <div className="container-custom" style={{ padding: "2.5rem 1.5rem" }}>
        {/* Type tabs */}
        <div style={{ display: "flex", gap: "0.875rem", marginBottom: "2rem", flexWrap: "wrap" }}>
          {transportTypes.map(({ id, label, icon: Icon, color }) => (
            <button key={id} onClick={() => setActiveType(id)} style={{
              display: "flex", alignItems: "center", gap: "0.625rem",
              padding: "0.875rem 1.5rem", borderRadius: "0.875rem",
              border: `1px solid ${activeType === id ? color : "rgba(255,255,255,0.1)"}`,
              background: activeType === id ? `${color}15` : "rgba(255,255,255,0.02)",
              color: activeType === id ? color : "rgba(255,255,255,0.55)",
              cursor: "pointer", fontWeight: 600, fontSize: "0.95rem", transition: "all 0.2s",
            }}>
              <Icon size={18} />
              {label}
            </button>
          ))}
        </div>

        {/* Train info banner */}
        {activeType === "Train" && (
          <div style={{ background: "rgba(0,212,170,0.06)", border: "1px solid rgba(0,212,170,0.15)", borderRadius: "0.875rem", padding: "1rem 1.25rem", marginBottom: "1.5rem", display: "flex", alignItems: "center", gap: "0.75rem", color: "#34D399", fontSize: "0.875rem" }}>
            <Train size={18} />
            Train schedules are for reference only. For live booking and PNR, visit the official IRCTC website.
          </div>
        )}

        {/* Transport cards */}
        {loading ? (
          <div style={{ textAlign: "center", padding: "4rem 0", color: "rgba(255,255,255,0.4)" }}>Loading...</div>
        ) : filtered.length === 0 ? (
          <div style={{ textAlign: "center", padding: "4rem 0", color: "rgba(255,255,255,0.4)" }}>
            No {activeType.toLowerCase()} routes currently scheduled.
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
            {filtered.map(t => {
              const color = typeColorMap[t.type] || "#0066FF";
              const depTime = t.departure_time ? (typeof t.departure_time === 'string' && t.departure_time.length > 10 ? t.departure_time.slice(11, 16) : t.departure_time) : "—";
              const arrTime = t.arrival_time ? (typeof t.arrival_time === 'string' && t.arrival_time.length > 10 ? t.arrival_time.slice(11, 16) : t.arrival_time) : "—";

              return (
                <div key={t.id} style={{
                  background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)",
                  borderRadius: "1rem", padding: "1.5rem",
                  display: "grid", gridTemplateColumns: "1fr auto", gap: "1.5rem", alignItems: "center",
                  transition: "all 0.2s",
                }}>
                  <div>
                    <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "0.875rem" }}>
                      <div style={{ width: "40px", height: "40px", background: `${color}18`, border: `1px solid ${color}25`, borderRadius: "10px", display: "flex", alignItems: "center", justifyContent: "center" }}>
                        <IconComponent size={18} color={color} />
                      </div>
                      <div>
                        <div style={{ color: "white", fontWeight: 700 }}>{t.operator || t.type}</div>
                        <div style={{ color: "rgba(255,255,255,0.4)", fontSize: "0.78rem" }}>
                          {(Array.isArray(t.class_options) ? t.class_options : []).join(" · ")}
                        </div>
                      </div>
                    </div>

                    <div style={{ display: "flex", alignItems: "center", gap: "1.5rem" }}>
                      <div style={{ textAlign: "center" }}>
                        <div style={{ color: "white", fontWeight: 800, fontSize: "1.25rem" }}>{depTime}</div>
                        <div style={{ color: "rgba(255,255,255,0.45)", fontSize: "0.78rem" }}>{t.source}</div>
                      </div>
                      <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: "0.25rem" }}>
                        <div style={{ color: "rgba(255,255,255,0.3)", fontSize: "0.72rem" }}>{t.type}</div>
                        <div style={{ width: "100%", height: "1px", background: "rgba(255,255,255,0.1)", position: "relative" }}>
                          <ArrowRight size={14} color={color} style={{ position: "absolute", right: "-7px", top: "-7px" }} />
                        </div>
                      </div>
                      <div style={{ textAlign: "center" }}>
                        <div style={{ color: "white", fontWeight: 800, fontSize: "1.25rem" }}>{arrTime}</div>
                        <div style={{ color: "rgba(255,255,255,0.45)", fontSize: "0.78rem" }}>{t.destination}</div>
                      </div>
                    </div>

                    <div style={{ display: "flex", gap: "1.25rem", marginTop: "0.875rem" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "0.35rem", color: "rgba(255,255,255,0.4)", fontSize: "0.8rem" }}>
                        <Users size={13} /> {t.seats_available} seats available
                      </div>
                    </div>
                  </div>

                  <div style={{ textAlign: "right" }}>
                    <div style={{ marginBottom: "0.75rem" }}>
                      <div style={{ fontSize: "1.75rem", fontWeight: 900, color: "white" }}>₹{Number(t.price).toLocaleString()}</div>
                      <div style={{ color: "rgba(255,255,255,0.4)", fontSize: "0.78rem" }}>per person</div>
                    </div>
                    {activeType !== "Train" ? (
                      <button onClick={() => handleBook(t)} className="btn-primary" style={{ fontSize: "0.875rem" }}>
                        Book Now <ArrowRight size={14} />
                      </button>
                    ) : (
                      <a href="https://www.irctc.co.in" target="_blank" rel="noopener noreferrer" className="btn-secondary" style={{ fontSize: "0.875rem", textDecoration: "none" }}>
                        Book on IRCTC
                      </a>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
