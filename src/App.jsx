import { useState, useEffect } from "react";

// ─── Design Tokens ────────────────────────────────────────────────────────────
// Palette: Night court navy + clay‑court amber + chalk white + soft mist
// Type: "Syne" (display) + "Inter" (body) — crisp, technical, athletic

const COLORS = {
  navy: "#0F1B2D",
  navyMid: "#1A2E48",
  navyLight: "#243B57",
  amber: "#E8A020",
  amberLight: "#F5C060",
  chalk: "#F7F5F0",
  mist: "#E8EDF3",
  green: "#2ECC71",
  red: "#E74C3C",
  text: "#1A1A2E",
  sub: "#6B7A8D",
};

const css = `
  @import url('https://fonts.googleapis.com/css2?family=Syne:wght@600;700;800&family=Inter:wght@400;500;600&display=swap');
  *{box-sizing:border-box;margin:0;padding:0}
  body{font-family:'Inter',sans-serif;background:${COLORS.chalk};color:${COLORS.text};min-height:100vh}
  ::-webkit-scrollbar{width:6px} ::-webkit-scrollbar-track{background:#f1f1f1} ::-webkit-scrollbar-thumb{background:#c1c1c1;border-radius:3px}
`;

// ─── Mock Data ────────────────────────────────────────────────────────────────
const VENUES = [
  { id: "onepa_kg", name: "Kampong Glam CC", provider: "OnePa", courts: ["Court 1", "Court 2"], requiresPayment: false, url: "https://www.onepa.gov.sg/facilities/availability?facilityId=KampongGlamCC_TENNISCOURT" },
  { id: "sportshub", name: "Singapore Sports Hub", provider: "PerfectGym", courts: ["Zone A", "Zone B", "Zone C"], requiresPayment: true, url: "https://sportshub.perfectgym.com/ClientPortal2/#/FacilityBooking" },
  { id: "csc", name: "Civil Service Club (Bukit Batok)", provider: "CSC Gateway", courts: ["Court 1", "Court 2", "Court 3"], requiresPayment: true, url: "https://gateway.csc.sg/webclub/facilities/club.tbred" },
  { id: "icondo", name: "iCondo Courts", provider: "iCondo", courts: ["Court A", "Court B"], requiresPayment: false, url: "" },
  { id: "iplus", name: "iPlus Living Courts", provider: "iPlus", courts: ["Court 1"], requiresPayment: false, url: "" },
];

const MOCK_CREDENTIALS = [
  { id: "c1", label: "OnePa / ActiveSG", username: "user@email.com", provider: "OnePa", isActive: true },
  { id: "c2", label: "Sports Hub Membership", username: "john.tan@gmail.com", provider: "PerfectGym", isActive: true },
  { id: "c3", label: "CSC Member", username: "JT12345", provider: "CSC Gateway", isActive: false },
];

const MOCK_BOOKINGS = [
  { id: "b1", venue: "Kampong Glam CC", court: "Court 1", date: "2026-06-15", time: "07:00–08:00", status: "confirmed", credential: "OnePa / ActiveSG", ref: "PA-20260615-001" },
  { id: "b2", venue: "Singapore Sports Hub", court: "Zone A", date: "2026-06-17", time: "19:00–20:00", status: "pending", credential: "Sports Hub Membership", ref: "SH-20260617-045" },
  { id: "b3", venue: "Kampong Glam CC", court: "Court 2", date: "2026-06-10", time: "08:00–09:00", status: "completed", credential: "OnePa / ActiveSG", ref: "PA-20260610-003" },
];

const MOCK_STANDING = [
  { id: "s1", venue: "Kampong Glam CC", court: "Court 1", days: ["Sat","Sun"], time: "07:00–08:00", credential: "OnePa / ActiveSG", active: true, nextAttempt: "2026-06-20" },
  { id: "s2", venue: "Singapore Sports Hub", court: "Any", days: ["Wed"], time: "19:00–20:00", credential: "Sports Hub Membership", active: false, nextAttempt: "–" },
];

const MOCK_LOGS = [
  { id: "l1", ts: "2026-06-13 07:02", action: "Booked Kampong Glam CC Court 1 on 2026-06-15 07:00", status: "success", source: "Telegram" },
  { id: "l2", ts: "2026-06-12 23:00", action: "Standing instruction attempt – Sports Hub Zone A", status: "fail", source: "Bot" },
  { id: "l3", ts: "2026-06-11 08:15", action: "Booked Kampong Glam CC Court 2 on 2026-06-10 08:00", status: "success", source: "Web App" },
];

const TIMES = ["06:00","07:00","08:00","09:00","10:00","17:00","18:00","19:00","20:00","21:00"];

// ─── Helpers ──────────────────────────────────────────────────────────────────
function Badge({ color, children }) {
  const bg = { confirmed:"#d4edda", pending:"#fff3cd", completed:"#e2e3e5", fail:"#f8d7da", success:"#d4edda" };
  const fg = { confirmed:"#155724", pending:"#856404", completed:"#383d41", fail:"#721c24", success:"#155724" };
  return (
    <span style={{ background: bg[color]||"#eee", color: fg[color]||"#333", fontSize:11, fontWeight:600, padding:"2px 8px", borderRadius:20, letterSpacing:.4 }}>
      {children}
    </span>
  );
}

