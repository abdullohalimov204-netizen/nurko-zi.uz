import { useState, useEffect, useRef, useCallback } from "react";

// ─── DATA ────────────────────────────────────────────────────────────────────
const CHILDREN = [
  { name:"Davron",  sn:"Karimov",   grp:"katta",     gl:"Katta guruh",      parent:"Karimov Sanjar",    phone:"+998901234567" },
  { name:"Nodira",  sn:"Yusupova",  grp:"orta",      gl:"O'rta guruh",      parent:"Yusupova Dilnoza",  phone:"+998907654321" },
  { name:"Sherzod", sn:"Toshmatov", grp:"kichik",    gl:"Kichik guruh",     parent:"Toshmatov Bahodir", phone:"+998901112233" },
  { name:"Malika",  sn:"Rahimova",  grp:"tayyorlov", gl:"Tayyorlov guruhi", parent:"Rahimova Gulnora",  phone:"+998903344556" },
  { name:"Amir",    sn:"Ergashev",  grp:"katta",     gl:"Katta guruh",      parent:"Ergashev Timur",    phone:"+998905566778" },
  { name:"Kamola",  sn:"Nazarova",  grp:"orta",      gl:"O'rta guruh",      parent:"Nazarova Shahlo",   phone:"+998904455667" },
];

const CAMS = {
  kichik:    [{id:"Ch1",n:"O'yin xonasi",icon:"🧸",bg:"#06101a"},{id:"Ch2",n:"Yotoqxona",icon:"🛏",bg:"#0a1a18"},{id:"Ch3",n:"Bolalar hududi",icon:"🌸",bg:"#150a20"}],
  orta:      [{id:"O1", n:"Sinf xonasi", icon:"📚",bg:"#081a10"},{id:"O2", n:"Yotoqxona",icon:"🛏",bg:"#180e00"},{id:"O3",n:"Ovqatlanish joyi",icon:"🍽",bg:"#100820"}],
  katta:     [{id:"K1", n:"O'yin xonasi",icon:"🧸",bg:"#0a1028"},{id:"K2", n:"Yotoqxona",icon:"🛏",bg:"#061a0c"},{id:"K3",n:"Ovqatlanish joyi",icon:"🍽",bg:"#1a0a08"}],
  tayyorlov: [{id:"T1", n:"Sinf xonasi", icon:"✏️",bg:"#100618"},{id:"T2", n:"Yotoqxona",icon:"🛏",bg:"#06181a"},{id:"T3",n:"Sport zali",     icon:"⚽",bg:"#0e1800"}],
};

const USERS = [
  {i:"KS",p:"Karimov Sanjar",    c:"Karimov Davron",    g:"Katta guruh",     ph:"+998901234567",on:true},
  {i:"YD",p:"Yusupova Dilnoza",  c:"Yusupova Nodira",   g:"O'rta guruh",     ph:"+998907654321",on:true},
  {i:"TB",p:"Toshmatov Bahodir", c:"Toshmatov Sherzod", g:"Kichik guruh",    ph:"+998901112233",on:true},
  {i:"RG",p:"Rahimova Gulnora",  c:"Rahimova Malika",   g:"Tayyorlov guruhi",ph:"+998903344556",on:true},
  {i:"ET",p:"Ergashev Timur",    c:"Ergashev Amir",     g:"Katta guruh",     ph:"+998905566778",on:true},
  {i:"NS",p:"Nazarova Shahlo",   c:"Nazarova Kamola",   g:"O'rta guruh",     ph:"+998904455667",on:false},
];

const ATT = [
  {n:"Karimov Davron",   g:"Katta guruh",    keldi:"08:05",ketdi:"—",s:"present"},
  {n:"Yusupova Nodira",  g:"O'rta guruh",    keldi:"08:12",ketdi:"—",s:"present"},
  {n:"Toshmatov Sherzod",g:"Kichik guruh",   keldi:"08:20",ketdi:"14:30",s:"left"},
  {n:"Rahimova Malika",  g:"Tayyorlov guruhi",keldi:"08:08",ketdi:"—",s:"present"},
  {n:"Ergashev Amir",    g:"Katta guruh",    keldi:"—",ketdi:"—",s:"absent"},
  {n:"Nazarova Kamola",  g:"O'rta guruh",    keldi:"08:35",ketdi:"—",s:"present"},
];

const LOGS = [
  {p:"Karimov Sanjar",   c:"Karimov Davron",  g:"Katta",  cam:"K2 — Yotoqxona",  t:"16.05.2026 10:15",d:"15 daqiqa",s:"ok"},
  {p:"Yusupova Dilnoza", c:"Yusupova Nodira", g:"O'rta",  cam:"O1 — Sinf xonasi",t:"16.05.2026 09:45",d:"22 daqiqa",s:"ok"},
  {p:"Ergashev Timur",   c:"Ergashev Amir",   g:"Katta",  cam:"K1 — O'yin xonasi",t:"16.05.2026 11:30",d:"5 daqiqa", s:"ok"},
  {p:"Sobirov Alisher",  c:"Sobirov Rustam",  g:"Tayyorl.",cam:"T3 — Sport zali", t:"16.05.2026 14:20",d:"25 daqiqa",s:"blocked"},
];

const NOTIFS = [
  {title:"Navro'z bayrami tadbiri",  body:"Ertaga soat 10:00 da bog'chamizda Navro'z bayrami.",to:"Barcha",type:"📢",t:"16.05 · 09:00"},
  {title:"Katta guruh — majlis",     body:"17-may, juma kuni soat 18:00 da majlis bo'ladi.",  to:"Katta guruh",type:"📅",t:"15.05 · 15:30"},
];

// ─── HELPERS ─────────────────────────────────────────────────────────────────
const fmt = d => d.toLocaleTimeString("uz-UZ");
const fmtFull = d => d.toLocaleString("uz-UZ");

// ─── CAMERA CANVAS ───────────────────────────────────────────────────────────
function CameraCanvas({ camId, bg, size = "full" }) {
  const ref = useRef(null);
  const animRef = useRef(null);
  useEffect(() => {
    const canvas = ref.current; if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const W = canvas.width, H = canvas.height;
    const figs = Array.from({ length: 4 + Math.floor(Math.random() * 3) }, (_, i) => ({
      x: 60 + i * (W / 5), y: H * 0.58 + Math.random() * 30,
      r: 9 + Math.random() * 5, vx: (Math.random() - 0.5) * 0.5,
      phase: i * 1.3, hue: 190 + i * 25
    }));
    let fr = 0;
    const draw = () => {
      fr++;
      ctx.fillStyle = bg || "#0a1020"; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = "rgba(255,255,255,.02)"; ctx.fillRect(0, H * 0.68, W, H * 0.32);
      ctx.strokeStyle = "rgba(255,255,255,.012)"; ctx.lineWidth = 1;
      for (let i = 0; i <= 8; i++) { ctx.beginPath(); ctx.moveTo(W * 0.5, H * 0.3); ctx.lineTo(i * W / 8, H); ctx.stroke(); }
      figs.forEach(f => {
        f.x += f.vx; f.phase += 0.018;
        f.y = H * 0.6 + Math.sin(f.phase) * 4;
        if (f.x < f.r || f.x > W - f.r) f.vx *= -1;
        ctx.fillStyle = "rgba(0,0,0,.1)"; ctx.beginPath(); ctx.ellipse(f.x, H * 0.71, f.r * 0.9, f.r * 0.14, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = `hsla(${f.hue},45%,50%,.55)`; ctx.beginPath(); ctx.ellipse(f.x, f.y + f.r * 1.5, f.r * 0.7, f.r * 1.5, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = `hsla(${f.hue + 15},40%,62%,.7)`; ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2); ctx.fill();
      });
      for (let y = 0; y < H; y += 3) { ctx.fillStyle = "rgba(0,0,0,.022)"; ctx.fillRect(0, y, W, 1); }
      if (fr % 4 === 0) for (let k = 0; k < 100; k++) {
        ctx.fillStyle = `rgba(255,255,255,${Math.random() * 0.03})`; ctx.fillRect(Math.random() * W, Math.random() * H, Math.random() * 1.5, Math.random() * 1.5);
      }
      const vg = ctx.createRadialGradient(W / 2, H / 2, H * 0.25, W / 2, H / 2, H * 0.75);
      vg.addColorStop(0, "transparent"); vg.addColorStop(1, "rgba(0,0,0,.35)");
      ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = "rgba(255,255,255,.28)"; ctx.font = `${size === "full" ? 10 : 8}px monospace`;
      ctx.fillText(new Date().toLocaleTimeString("uz-UZ"), 6, H - 6);
      ctx.fillText("CAM-" + camId, W - 56, H - 6);
      animRef.current = requestAnimationFrame(draw);
    };
    draw();
    return () => { if (animRef.current) cancelAnimationFrame(animRef.current); };
  }, [camId, bg]);
  const w = size === "full" ? 640 : 320, h = size === "full" ? 360 : 200;
  return <canvas ref={ref} width={w} height={h} style={{ width: "100%", height: "100%", display: "block" }} />;
}

// ─── TOAST ───────────────────────────────────────────────────────────────────
function useToast() {
  const [toasts, setToasts] = useState([]);
  const show = useCallback((msg, type = "ok") => {
    const id = Date.now();
    setToasts(t => [...t, { id, msg, type }]);
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 3200);
  }, []);
  return { toasts, show };
}