function Card({ children, style = {} }) {
  return (
    <div style={{ background: "#fff", borderRadius: 14, boxShadow: "0 2px 12px rgba(0,0,0,.07)", padding: "20px 22px", ...style }}>
      {children}
    </div>
  );
}

function Btn({ children, onClick, variant = "primary", style = {}, disabled = false }) {
  const base = { border:"none", borderRadius:8, padding:"9px 18px", fontFamily:"'Inter',sans-serif", fontSize:13, fontWeight:600, cursor:disabled?"not-allowed":"pointer", transition:"all .15s", ...style };
  const vars = {
    primary: { background: COLORS.amber, color: "#fff" },
    secondary: { background: COLORS.mist, color: COLORS.text },
    danger: { background: "#fde8e8", color: COLORS.red },
    ghost: { background: "transparent", color: COLORS.navy, border: `1px solid ${COLORS.mist}` },
  };
  return <button onClick={onClick} disabled={disabled} style={{ ...base, ...vars[variant], opacity: disabled?.5:1 }}>{children}</button>;
}

function Input({ label, type = "text", value, onChange, placeholder, options, style = {} }) {
  const base = { width:"100%", border:`1px solid ${COLORS.mist}`, borderRadius:8, padding:"8px 12px", fontFamily:"'Inter',sans-serif", fontSize:13, outline:"none", background:"#fff", color:COLORS.text };
  return (
    <div style={{ marginBottom:14, ...style }}>
      {label && <div style={{ fontSize:12, fontWeight:600, color:COLORS.sub, marginBottom:5, letterSpacing:.3 }}>{label.toUpperCase()}</div>}
      {type === "select" ? (
        <select value={value} onChange={e => onChange(e.target.value)} style={base}>
          <option value="">— Select —</option>
          {options.map(o => <option key={o.value||o} value={o.value||o}>{o.label||o}</option>)}
        </select>
      ) : (
        <input type={type} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} style={base} />
      )}
    </div>
  );
}

// ─── LEGAL ADVISORY MODAL ─────────────────────────────────────────────────────
function LegalModal({ onClose }) {
  return (
    <div style={{ position:"fixed", inset:0, background:"rgba(0,0,0,.55)", zIndex:999, display:"flex", alignItems:"center", justifyContent:"center", padding:20 }}>
      <div style={{ background:"#fff", borderRadius:16, maxWidth:680, width:"100%", maxHeight:"85vh", overflowY:"auto", padding:"32px 36px", boxShadow:"0 20px 60px rgba(0,0,0,.2)" }}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:20 }}>
          <div style={{ fontFamily:"'Syne',sans-serif", fontSize:20, fontWeight:700, color:COLORS.navy }}>⚖️ Legal Advisory: Payment Card Storage</div>
          <button onClick={onClose} style={{ background:"none", border:"none", fontSize:22, cursor:"pointer", color:COLORS.sub }}>×</button>
        </div>
        <div style={{ fontSize:13, lineHeight:1.8, color:COLORS.text }}>
          {[
            ["PCI DSS Compliance (Non-Negotiable)", `As a platform facilitating payments, you fall under PCI DSS (Payment Card Industry Data Security Standard) scope. For an MVP, the safest and most cost-effective path is to NEVER store raw card data on your servers. Instead, use a PCI-compliant tokenisation provider (Stripe, Braintree, or Adyen). You store only a token — the provider stores the card. This reduces your PCI scope to SAQ-A (the simplest self-assessment questionnaire).`],
            ["What You MUST NOT Store", `Never store: full card numbers (PAN), CVV/CVC codes (under any circumstances — even temporarily), magnetic stripe data, or PIN data. Storing CVV post-authorisation is a direct violation of PCI DSS Requirement 3.2 and can result in fines and payment processor termination.`],
            ["Recommended Architecture (MVP)", `(1) Collect card details via Stripe.js or a hosted field — card data never touches your server. (2) Stripe returns a PaymentMethod token (e.g. pm_xxxxx). (3) Store only the token + last 4 digits + card brand in your encrypted DB. (4) Use the token for future charges. (5) Encrypt all tokens at rest using AES-256. (6) Log all payment actions with tamper-evident audit logs.`],
            ["Singapore Legal Context", `Under the Personal Data Protection Act 2012 (PDPA), payment card data is sensitive personal data. You must: (a) obtain explicit consent before storing any payment info, (b) implement reasonable security arrangements, (c) allow users to delete their stored payment methods, (d) notify PDPC within 3 business days of any data breach involving financial data.`],
            ["Terms of Service Requirements", `Your ToS must explicitly state: what card data is stored (tokens only), who processes payments (the named third party), how users can remove stored payment methods, and your data retention policy. A privacy policy addendum for financial data is strongly recommended before launch.`],
            ["Practical MVP Recommendation", `For MVP: (1) Use Stripe as your payment processor + tokenisation layer. (2) Implement 3DS2 authentication for all card charges. (3) Add a "Saved Cards" section in the app that shows only last-4 + brand. (4) Provide a one-click "Remove card" function. (5) Never log card tokens in plaintext application logs.`],
          ].map(([title, body]) => (
            <div key={title} style={{ marginBottom:18 }}>
              <div style={{ fontWeight:700, color:COLORS.navy, marginBottom:4 }}>{title}</div>
              <div style={{ color:"#444" }}>{body}</div>
            </div>
          ))}
          <div style={{ background:"#fff8e1", border:"1px solid #ffe082", borderRadius:8, padding:"12px 16px", marginTop:8, fontSize:12 }}>
            <strong>⚠️ Disclaimer:</strong> This guidance reflects general legal principles and industry standards. It is not a substitute for formal legal advice. Consult a qualified Singapore-based legal counsel and a PCI QSA before handling live payment card data.
          </div>
        </div>
        <div style={{ marginTop:20, textAlign:"right" }}>
          <Btn onClick={onClose}>Close</Btn>
        </div>
      </div>
    </div>
  );
}

// ─── BOOK MODAL ───────────────────────────────────────────────────────────────
function BookModal({ onClose, onBook }) {
  const [venueId, setVenueId] = useState("");
  const [court, setCourt] = useState("");
  const [date, setDate] = useState("");
  const [timeSlot, setTimeSlot] = useState("");
  const [credId, setCredId] = useState("");
  const [step, setStep] = useState(1);
  const [booked, setBooked] = useState(false);

  const venue = VENUES.find(v => v.id === venueId);
  const cred = MOCK_CREDENTIALS.find(c => c.id === credId);

  function submit() {
    setBooked(true);
    setTimeout(() => { onBook({ venue: venue?.name, court, date, time: timeSlot, credential: cred?.label }); onClose(); }, 1800);
  }

  return (
    <div style={{ position:"fixed", inset:0, background:"rgba(0,0,0,.55)", zIndex:999, display:"flex", alignItems:"center", justifyContent:"center", padding:20 }}>
      <div style={{ background:"#fff", borderRadius:16, maxWidth:480, width:"100%", padding:"28px 32px", boxShadow:"0 20px 60px rgba(0,0,0,.2)" }}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:20 }}>
          <div style={{ fontFamily:"'Syne',sans-serif", fontSize:18, fontWeight:700, color:COLORS.navy }}>
            {booked ? "✅ Booking Sent!" : `Book a Court — Step ${step}/2`}
          </div>
          <button onClick={onClose} style={{ background:"none", border:"none", fontSize:22, cursor:"pointer", color:COLORS.sub }}>×</button>
        </div>
        {booked ? (
          <div style={{ textAlign:"center", padding:"20px 0", color:COLORS.sub }}>
            <div style={{ fontSize:42, marginBottom:12 }}>🎾</div>
            <div style={{ fontWeight:600, color:COLORS.navy }}>Request submitted to booking bot.</div>
            <div style={{ fontSize:13, marginTop:6 }}>You'll receive a Telegram notification once confirmed.</div>
          </div>
        ) : step === 1 ? (
          <>
            <Input label="Venue" type="select" value={venueId} onChange={v => { setVenueId(v); setCourt(""); }} options={VENUES.map(v => ({ value:v.id, label:`${v.name} (${v.provider})` }))} />
            {venue && <Input label="Court" type="select" value={court} onChange={setCourt} options={["Any available", ...venue.courts]} />}
            <Input label="Date" type="date" value={date} onChange={setDate} />
            <Input label="Time Slot" type="select" value={timeSlot} onChange={setTimeSlot} options={TIMES.map(t => ({ value:`${t}–${String(Number(t.split(":")[0])+1).padStart(2,"0")}:00`, label:`${t} – ${String(Number(t.split(":")[0])+1).padStart(2,"0")}:00` }))} />
            <div style={{ display:"flex", justifyContent:"flex-end", marginTop:8 }}>
              <Btn onClick={() => setStep(2)} disabled={!venueId||!date||!timeSlot}>Next →</Btn>
            </div>
          </>
        ) : (
          <>
            <div style={{ background:COLORS.mist, borderRadius:10, padding:"12px 16px", marginBottom:16, fontSize:13 }}>
              <strong>{venue?.name}</strong> · {court||"Any available"}<br/>
              <span style={{ color:COLORS.sub }}>{date} · {timeSlot}</span>
            </div>
            <Input label="Credential to use" type="select" value={credId} onChange={setCredId} options={MOCK_CREDENTIALS.filter(c => c.isActive).map(c => ({ value:c.id, label:c.label }))} />
            {venue?.requiresPayment && (
              <div style={{ background:"#fff8e1", border:"1px solid #ffe082", borderRadius:8, padding:"10px 14px", fontSize:12, marginBottom:14 }}>
                💳 This venue requires payment. Your saved card (Visa ••••4242) will be charged.
              </div>
            )}
            <div style={{ display:"flex", gap:10, justifyContent:"flex-end", marginTop:8 }}>
              <Btn variant="ghost" onClick={() => setStep(1)}>← Back</Btn>
              <Btn onClick={submit} disabled={!credId}>Confirm Booking</Btn>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

// ─── SECTION: DASHBOARD ───────────────────────────────────────────────────────
function Dashboard({ setTab, setShowBook }) {
  const upcoming = MOCK_BOOKINGS.filter(b => b.status !== "completed");
  return (
    <div>
      <div style={{ fontFamily:"'Syne',sans-serif", fontSize:26, fontWeight:800, color:COLORS.navy, marginBottom:4 }}>Good morning, John 🎾</div>
      <div style={{ color:COLORS.sub, fontSize:14, marginBottom:24 }}>You have <strong>{upcoming.length} upcoming bookings</strong> this week.</div>

      {/* Quick Stats */}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(160px,1fr))", gap:14, marginBottom:28 }}>
        {[
          { label:"Upcoming", value:upcoming.length, icon:"📅", color:COLORS.amber },
          { label:"Credentials", value:MOCK_CREDENTIALS.filter(c=>c.isActive).length, icon:"🔑", color:"#3498DB" },
          { label:"Standing Orders", value:MOCK_STANDING.filter(s=>s.active).length, icon:"🔄", color:COLORS.green },
          { label:"Total Booked", value:12, icon:"✅", color:"#9B59B6" },
        ].map(s => (
          <Card key={s.label} style={{ borderTop:`3px solid ${s.color}` }}>
            <div style={{ fontSize:24, marginBottom:6 }}>{s.icon}</div>
            <div style={{ fontFamily:"'Syne',sans-serif", fontSize:28, fontWeight:800, color:s.color }}>{s.value}</div>
            <div style={{ fontSize:12, color:COLORS.sub, fontWeight:600 }}>{s.label}</div>
          </Card>
        ))}
      </div>

      {/* Quick Book CTA */}
      <Card style={{ background: `linear-gradient(135deg,${COLORS.navy} 60%,${COLORS.navyLight})`, color:"#fff", marginBottom:22, display:"flex", justifyContent:"space-between", alignItems:"center", flexWrap:"wrap", gap:14 }}>
        <div>
          <div style={{ fontFamily:"'Syne',sans-serif", fontSize:18, fontWeight:700 }}>Book a court right now</div>
          <div style={{ fontSize:13, opacity:.75, marginTop:4 }}>Instant booking across all linked venues</div>
        </div>
        <Btn onClick={() => setShowBook(true)} style={{ background:COLORS.amber, color:"#fff", padding:"11px 24px", fontSize:14 }}>Book Court →</Btn>
      </Card>

      {/* Upcoming Bookings */}
      <div style={{ fontFamily:"'Syne',sans-serif", fontSize:16, fontWeight:700, marginBottom:12 }}>Upcoming Bookings</div>
      <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
        {upcoming.map(b => (
          <Card key={b.id} style={{ display:"flex", justifyContent:"space-between", alignItems:"center", flexWrap:"wrap", gap:8 }}>
            <div>
              <div style={{ fontWeight:600, fontSize:14 }}>{b.venue} · {b.court}</div>
              <div style={{ fontSize:12, color:COLORS.sub, marginTop:2 }}>{b.date} · {b.time} · via {b.credential}</div>
            </div>
            <div style={{ display:"flex", alignItems:"center", gap:8 }}>
              <Badge color={b.status}>{b.status}</Badge>
              <span style={{ fontSize:11, color:COLORS.sub }}>{b.ref}</span>
            </div>
          </Card>
        ))}
      </div>

      {/* Telegram Bot Setup */}
      <Card style={{ marginTop:22, border:`1px solid ${COLORS.amberLight}`, background:"#fffdf7" }}>
        <div style={{ display:"flex", gap:14, alignItems:"flex-start" }}>
          <div style={{ fontSize:30 }}>📲</div>
          <div>
            <div style={{ fontWeight:700, fontSize:14, marginBottom:4 }}>Connect your Telegram Bot</div>
            <div style={{ fontSize:13, color:COLORS.sub, marginBottom:10 }}>Send booking commands directly from Telegram. Type <code style={{background:"#f0f0f0",padding:"1px 5px",borderRadius:4}}>/book</code>, <code style={{background:"#f0f0f0",padding:"1px 5px",borderRadius:4}}>/standing</code>, <code style={{background:"#f0f0f0",padding:"1px 5px",borderRadius:4}}>/list</code> and more.</div>
            <div style={{ display:"flex", gap:8, flexWrap:"wrap" }}>
              <Btn variant="ghost" style={{ fontSize:12 }}>View Bot Commands</Btn>
              <Btn style={{ fontSize:12 }}>Open @CourtMateBot</Btn>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}

// ─── SECTION: CREDENTIALS ─────────────────────────────────────────────────────
function Credentials({ setShowLegal }) {
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ label:"", provider:"", username:"", password:"" });

  return (
    <div>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:20, flexWrap:"wrap", gap:10 }}>
        <div>
          <div style={{ fontFamily:"'Syne',sans-serif", fontSize:22, fontWeight:800, color:COLORS.navy }}>Credentials</div>
          <div style={{ color:COLORS.sub, fontSize:13 }}>Linked accounts for each booking platform</div>
        </div>
        <Btn onClick={() => setShowAdd(true)}>+ Add Account</Btn>
      </div>

      <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
        {MOCK_CREDENTIALS.map(c => (
          <Card key={c.id} style={{ display:"flex", justifyContent:"space-between", alignItems:"center", flexWrap:"wrap", gap:10 }}>
            <div style={{ display:"flex", gap:14, alignItems:"center" }}>
              <div style={{ width:40, height:40, borderRadius:10, background:c.isActive?`linear-gradient(135deg,${COLORS.amber},${COLORS.amberLight})`:COLORS.mist, display:"flex", alignItems:"center", justifyContent:"center", fontSize:18 }}>🔑</div>
              <div>
                <div style={{ fontWeight:600, fontSize:14 }}>{c.label}</div>
                <div style={{ fontSize:12, color:COLORS.sub }}>{c.username} · {c.provider}</div>
              </div>
            </div>
            <div style={{ display:"flex", gap:8, alignItems:"center" }}>
              <Badge color={c.isActive?"confirmed":"completed"}>{c.isActive?"Active":"Inactive"}</Badge>
              <Btn variant="ghost" style={{ fontSize:12 }}>Edit</Btn>
              <Btn variant="danger" style={{ fontSize:12 }}>Remove</Btn>
            </div>
          </Card>
        ))}
      </div>

      {/* Saved Cards */}
      <div style={{ fontFamily:"'Syne',sans-serif", fontSize:16, fontWeight:700, margin:"24px 0 12px" }}>Saved Payment Methods</div>
      <Card style={{ display:"flex", justifyContent:"space-between", alignItems:"center", flexWrap:"wrap", gap:10 }}>
        <div style={{ display:"flex", gap:14, alignItems:"center" }}>
          <div style={{ width:40, height:40, borderRadius:10, background:`linear-gradient(135deg,#1a1f71,#4169e1)`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:18, color:"#fff" }}>💳</div>
          <div>
            <div style={{ fontWeight:600, fontSize:14 }}>Visa ••••4242</div>
            <div style={{ fontSize:12, color:COLORS.sub }}>Expires 09/28 · Tokenised via Stripe</div>
          </div>
        </div>
        <div style={{ display:"flex", gap:8 }}>
          <Btn variant="danger" style={{ fontSize:12 }}>Remove</Btn>
        </div>
      </Card>
      <div style={{ marginTop:10, display:"flex", gap:10 }}>
        <Btn variant="ghost" style={{ fontSize:12 }}>+ Add Payment Method</Btn>
        <Btn variant="ghost" style={{ fontSize:12 }} onClick={() => setShowLegal(true)}>⚖️ Legal Guidelines</Btn>
      </div>

      {showAdd && (
        <div style={{ position:"fixed", inset:0, background:"rgba(0,0,0,.55)", zIndex:999, display:"flex", alignItems:"center", justifyContent:"center", padding:20 }}>
          <div style={{ background:"#fff", borderRadius:16, maxWidth:440, width:"100%", padding:"28px 32px" }}>
            <div style={{ fontFamily:"'Syne',sans-serif", fontSize:18, fontWeight:700, marginBottom:18, color:COLORS.navy }}>Add Account</div>
            <Input label="Label (e.g. My OnePa Account)" value={form.label} onChange={v => setForm({...form,label:v})} />
            <Input label="Platform" type="select" value={form.provider} onChange={v => setForm({...form,provider:v})} options={["OnePa","PerfectGym","CSC Gateway","iCondo","iPlus"]} />
            <Input label="Username / Email" value={form.username} onChange={v => setForm({...form,username:v})} />
            <Input label="Password" type="password" value={form.password} onChange={v => setForm({...form,password:v})} />
            <div style={{ fontSize:11, color:COLORS.sub, marginBottom:16, lineHeight:1.6 }}>🔒 Credentials are encrypted at rest using AES-256 and only used by the booking bot. They are never stored in plain text.</div>
            <div style={{ display:"flex", gap:10, justifyContent:"flex-end" }}>
              <Btn variant="ghost" onClick={() => setShowAdd(false)}>Cancel</Btn>
              <Btn onClick={() => setShowAdd(false)}>Save Account</Btn>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── SECTION: BOOKINGS ────────────────────────────────────────────────────────
function Bookings({ setShowBook }) {
  const [filter, setFilter] = useState("all");
  const filtered = filter === "all" ? MOCK_BOOKINGS : MOCK_BOOKINGS.filter(b => b.status === filter);
  return (
    <div>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:20, flexWrap:"wrap", gap:10 }}>
        <div>
          <div style={{ fontFamily:"'Syne',sans-serif", fontSize:22, fontWeight:800, color:COLORS.navy }}>My Bookings</div>
          <div style={{ color:COLORS.sub, fontSize:13 }}>All court bookings across linked venues</div>
        </div>
        <Btn onClick={() => setShowBook(true)}>+ New Booking</Btn>
      </div>

      <div style={{ display:"flex", gap:8, marginBottom:18, flexWrap:"wrap" }}>
        {["all","confirmed","pending","completed"].map(f => (
          <button key={f} onClick={() => setFilter(f)} style={{ border:`1px solid ${filter===f?COLORS.amber:COLORS.mist}`, background:filter===f?COLORS.amber:"#fff", color:filter===f?"#fff":COLORS.text, borderRadius:20, padding:"5px 14px", fontSize:12, fontWeight:600, cursor:"pointer", fontFamily:"'Inter',sans-serif" }}>
            {f.charAt(0).toUpperCase()+f.slice(1)}
          </button>
        ))}
      </div>

      <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
        {filtered.map(b => (
          <Card key={b.id}>
            <div style={{ display:"flex", justifyContent:"space-between", flexWrap:"wrap", gap:10 }}>
              <div>
                <div style={{ fontWeight:700, fontSize:15 }}>{b.venue}</div>
                <div style={{ fontSize:13, color:COLORS.sub, margin:"4px 0" }}>{b.court} · {b.date} · {b.time}</div>
                <div style={{ fontSize:12, color:COLORS.sub }}>Credential: {b.credential} · Ref: {b.ref}</div>
              </div>
              <div style={{ display:"flex", flexDirection:"column", alignItems:"flex-end", gap:8 }}>
                <Badge color={b.status}>{b.status}</Badge>
                {b.status === "confirmed" && <Btn variant="danger" style={{ fontSize:11, padding:"5px 12px" }}>Cancel</Btn>}
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

// ─── SECTION: STANDING INSTRUCTIONS ──────────────────────────────────────────
function Standing() {
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ venueId:"", court:"", days:[], time:"", credId:"" });
  const DAYS = ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"];

  function toggleDay(d) {
    setForm(f => ({ ...f, days: f.days.includes(d) ? f.days.filter(x=>x!==d) : [...f.days,d] }));
  }

  return (
    <div>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:8, flexWrap:"wrap", gap:10 }}>
        <div>
          <div style={{ fontFamily:"'Syne',sans-serif", fontSize:22, fontWeight:800, color:COLORS.navy }}>Standing Instructions</div>
          <div style={{ color:COLORS.sub, fontSize:13 }}>Auto-book recurring slots — the bot checks at midnight before the booking window opens</div>
        </div>
        <Btn onClick={() => setShowAdd(true)}>+ New Instruction</Btn>
      </div>

      <Card style={{ background:"#f0f7ff", border:"1px solid #bee3f8", marginBottom:20, marginTop:12 }}>
        <div style={{ fontSize:13, color:"#2c5f8a", lineHeight:1.7 }}>
          <strong>How it works:</strong> Each night at 00:01, CourtMate's bot checks if tomorrow (or the target window date) opens for booking at your specified venue. If it does, it automatically attempts to book under your selected credential. You'll receive a Telegram notification with the outcome.
        </div>
      </Card>

      <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
        {MOCK_STANDING.map(s => (
          <Card key={s.id}>
            <div style={{ display:"flex", justifyContent:"space-between", flexWrap:"wrap", gap:10, alignItems:"center" }}>
              <div>
                <div style={{ fontWeight:700, fontSize:14 }}>{s.venue} · {s.court}</div>
                <div style={{ fontSize:13, color:COLORS.sub, margin:"4px 0" }}>Every {s.days.join(", ")} · {s.time}</div>
                <div style={{ fontSize:12, color:COLORS.sub }}>Credential: {s.credential} · Next attempt: {s.nextAttempt}</div>
              </div>
              <div style={{ display:"flex", gap:8, alignItems:"center" }}>
                <Badge color={s.active?"confirmed":"completed"}>{s.active?"Active":"Paused"}</Badge>
                <Btn variant="ghost" style={{ fontSize:12 }}>Edit</Btn>
                <Btn variant="danger" style={{ fontSize:12 }}>Delete</Btn>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {showAdd && (
        <div style={{ position:"fixed", inset:0, background:"rgba(0,0,0,.55)", zIndex:999, display:"flex", alignItems:"center", justifyContent:"center", padding:20 }}>
          <div style={{ background:"#fff", borderRadius:16, maxWidth:500, width:"100%", padding:"28px 32px", maxHeight:"90vh", overflowY:"auto" }}>
            <div style={{ fontFamily:"'Syne',sans-serif", fontSize:18, fontWeight:700, marginBottom:18, color:COLORS.navy }}>New Standing Instruction</div>
            <Input label="Venue" type="select" value={form.venueId} onChange={v => setForm({...form,venueId:v,court:""})} options={VENUES.map(v => ({ value:v.id, label:v.name }))} />
            {form.venueId && <Input label="Court Preference" type="select" value={form.court} onChange={v => setForm({...form,court:v})} options={["Any available", ...(VENUES.find(v=>v.id===form.venueId)?.courts||[])]} />}
            <div style={{ marginBottom:14 }}>
              <div style={{ fontSize:12, fontWeight:600, color:COLORS.sub, marginBottom:8, letterSpacing:.3 }}>DAYS OF WEEK</div>
              <div style={{ display:"flex", gap:8, flexWrap:"wrap" }}>
                {DAYS.map(d => (
                  <button key={d} onClick={() => toggleDay(d)} style={{ padding:"5px 12px", borderRadius:20, border:`1px solid ${form.days.includes(d)?COLORS.amber:COLORS.mist}`, background:form.days.includes(d)?COLORS.amber:"#fff", color:form.days.includes(d)?"#fff":COLORS.text, fontFamily:"'Inter',sans-serif", fontSize:12, fontWeight:600, cursor:"pointer" }}>{d}</button>
                ))}
              </div>
            </div>
            <Input label="Time Slot" type="select" value={form.time} onChange={v => setForm({...form,time:v})} options={TIMES.map(t => `${t}–${String(Number(t.split(":")[0])+1).padStart(2,"0")}:00`)} />
            <Input label="Credential" type="select" value={form.credId} onChange={v => setForm({...form,credId:v})} options={MOCK_CREDENTIALS.filter(c=>c.isActive).map(c => ({ value:c.id, label:c.label }))} />
            <div style={{ display:"flex", gap:10, justifyContent:"flex-end", marginTop:8 }}>
              <Btn variant="ghost" onClick={() => setShowAdd(false)}>Cancel</Btn>
              <Btn onClick={() => setShowAdd(false)}>Create Instruction</Btn>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── SECTION: ACTIVITY LOG ────────────────────────────────────────────────────
function ActivityLog() {
  return (
    <div>
      <div style={{ fontFamily:"'Syne',sans-serif", fontSize:22, fontWeight:800, color:COLORS.navy, marginBottom:4 }}>Activity Log</div>
      <div style={{ color:COLORS.sub, fontSize:13, marginBottom:20 }}>All bot actions, booking attempts, and system events</div>
      <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
        {MOCK_LOGS.map(l => (
          <Card key={l.id} style={{ display:"flex", justifyContent:"space-between", alignItems:"center", flexWrap:"wrap", gap:8 }}>
            <div>
              <div style={{ fontSize:13, fontWeight:600 }}>{l.action}</div>
              <div style={{ fontSize:11, color:COLORS.sub, marginTop:3 }}>{l.ts} · via {l.source}</div>
            </div>
            <Badge color={l.status}>{l.status}</Badge>
          </Card>
        ))}
      </div>
    </div>
  );
}

// ─── SECTION: MVP ROADMAP ────────────────────────────────────────────────────
function Roadmap() {
  const phases = [
    { phase:"Phase 1 — MVP", timeline:"Month 1–2", color:COLORS.amber, items:[
      "Telegram Bot: /book, /list, /standing, /cancel, /help commands",
      "Web app: Dashboard, Bookings, Credentials, Standing Instructions",
      "Venue integration: OnePa (Kampong Glam CC)",
      "Credential storage with AES-256 encryption",
      "Stripe tokenisation for payment venues",
      "Telegram notifications for booking outcomes",
      "Basic activity log",
    ]},
    { phase:"Phase 2 — Expansion", timeline:"Month 3–4", color:"#3498DB", items:[
      "Add Sports Hub & CSC Gateway integrations",
      "iCondo & iPlus Living deep-link / API integration",
      "Slot availability radar: notify when a slot opens",
      "Multi-user support (family/team sharing)",
      "Mobile app (React Native) with push notifications",
      "Waitlist / auto-retry on failed bookings",
      "Calendar export (.ics) for confirmed bookings",
    ]},
    { phase:"Phase 3 — Intelligence", timeline:"Month 5–6", color:COLORS.green, items:[
      "Smart scheduling: AI suggests best booking times based on history",
      "Slot scarcity alerts (e.g. weekend courts fill in 3 min)",
      "Natural language Telegram: 'Book me a court this Saturday morning'",
      "Group booking coordination for doubles/mixed sessions",
      "Cancellation watch: grab courts that others release",
      "Analytics dashboard: play frequency, cost tracking, win rate 😄",
    ]},
    { phase:"Phase 4 — Platform", timeline:"Month 7+", color:"#9B59B6", items:[
      "Open API for other Singapore venues to integrate",
      "Community features: find hitting partners nearby",
      "Coach booking integration",
      "Equipment rental coordination",
      "Corporate / club admin panel",
      "White-label for condo management apps",
    ]},
  ];

  return (
    <div>
      <div style={{ fontFamily:"'Syne',sans-serif", fontSize:22, fontWeight:800, color:COLORS.navy, marginBottom:4 }}>Product Roadmap</div>
      <div style={{ color:COLORS.sub, fontSize:13, marginBottom:20 }}>From MVP to platform — a phased build plan</div>
      <div style={{ display:"flex", flexDirection:"column", gap:16 }}>
        {phases.map(p => (
          <Card key={p.phase} style={{ borderLeft:`4px solid ${p.color}` }}>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:12, flexWrap:"wrap", gap:8 }}>
              <div style={{ fontFamily:"'Syne',sans-serif", fontWeight:700, fontSize:15, color:p.color }}>{p.phase}</div>
              <Badge color="completed">{p.timeline}</Badge>
            </div>
            <ul style={{ paddingLeft:18, margin:0 }}>
              {p.items.map(i => <li key={i} style={{ fontSize:13, color:COLORS.text, marginBottom:4, lineHeight:1.6 }}>{i}</li>)}
            </ul>
          </Card>
        ))}
      </div>
    </div>
  );
}

// ─── SECTION: BOT COMMANDS ───────────────────────────────────────────────────
function BotGuide() {
  const commands = [
    { cmd:"/book", desc:"Start an interactive booking flow. Bot will ask for venue → date → time → credential in sequence.", example:"/book" },
    { cmd:"/book quick", desc:"Inline quick-book with all params at once.", example:'/book venue:"Kampong Glam CC" date:2026-06-20 time:07:00 cred:onepa court:"Court 1"' },
    { cmd:"/standing add", desc:"Add a new standing instruction. Bot walks you through the setup.", example:"/standing add" },
    { cmd:"/standing list", desc:"View all active standing instructions.", example:"/standing list" },
    { cmd:"/standing pause [id]", desc:"Pause a standing instruction by ID.", example:"/standing pause s1" },
    { cmd:"/list", desc:"Show upcoming confirmed & pending bookings.", example:"/list" },
    { cmd:"/cancel [ref]", desc:"Cancel a booking by reference number.", example:"/cancel PA-20260615-001" },
    { cmd:"/venues", desc:"List all linked venues and their status.", example:"/venues" },
    { cmd:"/help", desc:"Show all available commands.", example:"/help" },
  ];

  return (
    <div>
      <div style={{ fontFamily:"'Syne',sans-serif", fontSize:22, fontWeight:800, color:COLORS.navy, marginBottom:4 }}>Telegram Bot Guide</div>
      <div style={{ color:COLORS.sub, fontSize:13, marginBottom:20 }}>Commands for @CourtMateBot — send these in your private chat with the bot</div>
      <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
        {commands.map(c => (
          <Card key={c.cmd}>
            <div style={{ fontFamily:"'Syne',sans-serif", fontWeight:700, fontSize:14, color:COLORS.amber, marginBottom:4 }}>{c.cmd}</div>
            <div style={{ fontSize:13, marginBottom:8 }}>{c.desc}</div>
            <div style={{ background:COLORS.navy, color:"#a8c5e8", borderRadius:8, padding:"8px 12px", fontSize:12, fontFamily:"monospace" }}>{c.example}</div>
          </Card>
        ))}
      </div>
    </div>
  );
}

// ─── MAIN APP ─────────────────────────────────────────────────────────────────
export default function App() {
  const [tab, setTab] = useState("dashboard");
  const [showBook, setShowBook] = useState(false);
  const [showLegal, setShowLegal] = useState(false);

  const navItems = [
    { id:"dashboard", label:"Dashboard", icon:"🏠" },
    { id:"bookings",  label:"Bookings",  icon:"📅" },
    { id:"standing",  label:"Standing",  icon:"🔄" },
    { id:"creds",     label:"Accounts",  icon:"🔑" },
    { id:"log",       label:"Activity",  icon:"📋" },
    { id:"bot",       label:"Bot Guide", icon:"📲" },
    { id:"roadmap",   label:"Roadmap",   icon:"🗺️" },
  ];

  return (
    <>
      <style>{css}</style>
      <div style={{ display:"flex", minHeight:"100vh" }}>
        {/* Sidebar */}
        <div style={{ width:220, background:COLORS.navy, display:"flex", flexDirection:"column", padding:"24px 16px", flexShrink:0 }}>
          <div style={{ marginBottom:32, paddingLeft:8 }}>
            <div style={{ fontFamily:"'Syne',sans-serif", fontSize:20, fontWeight:800, color:"#fff" }}>🎾 CourtMate</div>
            <div style={{ fontSize:11, color:"rgba(255,255,255,.45)", marginTop:2, letterSpacing:.5 }}>TENNIS BOOKING BOT</div>
          </div>
          <nav style={{ display:"flex", flexDirection:"column", gap:4, flex:1 }}>
            {navItems.map(n => (
              <button key={n.id} onClick={() => setTab(n.id)} style={{ display:"flex", gap:10, alignItems:"center", padding:"10px 12px", borderRadius:10, border:"none", background:tab===n.id?"rgba(232,160,32,.18)":"transparent", color:tab===n.id?COLORS.amber:"rgba(255,255,255,.65)", fontFamily:"'Inter',sans-serif", fontSize:13, fontWeight:tab===n.id?600:400, cursor:"pointer", transition:"all .15s", textAlign:"left" }}>
                <span>{n.icon}</span> {n.label}
              </button>
            ))}
          </nav>
          <div style={{ padding:"12px", background:"rgba(255,255,255,.05)", borderRadius:10, marginTop:16 }}>
            <div style={{ fontSize:11, color:"rgba(255,255,255,.45)", marginBottom:6 }}>BOT STATUS</div>
            <div style={{ display:"flex", gap:6, alignItems:"center" }}>
              <div style={{ width:8, height:8, borderRadius:"50%", background:COLORS.green }}></div>
              <span style={{ fontSize:12, color:COLORS.green, fontWeight:600 }}>Online</span>
            </div>
            <div style={{ fontSize:11, color:"rgba(255,255,255,.35)", marginTop:4 }}>@CourtMateBot</div>
          </div>
        </div>

        {/* Main */}
        <div style={{ flex:1, padding:"32px 28px", overflowY:"auto", maxWidth:900 }}>
          {tab === "dashboard" && <Dashboard setTab={setTab} setShowBook={setShowBook} />}
          {tab === "bookings"  && <Bookings setShowBook={setShowBook} />}
          {tab === "standing"  && <Standing />}
          {tab === "creds"     && <Credentials setShowLegal={setShowLegal} />}
          {tab === "log"       && <ActivityLog />}
          {tab === "bot"       && <BotGuide />}
          {tab === "roadmap"   && <Roadmap />}
        </div>
      </div>

      {showBook  && <BookModal onClose={() => setShowBook(false)} onBook={() => {}} />}
      {showLegal && <LegalModal onClose={() => setShowLegal(false)} />}
    </>
  );
}