// ─── MAIN APP ─────────────────────────────────────────────────────────────────
export default function App() {
  const [screen, setScreen] = useState("landing");
  const [currentUser, setCurrentUser] = useState(null);
  const [clock, setClock] = useState(new Date());
  const [suggestions, setSuggestions] = useState([]);
  const { toasts, show: toast } = useToast();

  useEffect(() => {
    const iv = setInterval(() => setClock(new Date()), 1000);
    return () => clearInterval(iv);
  }, []);

  const goHome = () => { setScreen("landing"); setCurrentUser(null); };

  return (
    <div style={{ fontFamily: "'JetBrains Mono', 'Courier New', monospace", background: "#07090f", color: "#dde4f0", minHeight: "100vh", overflow: "hidden" }}>
      {/* TOPBAR */}
      <div style={{ position: "fixed", top: 0, left: 0, right: 0, height: 52, background: "rgba(7,9,15,.95)", backdropFilter: "blur(16px)", borderBottom: "1px solid #1a2a45", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 18px", zIndex: 500 }}>
        <div onClick={goHome} style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer" }}>
          <div style={{ width: 32, height: 32, borderRadius: 8, background: "linear-gradient(135deg,#1d4fd8,#06b6d4)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, boxShadow: "0 0 20px rgba(6,182,212,.3)" }}>👁</div>
          <span style={{ fontSize: 15, fontWeight: 800, color: "#fff" }}>NurKo'z <span style={{ fontSize: 9, background: "rgba(37,99,235,.15)", border: "1px solid rgba(59,130,246,.2)", color: "#93c5fd", padding: "1px 6px", borderRadius: 4 }}>v3</span></span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          {currentUser && <span style={{ fontSize: 11, color: "#7a91b8", background: "#182035", border: "1px solid #22365a", borderRadius: 6, padding: "3px 10px" }}>{currentUser.role === "dir" ? "👔 Direktor" : `👤 ${currentUser.parent}`}</span>}
          <span style={{ fontFamily: "monospace", fontSize: 11, color: "#7a91b8", background: "#121828", border: "1px solid #1a2a45", borderRadius: 6, padding: "3px 10px" }}>{fmt(clock)}</span>
          {currentUser && <button onClick={goHome} style={{ padding: "4px 12px", borderRadius: 6, border: "1px solid #22365a", background: "transparent", color: "#7a91b8", fontSize: 11, cursor: "pointer" }}>Chiqish ✕</button>}
        </div>
      </div>

      {/* SCREENS */}
      <div style={{ paddingTop: 52 }}>
        {screen === "landing"   && <Landing onParent={() => setScreen("plogin")} onDir={() => setScreen("dlogin")} />}
        {screen === "plogin"    && <ParentLogin onSuccess={(u) => { setCurrentUser(u); setScreen("pcabinet"); }} onBack={goHome} toast={toast} />}
        {screen === "pcabinet"  && <ParentCabinet user={currentUser} suggestions={suggestions} onAddSugg={(s) => setSuggestions(p => [s, ...p])} toast={toast} />}
        {screen === "dlogin"    && <DirLogin onSuccess={() => { setCurrentUser({ role: "dir" }); setScreen("director"); }} onBack={goHome} toast={toast} />}
        {screen === "director"  && <DirectorPanel suggestions={suggestions} toast={toast} />}
      </div>

      {/* TOASTS */}
      <div style={{ position: "fixed", bottom: 20, right: 20, zIndex: 9999, display: "flex", flexDirection: "column", gap: 8, pointerEvents: "none" }}>
        {toasts.map(t => (
          <div key={t.id} style={{ padding: "10px 15px", borderRadius: 10, borderLeft: `3px solid ${t.type === "ok" ? "#00e87a" : t.type === "err" ? "#ef4444" : "#22d3ee"}`, background: t.type === "ok" ? "rgba(0,20,10,.92)" : t.type === "err" ? "rgba(20,0,0,.92)" : "rgba(0,10,25,.92)", color: t.type === "ok" ? "#6ee7b7" : t.type === "err" ? "#fca5a5" : "#67e8f9", fontSize: 12, fontWeight: 500, maxWidth: 280, backdropFilter: "blur(12px)" }}>
            {t.msg}
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── LANDING ─────────────────────────────────────────────────────────────────
function Landing({ onParent, onDir }) {
  return (
    <div style={{ minHeight: "calc(100vh - 52px)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "2rem 1rem", textAlign: "center", position: "relative", overflow: "hidden" }}>
      {/* Background */}
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse 80% 50% at 50% -10%,rgba(37,99,235,.1),transparent),radial-gradient(ellipse 60% 40% at 80% 60%,rgba(6,182,212,.06),transparent)", pointerEvents: "none" }} />
      <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(#1a2a45 1px,transparent 1px),linear-gradient(90deg,#1a2a45 1px,transparent 1px)", backgroundSize: "50px 50px", opacity: 0.18, pointerEvents: "none" }} />
      <div style={{ position: "relative", zIndex: 1, maxWidth: 640 }}>
        <div style={{ display: "inline-flex", alignItems: "center", gap: 7, padding: "5px 14px", borderRadius: 20, border: "1px solid rgba(34,211,238,.18)", background: "rgba(34,211,238,.04)", fontSize: 11, color: "#22d3ee", fontWeight: 600, marginBottom: "1.5rem" }}>
          🔒 SSL · Biometrik Face ID · Real-vaqt stream
        </div>
        <h1 style={{ fontSize: "clamp(1.8rem,5vw,3rem)", fontWeight: 800, lineHeight: 1.1, letterSpacing: -1, marginBottom: "1rem", color: "#fff" }}>
          Farzandingiz xavfsizligi —<br />
          <span style={{ background: "linear-gradient(135deg,#60a5fa,#22d3ee)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>doim ko'z oldingizda</span>
        </h1>
        <p style={{ fontSize: ".95rem", color: "#7a91b8", maxWidth: 440, margin: "0 auto 2.5rem", lineHeight: 1.75 }}>
          NurKo'z — zamonaviy bog'cha nazorat tizimi. Uch bosqichli biometrik himoya, jonli video efir va to'liq shaffof boshqaruv.
        </p>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem", maxWidth: 540, margin: "0 auto" }}>
          <RoleCard icon="👩‍👦" title="Ota-ona kabineti" desc="Farzandingiz guruhini jonli kuzating. Faqat ruxsat etilgan kameralar ko'rsatiladi." color="37,99,235" onClick={onParent} />
          <RoleCard icon="🏫" title="Direktor paneli" desc="Tizim boshqaruvi — faqat vakolatli xodimlar uchun. Maxsus kirish kodi talab etiladi." color="245,158,11" onClick={onDir} />
        </div>
        <div style={{ display: "flex", gap: "2rem", marginTop: "3rem", justifyContent: "center", flexWrap: "wrap" }}>
          {[["12","KAMERA"],["4","GURUH"],["48","BOLA"],["43","OTA-ONA"]].map(([n, l]) => (
            <div key={l} style={{ textAlign: "center" }}>
              <div style={{ fontSize: "1.7rem", fontWeight: 800, color: "#fff" }}>{n}</div>
              <div style={{ fontSize: 10, color: "#3d5278", marginTop: 2, letterSpacing: ".5px" }}>{l}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function RoleCard({ icon, title, desc, color, onClick }) {
  const [hov, setHov] = useState(false);
  return (
    <div onClick={onClick} onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
      style={{ background: "#121828", border: `1px solid ${hov ? `rgba(${color},.5)` : "#22365a"}`, borderRadius: 16, padding: "1.75rem", cursor: "pointer", transition: "all .25s", textAlign: "left", transform: hov ? "translateY(-3px)" : "none", boxShadow: hov ? `0 8px 24px rgba(${color},.15)` : "none" }}>
      <div style={{ width: 46, height: 46, borderRadius: 11, background: `rgba(${color},.15)`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, marginBottom: ".9rem" }}>{icon}</div>
      <h3 style={{ fontSize: 14, fontWeight: 700, color: "#fff", marginBottom: ".35rem" }}>{title}</h3>
      <p style={{ fontSize: 11, color: "#7a91b8", lineHeight: 1.6 }}>{desc}</p>
      <div style={{ position: "absolute", top: "1.4rem", right: "1.4rem", color: "#3d5278", fontSize: 16 }}>→</div>
    </div>
  );
}

// ─── PARENT LOGIN ─────────────────────────────────────────────────────────────
function ParentLogin({ onSuccess, onBack, toast }) {
  const [nm, setNm] = useState(""); const [sn, setSn] = useState(""); const [gr, setGr] = useState(""); const [err, setErr] = useState("");
  const login = () => {
    if (!nm || !sn || !gr) { setErr("⚠️ Barcha maydonlarni to'ldiring."); return; }
    const found = CHILDREN.find(c => c.name.toLowerCase() === nm.toLowerCase() && c.sn.toLowerCase() === sn.toLowerCase() && c.grp === gr);
    if (!found) { setErr("❌ Ma'lumotlar topilmadi. Qayta tekshiring."); return; }
    toast(`Xush kelibsiz, ${found.parent}!`, "ok");
    onSuccess({ ...found, role: "parent" });
  };
  return (
    <LoginShell icon="👩‍👦" title="Ota-ona kabineti" sub="Farzandingizning ma'lumotlarini kiriting" accentColor="37,99,235">
      {err && <div style={{ background: "rgba(239,68,68,.08)", border: "1px solid rgba(239,68,68,.2)", borderRadius: 8, padding: "9px 12px", fontSize: 11, color: "#fca5a5", marginBottom: ".9rem" }}>{err}</div>}
      <Field label="BOLANING ISMI" value={nm} onChange={e => { setNm(e.target.value); setErr(""); }} placeholder="Masalan: Davron" />
      <Field label="BOLANING FAMILIYASI" value={sn} onChange={e => { setSn(e.target.value); setErr(""); }} placeholder="Masalan: Karimov" />
      <div style={{ marginBottom: ".85rem" }}>
        <label style={{ display: "block", fontSize: 10, fontWeight: 700, color: "#3d5278", marginBottom: 5, letterSpacing: ".6px" }}>GURUH</label>
        <select value={gr} onChange={e => { setGr(e.target.value); setErr(""); }} style={inputStyle}>
          <option value="">— Guruhni tanlang —</option>
          <option value="kichik">Kichik guruh (3–4 yosh)</option>
          <option value="orta">O'rta guruh (4–5 yosh)</option>
          <option value="katta">Katta guruh (5–6 yosh)</option>
          <option value="tayyorlov">Tayyorlov guruhi (6–7 yosh)</option>
        </select>
      </div>
      <button onClick={login} style={btnPrimStyle}>Kirish →</button>
      <button onClick={onBack} style={{ ...btnGhostStyle, marginTop: 8 }}>← Orqaga</button>
      <div style={{ background: "rgba(37,99,235,.08)", border: "1px solid rgba(59,130,246,.15)", borderRadius: 8, padding: "8px 12px", fontSize: 11, color: "#93c5fd", marginTop: "1rem", lineHeight: 1.6 }}>
        💡 Demo: Ism <strong>Davron</strong> · Familiya <strong>Karimov</strong> · <strong>Katta guruh</strong>
      </div>
    </LoginShell>
  );
}

// ─── DIRECTOR LOGIN ───────────────────────────────────────────────────────────
function DirLogin({ onSuccess, onBack, toast }) {
  const [user, setUser] = useState("admin"); const [pass, setPass] = useState(""); const [show, setShow] = useState(false); const [err, setErr] = useState("");
  const login = () => {
    if (user === "admin" && pass === "1234") { toast("Xush kelibsiz, Direktor!", "ok"); onSuccess(); }
    else { setErr("❌ Login yoki parol noto'g'ri."); toast("Autentifikatsiya muvaffaqiyatsiz", "err"); }
  };
  return (
    <LoginShell icon="🏫" title="Direktor paneli" sub="Kirish uchun maxsus kod kiriting" accentColor="245,158,11">
      {err && <div style={{ background: "rgba(239,68,68,.08)", border: "1px solid rgba(239,68,68,.2)", borderRadius: 8, padding: "9px 12px", fontSize: 11, color: "#fca5a5", marginBottom: ".9rem" }}>{err}</div>}
      <Field label="FOYDALANUVCHI NOMI" value={user} onChange={e => { setUser(e.target.value); setErr(""); }} placeholder="admin" />
      <div style={{ marginBottom: ".85rem" }}>
        <label style={{ display: "block", fontSize: 10, fontWeight: 700, color: "#3d5278", marginBottom: 5, letterSpacing: ".6px" }}>PAROL</label>
        <div style={{ position: "relative" }}>
          <input type={show ? "text" : "password"} value={pass} onChange={e => { setPass(e.target.value); setErr(""); }} onKeyDown={e => e.key === "Enter" && login()} placeholder="••••••••" style={{ ...inputStyle, paddingRight: 38 }} />
          <button onClick={() => setShow(s => !s)} style={{ position: "absolute", right: 10, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", fontSize: 14, color: "#3d5278" }}>{show ? "🙈" : "👁"}</button>
        </div>
      </div>
      <button onClick={login} style={btnPrimStyle}>Kirish →</button>
      <button onClick={onBack} style={{ ...btnGhostStyle, marginTop: 8 }}>← Orqaga</button>
      <div style={{ background: "rgba(245,158,11,.08)", border: "1px solid rgba(245,158,11,.15)", borderRadius: 8, padding: "8px 12px", fontSize: 11, color: "#fcd34d", marginTop: "1rem", lineHeight: 1.6 }}>
        💡 Demo: Login <strong>admin</strong> · Parol <strong>1234</strong>
      </div>
    </LoginShell>
  );
}

function LoginShell({ icon, title, sub, accentColor, children }) {
  return (
    <div style={{ minHeight: "calc(100vh - 52px)", display: "flex", alignItems: "center", justifyContent: "center", padding: "1.5rem 1rem", background: `radial-gradient(ellipse at 50% 0%,rgba(${accentColor},.06),transparent 60%)` }}>
      <div style={{ width: "100%", maxWidth: 380, background: "#121828", border: "1px solid #22365a", borderRadius: 20, padding: "2rem", boxShadow: "0 8px 32px rgba(0,0,0,.5)" }}>
        <div style={{ width: 60, height: 60, borderRadius: 16, background: `rgba(${accentColor},.12)`, border: `1px solid rgba(${accentColor},.2)`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 26, margin: "0 auto 1.25rem" }}>{icon}</div>
        <div style={{ textAlign: "center", marginBottom: "1.5rem" }}>
          <h2 style={{ fontSize: "1.1rem", fontWeight: 700, color: "#fff" }}>{title}</h2>
          <p style={{ fontSize: 12, color: "#7a91b8", marginTop: ".25rem" }}>{sub}</p>
        </div>
        {children}
      </div>
    </div>
  );
}

// ─── PARENT CABINET ───────────────────────────────────────────────────────────
function ParentCabinet({ user, suggestions, onAddSugg, toast }) {
  const [tab, setTab] = useState("cams");
  const myCamList = CAMS[user.grp] || [];
  return (
    <div style={{ padding: "1.25rem" }}>
      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: ".75rem", marginBottom: "1.25rem" }}>
        <div>
          <h2 style={{ fontSize: "1rem", fontWeight: 700, color: "#fff" }}>{user.gl} — Ota-ona kabineti</h2>
          <p style={{ fontSize: 11, color: "#7a91b8" }}>{user.name} {user.sn} · {user.parent}</p>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: ".5rem" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 5, padding: "4px 11px", borderRadius: 7, border: "1px solid rgba(239,68,68,.25)", background: "rgba(239,68,68,.05)", fontSize: 10, fontWeight: 700, color: "#f87171" }}>
            <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#ef4444", display: "inline-block", animation: "pulse 1.2s infinite" }} />
            JONLI EFIR
          </div>
        </div>
      </div>

      {/* Tabs — ONLY 2 tabs: cameras + suggestions */}
      <div style={{ display: "flex", gap: ".5rem", marginBottom: "1.25rem", background: "#121828", border: "1px solid #1a2a45", borderRadius: 10, padding: 4, width: "fit-content" }}>
        {[["cams","📹 Kameralar"],["sugg","📝 Taklif va shikoyatlar"]].map(([id, label]) => (
          <div key={id} onClick={() => setTab(id)} style={{ padding: "7px 18px", borderRadius: 7, fontSize: 12, fontWeight: 600, cursor: "pointer", transition: "all .25s", background: tab === id ? "#2563eb" : "transparent", color: tab === id ? "#fff" : "#7a91b8", boxShadow: tab === id ? "0 2px 8px rgba(37,99,235,.35)" : "none" }}>{label}</div>
        ))}
      </div>

      {tab === "cams" && (
        <div>
          <div style={{ background: "rgba(34,211,238,.04)", border: "1px solid rgba(34,211,238,.1)", borderRadius: 9, padding: "8px 13px", fontSize: 11, color: "#22d3ee", marginBottom: "1.1rem", display: "flex", alignItems: "center", gap: 8 }}>
            🔒 Faqat <strong style={{ margin: "0 4px", color: "#fff" }}>{user.gl}</strong> guruhiga ruxsat berilgan · Boshqa guruhlar bloklangan
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(300px,1fr))", gap: "1rem" }}>
            {myCamList.map((cam, i) => (
              <CamTile key={cam.id} cam={cam} grpLabel={user.gl} defaultSel={i === 0} />
            ))}
          </div>
        </div>
      )}

      {tab === "sugg" && (
        <SuggestionsPage suggestions={suggestions.filter(s => s.from === user.parent)} onAdd={(s) => onAddSugg({ ...s, from: user.parent, t: new Date().toLocaleString("uz-UZ") })} toast={toast} />
      )}
    </div>
  );
}

function CamTile({ cam, grpLabel, defaultSel }) {
  const [sel, setSel] = useState(defaultSel);
  return (
    <div onClick={() => setSel(s => !s)} style={{ background: "#121828", border: `1px solid ${sel ? "#3b82f6" : "#22365a"}`, borderRadius: 16, overflow: "hidden", cursor: "pointer", transition: "all .22s", boxShadow: sel ? "0 0 0 1px #3b82f6,0 8px 24px rgba(37,99,235,.15)" : "none" }}>
      <div style={{ position: "relative", aspectRatio: "16/9", background: "#000", overflow: "hidden" }}>
        <CameraCanvas camId={cam.id} bg={cam.bg} />
        <div style={{ position: "absolute", top: 0, left: 0, right: 0, padding: "8px 10px", display: "flex", justifyContent: "space-between", alignItems: "flex-start", background: "linear-gradient(to bottom,rgba(0,0,0,.65),transparent)" }}>
          <div style={{ background: "rgba(220,38,38,.88)", borderRadius: 4, padding: "2px 7px", fontSize: 9, fontWeight: 800, color: "#fff" }}>● LIVE</div>
          <span style={{ fontFamily: "monospace", fontSize: 9, color: "rgba(255,255,255,.5)" }}>{new Date().toLocaleTimeString("uz-UZ")}</span>
        </div>
        <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, padding: "6px 10px", background: "linear-gradient(to top,rgba(0,0,0,.7),transparent)", display: "flex", justifyContent: "space-between" }}>
          <span style={{ fontFamily: "monospace", fontSize: 9, color: "rgba(255,255,255,.35)" }}>CAM {cam.id} · {cam.n}</span>
          <span style={{ fontFamily: "monospace", fontSize: 9, color: "rgba(255,255,255,.35)" }}>● REC</span>
        </div>
      </div>
      <div style={{ padding: "10px 13px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div>
          <div style={{ fontSize: 13, fontWeight: 600, color: "#fff" }}>{cam.icon} {cam.n}</div>
          <div style={{ fontSize: 10, color: "#7a91b8", marginTop: 1 }}>Kamera {cam.id} · {grpLabel}</div>
        </div>
        <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#00e87a" }} />
      </div>
    </div>
  );
}

// ─── SUGGESTIONS (PARENT SIDE) ────────────────────────────────────────────────
function SuggestionsPage({ suggestions, onAdd, toast }) {
  const [type, setType] = useState("taklif");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");

  const send = () => {
    if (!title || !body) { toast("Sarlavha va matnni to'ldiring", "err"); return; }
    onAdd({ type, title, body });
    setTitle(""); setBody("");
    toast(type === "taklif" ? "Taklifingiz yuborildi — rahmat! 💡" : "Shikoyatingiz qabul qilindi ⚠️", "ok");
  };

  return (
    <div style={{ maxWidth: 620 }}>
      <div style={{ background: "#121828", border: "1px solid #22365a", borderRadius: 12, padding: "1.5rem", marginBottom: "1.25rem" }}>
        <div style={{ fontSize: 11, fontWeight: 700, color: "#7a91b8", marginBottom: ".9rem", letterSpacing: ".3px" }}>YANGI YOZUV QOLDIRISH</div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: ".75rem", marginBottom: ".75rem" }}>
          <div>
            <label style={{ display: "block", fontSize: 10, fontWeight: 700, color: "#3d5278", marginBottom: 5, letterSpacing: ".6px" }}>TURI</label>
            <select value={type} onChange={e => setType(e.target.value)} style={inputStyle}>
              <option value="taklif">💡 Taklif</option>
              <option value="shikoyat">⚠️ Shikoyat</option>
            </select>
          </div>
          <div>
            <label style={{ display: "block", fontSize: 10, fontWeight: 700, color: "#3d5278", marginBottom: 5, letterSpacing: ".6px" }}>SARLAVHA</label>
            <input value={title} onChange={e => setTitle(e.target.value)} placeholder="Qisqa sarlavha..." style={inputStyle} />
          </div>
        </div>
        <Field label="MATN" value={body} onChange={e => setBody(e.target.value)} placeholder="Batafsil yozing..." textarea />
        <button onClick={send} style={btnPrimStyle}>📤 Yuborish</button>
      </div>

      <div style={{ fontSize: 11, fontWeight: 600, color: "#7a91b8", marginBottom: ".6rem" }}>Mening yozuvlarim ({suggestions.length})</div>
      {suggestions.length === 0 && (
        <div style={{ textAlign: "center", padding: "2rem", color: "#3d5278", fontSize: 12 }}>Hali yozuv yo'q</div>
      )}
      <div style={{ display: "flex", flexDirection: "column", gap: ".6rem" }}>
        {suggestions.map((s, i) => (
          <div key={i} style={{ background: "#121828", border: "1px solid #22365a", borderLeft: `3px solid ${s.type === "taklif" ? "#00e87a" : "#ef4444"}`, borderRadius: 10, padding: ".9rem 1rem", display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "1rem" }}>
            <div>
              <div style={{ fontSize: 12, fontWeight: 600, color: "#fff", marginBottom: 3 }}>{s.title}</div>
              <div style={{ fontSize: 11, color: "#7a91b8", lineHeight: 1.5 }}>{s.body}</div>
              <div style={{ fontSize: 10, color: "#3d5278", marginTop: 4, fontFamily: "monospace" }}>{s.t}</div>
            </div>
            <span style={{ background: s.type === "taklif" ? "rgba(0,232,122,.08)" : "rgba(239,68,68,.08)", color: s.type === "taklif" ? "#4ade80" : "#f87171", border: `1px solid ${s.type === "taklif" ? "rgba(0,232,122,.15)" : "rgba(239,68,68,.15)"}`, padding: "2px 8px", borderRadius: 5, fontSize: 9, fontWeight: 700, whiteSpace: "nowrap" }}>
              {s.type === "taklif" ? "💡 Taklif" : "⚠️ Shikoyat"}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── DIRECTOR PANEL ───────────────────────────────────────────────────────────
function DirectorPanel({ suggestions, toast }) {
  const [page, setPage] = useState("ov");
  const [users, setUsers] = useState(USERS);
  const [notifList, setNotifList] = useState(NOTIFS);

  const menuItems = [
    { id: "ov",       icon: "⊞",  label: "Umumiy ko'rinish" },
    { id: "allcams",  icon: "📹", label: "Barcha kameralar" },
    { id: "logs",     icon: "📋", label: "Audit jurnali",    badge: LOGS.length },
    { id: "users",    icon: "👥", label: "Foydalanuvchilar" },
    { id: "att",      icon: "📅", label: "Davomat" },
    { id: "notif",    icon: "🔔", label: "E'lonlar" },
    { id: "dsug",     icon: "💬", label: "Taklif & Shikoyatlar", badge: suggestions.length || null },
    { id: "reports",  icon: "📊", label: "Hisobotlar" },
    { id: "sched",    icon: "⏰", label: "Jadval & Sozlamalar" },
    { id: "settings", icon: "⚙️", label: "Tizim sozlamalari" },
  ];

  return (
    <div style={{ display: "grid", gridTemplateColumns: "196px 1fr", minHeight: "calc(100vh - 52px)" }}>
      {/* SIDEBAR */}
      <div style={{ background: "#0d1120", borderRight: "1px solid #1a2a45", display: "flex", flexDirection: "column", position: "sticky", top: 52, height: "calc(100vh - 52px)", overflowY: "auto" }}>
        <div style={{ padding: ".75rem 10px", borderBottom: "1px solid rgba(26,42,69,.5)" }}>
          <div style={{ fontSize: 9, fontWeight: 700, color: "#3d5278", letterSpacing: "1.2px", padding: "0 8px", marginBottom: ".4rem" }}>ASOSIY</div>
          {menuItems.slice(0, 3).map(m => <SideItem key={m.id} {...m} active={page === m.id} onClick={() => setPage(m.id)} />)}
        </div>
        <div style={{ padding: ".75rem 10px", borderBottom: "1px solid rgba(26,42,69,.5)" }}>
          <div style={{ fontSize: 9, fontWeight: 700, color: "#3d5278", letterSpacing: "1.2px", padding: "0 8px", marginBottom: ".4rem" }}>BOSHQARUV</div>
          {menuItems.slice(3, 7).map(m => <SideItem key={m.id} {...m} active={page === m.id} onClick={() => setPage(m.id)} />)}
        </div>
        <div style={{ padding: ".75rem 10px" }}>
          <div style={{ fontSize: 9, fontWeight: 700, color: "#3d5278", letterSpacing: "1.2px", padding: "0 8px", marginBottom: ".4rem" }}>HISOBOTLAR</div>
          {menuItems.slice(7).map(m => <SideItem key={m.id} {...m} active={page === m.id} onClick={() => setPage(m.id)} />)}
        </div>
        <div style={{ marginTop: "auto", padding: ".75rem 10px", borderTop: "1px solid #1a2a45" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 10px", borderRadius: 9, background: "#121828", border: "1px solid #1a2a45" }}>
            <div style={{ width: 32, height: 32, borderRadius: "50%", background: "linear-gradient(135deg,#2563eb,#22d3ee)", color: "#fff", fontSize: 12, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center" }}>D</div>
            <div>
              <div style={{ fontSize: 11, fontWeight: 600, color: "#dde4f0" }}>Direktor</div>
              <div style={{ fontSize: 9, color: "#3d5278" }}>Admin · Superuser</div>
            </div>
          </div>
        </div>
      </div>

      {/* MAIN */}
      <div style={{ background: "#07090f", padding: "1.25rem", overflowY: "auto", minHeight: "calc(100vh - 52px)" }}>
        {page === "ov"       && <DirOverview />}
        {page === "allcams"  && <AllCams />}
        {page === "logs"     && <AuditLog />}
        {page === "users"    && <UsersPage users={users} setUsers={setUsers} toast={toast} />}
        {page === "att"      && <AttPage toast={toast} />}
        {page === "notif"    && <NotifPage notifList={notifList} setNotifList={setNotifList} toast={toast} />}
        {page === "dsug"     && <DirSuggestions suggestions={suggestions} />}
        {page === "reports"  && <ReportsPage toast={toast} />}
        {page === "sched"    && <SchedulePage toast={toast} />}
        {page === "settings" && <SettingsPage toast={toast} />}
      </div>
    </div>
  );
}

function SideItem({ icon, label, badge, active, onClick }) {
  return (
    <div onClick={onClick} style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 10px", borderRadius: 8, fontSize: 12, color: active ? "#93c5fd" : "#7a91b8", background: active ? "rgba(37,99,235,.12)" : "transparent", cursor: "pointer", transition: "all .18s", fontWeight: 500, marginBottom: 1, position: "relative" }}>
      <span style={{ fontSize: 13 }}>{icon}</span>
      <span style={{ flex: 1 }}>{label}</span>
      {badge ? <span style={{ background: "#ef4444", color: "#fff", borderRadius: 8, padding: "1px 5px", fontSize: 9, fontWeight: 700 }}>{badge}</span> : null}
    </div>
  );
}

// ─── DIRECTOR SUB-PAGES ───────────────────────────────────────────────────────
function DirOverview() {
  const stats = [["11/12","ONLINE KAMERA"],["5","HOZIR KUZATMOQDA"],["43","BUGUNGI KIRISHLAR"],["41/48","DAVOMAT"]];
  return (
    <div>
      <DPageHd title="📊 Umumiy ko'rinish" />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: ".75rem", marginBottom: "1.1rem" }}>
        {stats.map(([v, l]) => (
          <div key={l} style={{ background: "#121828", border: "1px solid #22365a", borderRadius: 10, padding: ".9rem 1rem" }}>
            <div style={{ fontSize: 9, fontWeight: 700, color: "#3d5278", letterSpacing: ".6px", marginBottom: ".4rem" }}>{l}</div>
            <div style={{ fontSize: "1.55rem", fontWeight: 800, color: "#fff", fontFamily: "monospace" }}>{v}</div>
          </div>
        ))}
      </div>
      <div style={{ background: "#121828", border: "1px solid #22365a", borderRadius: 10, padding: "1rem", marginBottom: "1rem" }}>
        <div style={{ fontSize: 11, fontWeight: 600, color: "#7a91b8", marginBottom: ".75rem" }}>● Real vaqt — Kim kuzatmoqda</div>
        {LOGS.slice(0, 4).map((l, i) => (
          <div key={i} style={{ display: "flex", gap: 8, padding: "8px 0", borderBottom: i < 3 ? "1px solid rgba(26,42,69,.4)" : "none", fontSize: 11, color: "#7a91b8" }}>
            <div style={{ width: 7, height: 7, borderRadius: "50%", background: "#00e87a", marginTop: 3, flexShrink: 0 }} />
            <div style={{ flex: 1 }}><strong style={{ color: "#dde4f0" }}>{l.p}</strong> — {l.c} ({l.g}) · {l.cam}</div>
            <div style={{ fontFamily: "monospace", fontSize: 10, color: "#3d5278", whiteSpace: "nowrap" }}>{l.t.split(" ")[1]}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function AllCams() {
  const all = Object.entries(CAMS).flatMap(([grp, cams]) => cams.map(c => ({ ...c, grp })));
  return (
    <div>
      <DPageHd title={`📹 Barcha kameralar (${all.length})`} />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(220px,1fr))", gap: ".75rem" }}>
        {all.map(cam => (
          <div key={cam.id} style={{ background: "#121828", border: "1px solid #22365a", borderRadius: 10, overflow: "hidden" }}>
            <div style={{ position: "relative", aspectRatio: "4/3", background: "#000" }}>
              <CameraCanvas camId={cam.id} bg={cam.bg} size="small" />
              <div style={{ position: "absolute", top: 0, left: 0, right: 0, padding: "6px 8px", background: "linear-gradient(to bottom,rgba(0,0,0,.65),transparent)", display: "flex", justifyContent: "space-between" }}>
                <span style={{ background: "rgba(220,38,38,.88)", borderRadius: 4, padding: "2px 6px", fontSize: 9, fontWeight: 800, color: "#fff" }}>LIVE</span>
                <span style={{ fontFamily: "monospace", fontSize: 9, color: "rgba(255,255,255,.4)" }}>{cam.id}</span>
              </div>
            </div>
            <div style={{ padding: "7px 10px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <div>
                <div style={{ fontSize: 11, fontWeight: 600, color: "#dde4f0" }}>{cam.icon} {cam.n}</div>
                <div style={{ fontSize: 10, color: "#7a91b8", marginTop: 1 }}>{cam.grp === "kichik" ? "Kichik" : cam.grp === "orta" ? "O'rta" : cam.grp === "katta" ? "Katta" : "Tayyorlov"} guruh</div>
              </div>
              <div style={{ width: 8, height: 8, borderRadius: "50%", background: cam.id === "O2" ? "#ef4444" : "#00e87a" }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function AuditLog() {
  return (
    <div>
      <DPageHd title="📋 Audit jurnali" />
      <TblWrap title="Kirish jurnali">
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead><tr>{["OTA-ONA","BOLA","GURUH","KAMERA","VAQT","DAVOM.","HOLAT"].map(h => <Th key={h}>{h}</Th>)}</tr></thead>
          <tbody>
            {LOGS.map((l, i) => (
              <tr key={i}>
                <Td prim>{l.p}</Td><Td>{l.c}</Td>
                <Td><Badge c="b">{l.g}</Badge></Td>
                <Td mono>{l.cam}</Td><Td mono>{l.t}</Td>
                <Td style={{ color: "#22d3ee", fontFamily: "monospace", fontSize: 11 }}>{l.d}</Td>
                <Td><Badge c={l.s === "ok" ? "g" : "r"}>{l.s === "ok" ? "✓ OK" : "⛔ Blok"}</Badge></Td>
              </tr>
            ))}
          </tbody>
        </table>
      </TblWrap>
    </div>
  );
}

function UsersPage({ users, setUsers, toast }) {
  const toggle = (i) => {
    const u = [...users]; u[i] = { ...u[i], on: !u[i].on }; setUsers(u);
    toast(u[i].on ? `${u[i].p} — ruxsat berildi` : `${u[i].p} — bloklandi`, u[i].on ? "ok" : "err");
  };
  return (
    <div>
      <DPageHd title={`👥 Foydalanuvchilar (${users.length})`} />
      <TblWrap title="Ota-onalar ro'yxati">
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead><tr>{["","OTA-ONA / BOLA","GURUH","TELEFON","HOLAT","AMAL"].map(h => <Th key={h}>{h}</Th>)}</tr></thead>
          <tbody>
            {users.map((u, i) => (
              <tr key={i}>
                <Td><div style={{ width: 34, height: 34, borderRadius: "50%", background: "rgba(37,99,235,.18)", color: "#93c5fd", fontSize: 11, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center" }}>{u.i}</div></Td>
                <Td prim><div>{u.p}</div><div style={{ fontSize: 10, color: "#7a91b8" }}>{u.c}</div></Td>
                <Td>{u.g}</Td>
                <Td mono>{u.ph}</Td>
                <Td><Badge c={u.on ? "g" : "r"} onClick={() => toggle(i)} style={{ cursor: "pointer" }}>{u.on ? "✓ Faol" : "⛔ Blok"}</Badge></Td>
                <Td><Btn ghost sm onClick={() => toast("Tahrirlash (demo)", "info")}>✏</Btn></Td>
              </tr>
            ))}
          </tbody>
        </table>
      </TblWrap>
    </div>
  );
}

function AttPage({ toast }) {
  return (
    <div>
      <DPageHd title="📅 Davomat" right={<Btn ghost sm onClick={() => toast("Excel yuklab olinmoqda...", "info")}>⬇ Excel</Btn>} />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: ".75rem", marginBottom: "1.1rem" }}>
        {[["48","JAMI","b"],["41","KELDI","g"],["7","KELMADI","r"],["12","KETDI","a"]].map(([n, l, c]) => (
          <div key={l} style={{ background: "#121828", border: "1px solid #22365a", borderRadius: 10, padding: ".9rem 1rem" }}>
            <div style={{ fontSize: 9, fontWeight: 700, color: "#3d5278", letterSpacing: ".6px", marginBottom: ".4rem" }}>{l}</div>
            <div style={{ fontSize: "1.6rem", fontWeight: 800, color: c === "g" ? "#00e87a" : c === "r" ? "#ef4444" : c === "a" ? "#f59e0b" : "#fff", fontFamily: "monospace" }}>{n}</div>
          </div>
        ))}
      </div>
      <TblWrap title="Bugungi davomat jadvali">
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead><tr>{["BOLA","GURUH","KELDI","KETDI","HOLAT"].map(h => <Th key={h}>{h}</Th>)}</tr></thead>
          <tbody>
            {ATT.map((a, i) => (
              <tr key={i}>
                <Td prim>{a.n}</Td>
                <Td><Badge c="b" style={{ fontSize: 9 }}>{a.g}</Badge></Td>
                <Td mono style={{ color: a.keldi !== "—" ? "#00e87a" : "#7a91b8" }}>{a.keldi}</Td>
                <Td mono style={{ color: a.ketdi !== "—" ? "#f59e0b" : "#7a91b8" }}>{a.ketdi}</Td>
                <Td><Badge c={a.s === "present" ? "g" : a.s === "left" ? "a" : "r"}>{a.s === "present" ? "✓ Bor" : a.s === "left" ? "↩ Ketdi" : "✗ Kelmadi"}</Badge></Td>
              </tr>
            ))}
          </tbody>
        </table>
      </TblWrap>
    </div>
  );
}

function NotifPage({ notifList, setNotifList, toast }) {
  const [title, setTitle] = useState(""); const [body, setBody] = useState(""); const [to, setTo] = useState("Barcha ota-onalarga");
  const send = () => {
    if (!title || !body) { toast("Sarlavha va matnni to'ldiring", "err"); return; }
    const t = new Date().toLocaleString("uz-UZ");
    setNotifList(p => [{ title, body, to, type: "📢", t }, ...p]);
    setTitle(""); setBody("");
    toast(`E'lon ${to} ga yuborildi`, "ok");
  };
  return (
    <div>
      <DPageHd title="🔔 Bildirishnomalar & E'lonlar" />
      <div style={{ background: "#121828", border: "1px solid #22365a", borderRadius: 10, padding: "1.1rem", marginBottom: "1rem" }}>
        <div style={{ fontSize: 11, fontWeight: 700, color: "#7a91b8", marginBottom: ".9rem" }}>YANGI E'LON YUBORISH</div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: ".75rem", marginBottom: ".75rem" }}>
          <div>
            <label style={{ display: "block", fontSize: 10, fontWeight: 700, color: "#3d5278", marginBottom: 5, letterSpacing: ".6px" }}>KIMGA</label>
            <select value={to} onChange={e => setTo(e.target.value)} style={inputStyle}>
              <option>Barcha ota-onalarga</option><option>Kichik guruh ota-onalariga</option><option>O'rta guruh ota-onalariga</option><option>Katta guruh ota-onalariga</option><option>Tayyorlov guruhi ota-onalariga</option>
            </select>
          </div>
          <Field label="SARLAVHA" value={title} onChange={e => setTitle(e.target.value)} placeholder="E'lon sarlavhasi..." />
        </div>
        <Field label="MATN" value={body} onChange={e => setBody(e.target.value)} placeholder="E'lon matni..." textarea />
        <button onClick={send} style={btnPrimStyle}>📤 Yuborish</button>
      </div>
      <div style={{ fontSize: 11, fontWeight: 600, color: "#7a91b8", marginBottom: ".6rem" }}>Oxirgi yuborilgan e'lonlar</div>
      <div style={{ display: "flex", flexDirection: "column", gap: ".6rem" }}>
        {notifList.map((n, i) => (
          <div key={i} style={{ background: "#121828", border: "1px solid #22365a", borderRadius: 10, padding: ".9rem 1rem", display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "1rem" }}>
            <div>
              <div style={{ fontSize: 12, fontWeight: 600, color: "#dde4f0", marginBottom: 3 }}>{n.type} {n.title}</div>
              <div style={{ fontSize: 11, color: "#7a91b8", lineHeight: 1.5 }}>{n.body}</div>
              <Badge c="b" style={{ marginTop: 4 }}>{n.to}</Badge>
            </div>
            <div style={{ fontFamily: "monospace", fontSize: 10, color: "#3d5278", whiteSpace: "nowrap" }}>{n.t}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function DirSuggestions({ suggestions }) {
  return (
    <div>
      <DPageHd title="📝 Ota-onalar taklif & shikoyatlari" />
      {suggestions.length === 0 && (
        <div style={{ textAlign: "center", padding: "3rem", color: "#3d5278", fontSize: 12, background: "#121828", borderRadius: 10, border: "1px solid #22365a" }}>Hali taklif yoki shikoyat yo'q</div>
      )}
      <div style={{ display: "flex", flexDirection: "column", gap: ".65rem" }}>
        {suggestions.map((s, i) => (
          <div key={i} style={{ background: "#121828", border: "1px solid #22365a", borderLeft: `3px solid ${s.type === "taklif" ? "#00e87a" : "#ef4444"}`, borderRadius: 10, padding: "1rem", display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "1rem" }}>
            <div>
              <div style={{ fontSize: 12, fontWeight: 600, color: "#fff", marginBottom: 3 }}>{s.title}</div>
              <div style={{ fontSize: 11, color: "#7a91b8", lineHeight: 1.5 }}>{s.body}</div>
              <div style={{ fontSize: 10, color: "#3d5278", marginTop: 4, fontFamily: "monospace" }}>{s.from} · {s.t}</div>
            </div>
            <span style={{ background: s.type === "taklif" ? "rgba(0,232,122,.08)" : "rgba(239,68,68,.08)", color: s.type === "taklif" ? "#4ade80" : "#f87171", border: `1px solid ${s.type === "taklif" ? "rgba(0,232,122,.15)" : "rgba(239,68,68,.15)"}`, padding: "2px 8px", borderRadius: 5, fontSize: 9, fontWeight: 700, whiteSpace: "nowrap" }}>
              {s.type === "taklif" ? "💡 Taklif" : "⚠️ Shikoyat"}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function ReportsPage({ toast }) {
  const cards = [["📅","Oylik davomat","May 2026 — PDF/Excel"],["🔐","Kirish jurnali","Barcha autentifikatsiyalar"],["📹","Kamera holati","Uptime va xatolar"],["👨‍👩‍👧","Ota-onalar faolligi","Kim qancha vaqt ko'rgan"],["🏫","Guruhlar bo'yicha","Qiyosiy tahlil"],["🔒","Xavfsizlik hisoboti","Bloklash, ogohlantirishlar"]];
  return (
    <div>
      <DPageHd title="📊 Hisobotlar" />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: ".75rem", marginBottom: "1.1rem" }}>
        {cards.map(([ico, t, s]) => (
          <div key={t} onClick={() => toast(`Hisobot tayyorlanmoqda: ${t}...`, "info")} style={{ background: "#121828", border: "1px solid #22365a", borderRadius: 10, padding: "1rem", cursor: "pointer", transition: "all .2s", textAlign: "center" }}>
            <div style={{ fontSize: 28, marginBottom: ".5rem" }}>{ico}</div>
            <div style={{ fontSize: 12, fontWeight: 600, color: "#dde4f0", marginBottom: ".25rem" }}>{t}</div>
            <div style={{ fontSize: 10, color: "#7a91b8" }}>{s}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function SchedulePage({ toast }) {
  const [sw, setSw] = useState({ kichik: true, orta: true, katta: true, tayyorlov: true, sms: true, push: true, email: false, tg: false });
  return (
    <div>
      <DPageHd title="⏰ Jadval & Kamera sozlamalari" right={<Btn prim sm onClick={() => toast("Jadval saqlandi", "ok")}>💾 Saqlash</Btn>} />
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: ".75rem" }}>
        {[
          ["📅 Ota-onalar kirish jadvali", [["Dushanba – Juma","08:00 – 18:00"],["Shanba","YOPIQ"],["Yakshanba","YOPIQ"]]],
        ].map(([title, rows]) => (
          <div key={title} style={{ background: "#121828", border: "1px solid #22365a", borderRadius: 10, padding: "1rem" }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: "#7a91b8", marginBottom: ".9rem" }}>{title}</div>
            {rows.map(([l, v]) => (
              <div key={l} style={{ display: "flex", justifyContent: "space-between", padding: "7px 0", borderBottom: "1px solid rgba(26,42,69,.4)", fontSize: 11, color: "#7a91b8" }}>
                <span>{l}</span>
                <span style={{ fontFamily: "monospace", fontSize: 10, color: v === "YOPIQ" ? "#ef4444" : "#22d3ee" }}>{v}</span>
              </div>
            ))}
          </div>
        ))}
        <div style={{ background: "#121828", border: "1px solid #22365a", borderRadius: 10, padding: "1rem" }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: "#7a91b8", marginBottom: ".9rem" }}>🎛 Guruhlar yoqish/o'chirish</div>
          {[["kichik","Kichik guruh"],["orta","O'rta guruh"],["katta","Katta guruh"],["tayyorlov","Tayyorlov guruhi"]].map(([k, l]) => (
            <div key={k} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "7px 0", borderBottom: "1px solid rgba(26,42,69,.4)", fontSize: 11, color: "#7a91b8" }}>
              <span>{l}</span>
              <SwToggle on={sw[k]} onChange={() => setSw(s => ({ ...s, [k]: !s[k] }))} />
            </div>
          ))}
        </div>
        <div style={{ background: "#121828", border: "1px solid #22365a", borderRadius: 10, padding: "1rem" }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: "#7a91b8", marginBottom: ".9rem" }}>📡 IP Kameralar konfiguratsiyasi</div>
          {Object.entries(CAMS).flatMap(([, cams]) => cams).slice(0, 4).map(c => (
            <div key={c.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "6px 0", borderBottom: "1px solid rgba(26,42,69,.4)", fontSize: 11 }}>
              <span style={{ fontFamily: "monospace", color: "#22d3ee", marginRight: 8 }}>{c.id}</span>
              <span style={{ color: "#7a91b8", flex: 1 }}>{c.n}</span>
              <Badge c="g">Online</Badge>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function SettingsPage({ toast }) {
  const [sw, setSw] = useState({ fa2: true, ip: false, bf: true, dvr: true });
  return (
    <div>
      <DPageHd title="⚙️ Tizim sozlamalari" />
      {[
        ["🔐 Xavfsizlik sozlamalari", [
          ["Ikki bosqichli tasdiqlash (2FA)", "SMS orqali tasdiqlash kodi", "fa2"],
          ["IP filtrlash", "Faqat whitelist IP lardan kirish", "ip"],
          ["Brute-force himoyasi", "5 marta xato — 30 daqiqa bloklash", "bf"],
        ]],
        ["📹 Kamera sozlamalari", [
          ["DVR Yozib olish", "Serverda 30 kunlik arxiv", "dvr"],
        ]],
      ].map(([title, rows]) => (
        <div key={title} style={{ background: "#121828", border: "1px solid #22365a", borderRadius: 10, marginBottom: ".75rem", overflow: "hidden" }}>
          <div style={{ padding: ".9rem 1rem", borderBottom: "1px solid #1a2a45", fontSize: 12, fontWeight: 600, color: "#7a91b8" }}>{title}</div>
          {rows.map(([l, s, k]) => (
            <div key={k} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: ".85rem 1rem", borderBottom: "1px solid rgba(26,42,69,.4)", fontSize: 12 }}>
              <div>
                <div style={{ color: "#dde4f0", fontWeight: 500 }}>{l}</div>
                <div style={{ color: "#3d5278", fontSize: 10, marginTop: 1 }}>{s}</div>
              </div>
              <SwToggle on={sw[k]} onChange={() => { setSw(p => ({ ...p, [k]: !p[k] })); toast("Sozlamalar yangilandi", "ok"); }} />
            </div>
          ))}
        </div>
      ))}
      <div style={{ display: "flex", gap: ".75rem", flexWrap: "wrap" }}>
        <Btn prim onClick={() => toast("Sozlamalar saqlandi", "ok")}>💾 Saqlash</Btn>
        <Btn ghost onClick={() => toast("Zaxira nusxa yaratildi", "ok")}>📦 Zaxira nusxa</Btn>
      </div>
    </div>
  );
}

// ─── SHARED UI COMPONENTS ─────────────────────────────────────────────────────
function DPageHd({ title, right }) {
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: ".75rem", marginBottom: "1.1rem" }}>
      <div style={{ fontSize: "1rem", fontWeight: 700, color: "#fff" }}>{title}</div>
      {right}
    </div>
  );
}

function TblWrap({ title, children }) {
  return (
    <div style={{ background: "#121828", border: "1px solid #22365a", borderRadius: 10, overflow: "hidden" }}>
      {title && <div style={{ padding: ".75rem 1rem", borderBottom: "1px solid #1a2a45" }}><span style={{ fontSize: 12, fontWeight: 600, color: "#7a91b8" }}>{title}</span></div>}
      {children}
    </div>
  );
}

const Th = ({ children }) => <th style={{ padding: "8px 12px", textAlign: "left", fontSize: 9, fontWeight: 700, color: "#3d5278", background: "#182035", borderBottom: "1px solid #1a2a45", letterSpacing: ".6px", whiteSpace: "nowrap" }}>{children}</th>;
const Td = ({ children, prim, mono, style, ...rest }) => <td style={{ padding: "9px 12px", borderBottom: "1px solid rgba(26,42,69,.5)", color: prim ? "#dde4f0" : "#7a91b8", fontWeight: prim ? 500 : 400, fontFamily: mono ? "monospace" : "inherit", fontSize: mono ? 11 : 12, verticalAlign: "middle", ...style }} {...rest}>{children}</td>;

function Badge({ c, children, style, onClick }) {
  const colors = { g: ["rgba(0,232,122,.08)","#4ade80","rgba(0,232,122,.15)"], r: ["rgba(239,68,68,.08)","#f87171","rgba(239,68,68,.15)"], b: ["rgba(37,99,235,.12)","#93c5fd","rgba(59,130,246,.15)"], a: ["rgba(245,158,11,.1)","#fbbf24","rgba(245,158,11,.15)"] };
  const [bg, clr, brd] = colors[c] || colors.b;
  return <span onClick={onClick} style={{ display: "inline-flex", alignItems: "center", gap: 3, padding: "2px 8px", borderRadius: 5, fontSize: 10, fontWeight: 700, background: bg, color: clr, border: `1px solid ${brd}`, whiteSpace: "nowrap", cursor: onClick ? "pointer" : "default", ...style }}>{children}</span>;
}

function SwToggle({ on, onChange }) {
  return (
    <div onClick={onChange} style={{ width: 30, height: 16, borderRadius: 8, background: on ? "#00c466" : "#22365a", cursor: "pointer", position: "relative", transition: "background .25s", flexShrink: 0 }}>
      <div style={{ position: "absolute", width: 10, height: 10, borderRadius: "50%", background: "#fff", top: 3, right: on ? 3 : 17, transition: "right .25s", boxShadow: "0 1px 3px rgba(0,0,0,.3)" }} />
    </div>
  );
}

function Btn({ children, prim, ghost, sm, onClick, style }) {
  return (
    <button onClick={onClick} style={{ padding: sm ? "5px 10px" : "10px 18px", borderRadius: sm ? 6 : 9, border: ghost ? "1px solid #22365a" : "none", background: prim ? "#2563eb" : ghost ? "#182035" : "transparent", color: prim ? "#fff" : "#7a91b8", fontFamily: "inherit", fontSize: sm ? 11 : 12, fontWeight: 600, cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 6, ...style }}>
      {children}
    </button>
  );
}

function Field({ label, value, onChange, placeholder, textarea }) {
  const style2 = { ...inputStyle, height: textarea ? 80 : undefined, resize: textarea ? "vertical" : undefined };
  return (
    <div style={{ marginBottom: ".85rem" }}>
      {label && <label style={{ display: "block", fontSize: 10, fontWeight: 700, color: "#3d5278", marginBottom: 5, letterSpacing: ".6px" }}>{label}</label>}
      {textarea
        ? <textarea value={value} onChange={onChange} placeholder={placeholder} style={style2} />
        : <input value={value} onChange={onChange} placeholder={placeholder} style={style2} />
      }
    </div>
  );
}

const inputStyle = {
  width: "100%", background: "#182035", border: "1px solid #22365a", borderRadius: 8,
  padding: "10px 12px", fontFamily: "inherit", fontSize: 13, color: "#dde4f0", outline: "none",
  boxSizing: "border-box", WebkitAppearance: "none",
};
const btnPrimStyle = {
  padding: "10px 18px", borderRadius: 9, border: "none", background: "#2563eb",
  color: "#fff", fontFamily: "inherit", fontSize: 12, fontWeight: 600, cursor: "pointer",
  width: "100%", display: "flex", alignItems: "center", justifyContent: "center", gap: 6,
};
const btnGhostStyle = {
  padding: "10px 18px", borderRadius: 9, border: "1px solid #22365a", background: "#182035",
  color: "#7a91b8", fontFamily: "inherit", fontSize: 12, fontWeight: 600, cursor: "pointer",
  width: "100%", display: "flex", alignItems: "center", justifyContent: "center", gap: 6,
};