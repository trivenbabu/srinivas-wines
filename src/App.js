import { useState, useEffect } from "react";
import { supabase } from "./supabase";

// ── Constants ──────────────────────────────────────────────────────────────────
const SIZES = ["Q", "N", "P", "D"];
const SIZE_LABELS = { Q: "Quarter", N: "Nip", P: "Pint", D: "Full (Double)" };
const todayStr = () => new Date().toISOString().split("T")[0];
const fmtDate = (d) => new Date(d + "T00:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
const inr = (n) => "₹" + Number(n || 0).toLocaleString("en-IN");

// ── CSS ────────────────────────────────────────────────────────────────────────
const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@600;700&family=DM+Sans:wght@300;400;500;600;700&display=swap');
*{box-sizing:border-box;margin:0;padding:0}
body{font-family:'DM Sans',sans-serif;background:#0d0905;color:#ede0cc;min-height:100vh;font-size:14px}
::-webkit-scrollbar{width:5px;height:5px}
::-webkit-scrollbar-track{background:#160e07}
::-webkit-scrollbar-thumb{background:#7a3e10;border-radius:4px}
.lw{min-height:100vh;display:flex;align-items:center;justify-content:center;background:radial-gradient(ellipse at 35% 55%,#251208 0%,#0d0905 65%)}
.lc{background:rgba(255,255,255,.035);border:1px solid rgba(200,130,50,.2);border-radius:18px;padding:52px 44px;width:390px;text-align:center;backdrop-filter:blur(16px)}
.lc h1{font-family:'Playfair Display',serif;font-size:30px;color:#d4a055;margin-bottom:2px}
.lc .sub{font-size:12px;color:#6a4f38;letter-spacing:.8px;margin-bottom:36px;text-transform:uppercase}
.lc input{width:100%;padding:12px 16px;background:rgba(255,255,255,.05);border:1px solid rgba(200,130,50,.2);border-radius:9px;color:#ede0cc;font-size:14px;font-family:'DM Sans',sans-serif;margin-bottom:12px;outline:none;transition:.2s}
.lc input:focus{border-color:#d4a055;background:rgba(212,160,85,.07)}
.lbtn{width:100%;padding:13px;background:linear-gradient(135deg,#7a3010,#c4882a);border:none;border-radius:9px;color:#fff;font-size:15px;font-weight:700;cursor:pointer;font-family:'DM Sans',sans-serif;transition:.2s;margin-top:4px}
.lbtn:hover{opacity:.88;transform:translateY(-1px)}
.lerr{color:#e07575;font-size:13px;margin-top:10px}
.app{display:flex;min-height:100vh}
.sb{width:230px;background:#0a0603;border-right:1px solid rgba(200,130,50,.12);display:flex;flex-direction:column;padding:0;position:fixed;top:0;left:0;height:100vh;z-index:100;overflow-y:auto}
.sb-logo{padding:24px 20px 20px;border-bottom:1px solid rgba(200,130,50,.1)}
.sb-logo h2{font-family:'Playfair Display',serif;font-size:19px;color:#d4a055;line-height:1.2}
.sb-logo p{font-size:11px;color:#5a4030;margin-top:3px;letter-spacing:.4px}
.nav{padding:12px 0;flex:1}
.ni{display:flex;align-items:center;gap:10px;padding:10px 20px;cursor:pointer;color:#6a5040;font-size:13.5px;font-weight:500;transition:.15s;border-left:3px solid transparent}
.ni:hover{color:#d4a055;background:rgba(212,160,85,.05)}
.ni.active{color:#d4a055;background:rgba(212,160,85,.08);border-left-color:#d4a055}
.sb-foot{padding:16px 20px;border-top:1px solid rgba(200,130,50,.1)}
.ub{font-size:12px;color:#5a4030;line-height:1.7}
.ub strong{color:#907050;display:block;font-size:13px}
.ubadge{display:inline-block;padding:2px 9px;border-radius:20px;font-size:10px;font-weight:700;margin-top:2px}
.ubadge.partner{background:rgba(212,160,85,.15);color:#d4a055;border:1px solid rgba(212,160,85,.25)}
.ubadge.employee{background:rgba(100,150,210,.12);color:#7aaad4;border:1px solid rgba(100,150,210,.2)}
.logout{margin-top:10px;padding:7px 14px;background:rgba(180,60,60,.12);border:1px solid rgba(180,60,60,.2);border-radius:6px;color:#c07070;font-size:12px;cursor:pointer;font-family:'DM Sans',sans-serif;transition:.2s;width:100%}
.logout:hover{background:rgba(180,60,60,.22)}
.main{margin-left:230px;padding:30px 36px;flex:1;min-height:100vh}
.pt{font-family:'Playfair Display',serif;font-size:26px;color:#d4a055;margin-bottom:3px}
.ps{font-size:13px;color:#5a4030;margin-bottom:26px}
.sg{display:grid;grid-template-columns:repeat(4,1fr);gap:14px;margin-bottom:26px}
.sc{background:rgba(255,255,255,.025);border:1px solid rgba(200,130,50,.12);border-radius:12px;padding:20px;text-align:center}
.sv{font-family:'Playfair Display',serif;font-size:28px;color:#d4a055;margin-bottom:4px}
.sl{font-size:10px;color:#5a4030;text-transform:uppercase;letter-spacing:.8px;font-weight:600}
.sc.g .sv{color:#72c98a}
.sc.r .sv{color:#e08080}
.sc.b .sv{color:#7aaad4}
.card{background:rgba(255,255,255,.025);border:1px solid rgba(200,130,50,.12);border-radius:12px;padding:24px;margin-bottom:20px}
.card-hdr{display:flex;align-items:center;justify-content:space-between;margin-bottom:18px}
.card-title{font-size:11px;text-transform:uppercase;letter-spacing:1px;color:#7a5535;font-weight:700}
.sheet-wrap{overflow-x:auto;border-radius:10px;border:1px solid rgba(200,130,50,.12)}
.sheet{width:100%;border-collapse:collapse;font-size:12.5px;min-width:900px}
.sheet th{background:#120a04;padding:9px 10px;text-align:center;color:#7a5535;font-size:10px;text-transform:uppercase;letter-spacing:.7px;border-bottom:1px solid rgba(200,130,50,.15);font-weight:700;white-space:nowrap}
.sheet th.left{text-align:left}
.sheet td{padding:7px 10px;border-bottom:1px solid rgba(200,130,50,.06);text-align:center;color:#c0a070;vertical-align:middle}
.sheet td.brand-cell{text-align:left;font-weight:600;color:#d4a055;font-size:13px;background:rgba(212,160,85,.04)}
.sheet td.size-cell{text-align:left;color:#7a6040;font-size:11px;padding-left:24px}
.sheet tr:hover td{background:rgba(212,160,85,.03)}
.sheet tr.brand-row td{border-top:1px solid rgba(200,130,50,.12)}
.sheet td.total-cell{color:#72c98a;font-weight:600}
.sheet td.amount-cell{color:#d4a055;font-weight:600}
.sheet tfoot td{background:#120a04;color:#d4a055;font-weight:700;font-size:13px;padding:12px 10px;border-top:2px solid rgba(200,130,50,.25)}
.sheet-input{background:rgba(255,255,255,.06);border:1px solid rgba(200,130,50,.2);border-radius:5px;color:#ede0cc;font-size:12px;font-family:'DM Sans',sans-serif;padding:4px 8px;width:60px;text-align:center;outline:none;transition:.15s}
.sheet-input:focus{border-color:#d4a055;background:rgba(212,160,85,.1)}
.fr{display:grid;gap:12px;margin-bottom:14px}
.fr.c2{grid-template-columns:1fr 1fr}
.fr.c3{grid-template-columns:1fr 1fr 1fr}
.fr.c4{grid-template-columns:1fr 1fr 1fr 1fr}
label{display:block;font-size:10px;color:#6a5030;margin-bottom:4px;font-weight:700;text-transform:uppercase;letter-spacing:.6px}
input,select{width:100%;padding:10px 12px;background:rgba(255,255,255,.05);border:1px solid rgba(200,130,50,.18);border-radius:7px;color:#ede0cc;font-size:13px;font-family:'DM Sans',sans-serif;outline:none;transition:.2s}
input:focus,select:focus{border-color:#d4a055;background:rgba(212,160,85,.07)}
select option{background:#160e07;color:#ede0cc}
.btn{padding:9px 20px;border:none;border-radius:7px;font-size:13px;font-weight:600;cursor:pointer;font-family:'DM Sans',sans-serif;transition:.2s;white-space:nowrap}
.btn-p{background:linear-gradient(135deg,#7a3010,#c4882a);color:#fff}
.btn-p:hover{opacity:.88}
.btn-g{background:rgba(100,200,130,.12);color:#72c98a;border:1px solid rgba(100,200,130,.25)}
.btn-g:hover{background:rgba(100,200,130,.22)}
.btn-d{background:rgba(180,60,60,.15);color:#e08080;border:1px solid rgba(180,60,60,.25)}
.btn-d:hover{background:rgba(180,60,60,.28)}
.btn-ghost{background:rgba(255,255,255,.06);color:#907050;border:1px solid rgba(200,130,50,.18)}
.btn-ghost:hover{background:rgba(255,255,255,.1)}
.btn-sm{padding:6px 13px;font-size:12px}
.badge{display:inline-block;padding:3px 9px;border-radius:20px;font-size:10px;font-weight:700;letter-spacing:.3px}
.bg-p{background:rgba(212,160,85,.14);color:#d4a055;border:1px solid rgba(212,160,85,.22)}
.bg-e{background:rgba(100,150,210,.1);color:#7aaad4;border:1px solid rgba(100,150,210,.18)}
.bg-g{background:rgba(100,200,130,.1);color:#72c98a;border:1px solid rgba(100,200,130,.2)}
.bg-r{background:rgba(200,100,100,.1);color:#e08080;border:1px solid rgba(200,100,100,.2)}
.alert{padding:11px 16px;border-radius:8px;font-size:13px;margin-bottom:16px}
.alert-s{background:rgba(100,200,130,.08);border:1px solid rgba(100,200,130,.22);color:#72c98a}
.alert-e{background:rgba(200,100,100,.08);border:1px solid rgba(200,100,100,.22);color:#e08080}
.date-row{display:flex;align-items:center;gap:14px;margin-bottom:22px;flex-wrap:wrap}
.date-row input[type=date]{width:180px;padding:9px 13px}
.restricted{text-align:center;padding:80px 20px}
.restricted h3{font-family:'Playfair Display',serif;font-size:24px;color:#5a4030;margin-bottom:8px}
.restricted p{font-size:13px;color:#4a3020}
.sum-row{display:flex;gap:16px;flex-wrap:wrap;margin-bottom:20px}
.sum-box{background:rgba(255,255,255,.03);border:1px solid rgba(200,130,50,.12);border-radius:9px;padding:14px 20px;flex:1;min-width:160px}
.sum-box .lbl{font-size:10px;color:#5a4030;text-transform:uppercase;letter-spacing:.7px;font-weight:700;margin-bottom:4px}
.sum-box .val{font-family:'Playfair Display',serif;font-size:22px;color:#d4a055}
.sum-box.g .val{color:#72c98a}
.sum-box.r .val{color:#e08080}
.sum-box.b .val{color:#7aaad4}
.htable{width:100%;border-collapse:collapse;font-size:13px}
.htable th{text-align:left;padding:9px 12px;color:#6a5030;font-size:10px;text-transform:uppercase;letter-spacing:.6px;border-bottom:1px solid rgba(200,130,50,.1);font-weight:700}
.htable td{padding:10px 12px;border-bottom:1px solid rgba(200,130,50,.06);color:#b09060}
.htable tr:last-child td{border:none}
.htable tr:hover td{background:rgba(212,160,85,.03)}
.cash-type-row{display:flex;gap:10px;margin-bottom:12px}
.cash-type-btn{flex:1;padding:10px;border-radius:8px;border:1px solid rgba(200,130,50,.2);background:rgba(255,255,255,.04);color:#7a6040;cursor:pointer;font-family:'DM Sans',sans-serif;font-weight:600;font-size:13px;transition:.2s}
.cash-type-btn.in.active{background:rgba(100,200,130,.12);border-color:rgba(100,200,130,.3);color:#72c98a}
.cash-type-btn.out.active{background:rgba(200,100,100,.12);border-color:rgba(200,100,100,.3);color:#e08080}
.cash-type-btn.opening.active{background:rgba(100,150,210,.12);border-color:rgba(100,150,210,.3);color:#7aaad4}
.loading{display:flex;align-items:center;justify-content:center;min-height:100vh;font-family:'Playfair Display',serif;font-size:22px;color:#d4a055}
@media(max-width:860px){.sg{grid-template-columns:1fr 1fr}.sb{width:190px}.main{margin-left:190px;padding:18px}}
@media(max-width:600px){.sb{display:none}.main{margin-left:0;padding:14px}}
`;

// ══════════════════════════════════════════════════════════════════════════════
export default function App() {
  const [user, setUser] = useState(null);
  const [page, setPage] = useState("sheet");
  const [brands, setBrands] = useState([]);
  const [rates, setRates] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadBrandsAndRates();
  }, []);

  const loadBrandsAndRates = async () => {
    const { data: brandData } = await supabase.from("brands").select("name").order("name");
    const { data: rateData } = await supabase.from("rates").select("*");
    if (brandData) setBrands(brandData.map((b) => b.name));
    if (rateData) {
      const r = {};
      rateData.forEach((row) => {
        if (!r[row.brand_name]) r[row.brand_name] = { Q: 0, N: 0, P: 0, D: 0 };
        r[row.brand_name][row.size] = row.price;
      });
      setRates(r);
    }
    setLoading(false);
  };

  if (loading) return <><style>{CSS}</style><div className="loading">🍷 Loading Srinivas Wines...</div></>;
  if (!user) return <><style>{CSS}</style><Login onLogin={(u) => { setUser(u); setPage("sheet"); }} /></>;

  const isPartner = user.role === "partner";

  return (
    <>
      <style>{CSS}</style>
      <div className="app">
        <Sidebar page={page} setPage={setPage} user={user} onLogout={() => setUser(null)} isPartner={isPartner} />
        <div className="main">
          {page === "dashboard" && <Dashboard isPartner={isPartner} rates={rates} brands={brands} />}
          {page === "sheet" && <DailySheet brands={brands} rates={rates} user={user} />}
          {page === "cash" && <CashFlow user={user} />}
          {page === "history" && <History brands={brands} rates={rates} isPartner={isPartner} />}
          {page === "brands" && (isPartner ? <BrandRates brands={brands} setBrands={setBrands} rates={rates} setRates={setRates} onRefresh={loadBrandsAndRates} /> : <Restricted />)}
          {page === "users" && (isPartner ? <UserMgmt /> : <Restricted />)}
        </div>
      </div>
    </>
  );
}

// ══════════════════ LOGIN ═════════════════════════════════════════════════════
function Login({ onLogin }) {
  const [un, setUn] = useState("");
  const [pw, setPw] = useState("");
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    if (!un || !pw) { setErr("Please enter username and password."); return; }
    setLoading(true);
    const { data, error } = await supabase
      .from("users")
      .select("*")
      .eq("username", un.trim())
      .eq("password", pw)
      .single();
    setLoading(false);
    if (data) onLogin(data);
    else setErr("Invalid username or password.");
  };

  return (
    <div className="lw">
      <div className="lc">
        <h1>🍷 SRINIVAS WINES</h1>
        <p className="sub">Shop Management System</p>
        <input placeholder="Username" value={un} onChange={(e) => setUn(e.target.value)} onKeyDown={(e) => e.key === "Enter" && submit()} />
        <input placeholder="Password" type="password" value={pw} onChange={(e) => setPw(e.target.value)} onKeyDown={(e) => e.key === "Enter" && submit()} />
        <button className="lbtn" onClick={submit} disabled={loading}>{loading ? "Signing in..." : "Sign In"}</button>
        {err && <div className="lerr">{err}</div>}
      </div>
    </div>
  );
}

// ══════════════════ SIDEBAR ═══════════════════════════════════════════════════
function Sidebar({ page, setPage, user, onLogout, isPartner }) {
  const nav = [
    { id: "dashboard", ico: "📊", label: "Dashboard", partner: true },
    { id: "sheet", ico: "📋", label: "Daily Sheet", partner: false },
    { id: "cash", ico: "💰", label: "Cash Flow", partner: false },
    { id: "history", ico: "📅", label: "History", partner: true },
    { id: "brands", ico: "🏷️", label: "Brands & Rates", partner: true },
    { id: "users", ico: "👥", label: "Users", partner: true },
  ];
  return (
    <div className="sb">
      <div className="sb-logo">
        <h2>🍷 Srinivas Wines</h2>
        <p>Management System</p>
      </div>
      <div className="nav">
        {nav.map((n) => (!n.partner || isPartner) && (
          <div key={n.id} className={`ni${page === n.id ? " active" : ""}`} onClick={() => setPage(n.id)}>
            <span style={{ width: 20, textAlign: "center" }}>{n.ico}</span>{n.label}
          </div>
        ))}
      </div>
      <div className="sb-foot">
        <div className="ub">
          <strong>{user.name}</strong>
          <span className={`ubadge ${user.role}`}>{user.role === "partner" ? "Partner" : "Employee"}</span>
        </div>
        <button className="logout" onClick={onLogout}>Sign Out</button>
      </div>
    </div>
  );
}

// ══════════════════ DAILY SHEET ═══════════════════════════════════════════════
function DailySheet({ brands, rates, user }) {
  const [date, setDate] = useState(todayStr());
  const [cashier, setCashier] = useState(user.name);
  const [rows, setRows] = useState([]);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [msg, setMsg] = useState(null);

  useEffect(() => { loadSheet(date); }, [date, brands]);

  const loadSheet = async (d) => {
    setSaved(false);
    // Check if sheet exists
    const { data: existing } = await supabase.from("daily_sheets").select("*").eq("date", d).single();
    if (existing) {
      setCashier(existing.cashier);
      const { data: rowData } = await supabase.from("sheet_rows").select("*").eq("sheet_id", existing.id);
      const built = brands.map((brand) => {
        const sizes = {};
        SIZES.forEach((s) => {
          const found = rowData?.find((r) => r.brand_name === brand && r.size === s);
          sizes[s] = found ? { ob: found.ob, r: found.r, t: found.t, s: found.s, cb: found.cb } : { ob: 0, r: 0, t: 0, s: 0, cb: 0 };
        });
        return { brand, sizes };
      });
      setRows(built);
      setSaved(true);
    } else {
      // Load CB from previous date as OB
      const { data: prevSheet } = await supabase.from("daily_sheets").select("*").lt("date", d).order("date", { ascending: false }).limit(1).single();
      let prevRows = null;
      if (prevSheet) {
        const { data: pr } = await supabase.from("sheet_rows").select("*").eq("sheet_id", prevSheet.id);
        prevRows = pr;
      }
      const built = brands.map((brand) => {
        const sizes = {};
        SIZES.forEach((s) => {
          const prev = prevRows?.find((r) => r.brand_name === brand && r.size === s);
          const ob = prev ? prev.cb : 0;
          sizes[s] = { ob, r: 0, t: ob, s: 0, cb: ob };
        });
        return { brand, sizes };
      });
      setRows(built);
    }
  };

  const update = (bi, size, field, val) => {
    const n = parseInt(val) || 0;
    setRows((prev) =>
      prev.map((row, i) => {
        if (i !== bi) return row;
        const sz = { ...row.sizes[size], [field]: n };
        if (field === "r") { sz.t = (sz.ob || 0) + n; sz.cb = sz.t - (sz.s || 0); }
        if (field === "s") { sz.cb = (sz.t || 0) - n; }
        if (field === "ob") { sz.t = n + (sz.r || 0); sz.cb = sz.t - (sz.s || 0); }
        return { ...row, sizes: { ...row.sizes, [size]: sz } };
      })
    );
    setSaved(false);
  };

  const rowAmount = (row) => SIZES.reduce((sum, s) => sum + (row.sizes[s].s || 0) * (rates[row.brand]?.[s] || 0), 0);
  const grandTotal = rows.reduce((a, r) => a + rowAmount(r), 0);
  const totalSold = rows.reduce((a, r) => a + SIZES.reduce((b, s) => b + (r.sizes[s].s || 0), 0), 0);

  const save = async () => {
    setSaving(true);
    // Upsert sheet
    const { data: sheet, error } = await supabase.from("daily_sheets").upsert(
      { date, cashier, grand_total: grandTotal, saved_at: new Date().toISOString() },
      { onConflict: "date" }
    ).select().single();

    if (error) { setMsg({ t: "e", m: "Error saving sheet." }); setSaving(false); return; }

    // Delete old rows and reinsert
    await supabase.from("sheet_rows").delete().eq("sheet_id", sheet.id);
    const rowsToInsert = [];
    rows.forEach((row) => {
      SIZES.forEach((s) => {
        rowsToInsert.push({ sheet_id: sheet.id, brand_name: row.brand, size: s, ob: row.sizes[s].ob || 0, r: row.sizes[s].r || 0, t: row.sizes[s].t || 0, s: row.sizes[s].s || 0, cb: row.sizes[s].cb || 0 });
      });
    });
    await supabase.from("sheet_rows").insert(rowsToInsert);

    // Upsert sales cash log
    await supabase.from("cash_logs").upsert(
      { date, type: "sales", amount: grandTotal, note: `Sales — ${fmtDate(date)}`, by_user: user.name },
      { onConflict: "date,type" }
    );

    setSaving(false);
    setSaved(true);
    setMsg({ t: "s", m: "Sheet saved successfully!" });
    setTimeout(() => setMsg(null), 3000);
  };

  return (
    <div>
      <div className="pt">Daily Sheet</div>
      <p className="ps">Record opening stock, received stock and sales — {fmtDate(date)}</p>
      {msg && <div className={`alert alert-${msg.t}`}>{msg.m}</div>}
      <div className="date-row">
        <div><label>Date</label><input type="date" value={date} onChange={(e) => setDate(e.target.value)} style={{ width: 180 }} /></div>
        <div><label>Cashier Name</label><input value={cashier} onChange={(e) => setCashier(e.target.value)} style={{ width: 200 }} /></div>
        {saved && <span className="badge bg-g" style={{ alignSelf: "flex-end", marginBottom: 2 }}>✓ Saved</span>}
      </div>
      <div className="sum-row">
        <div className="sum-box"><div className="lbl">Total Bottles Sold</div><div className="val">{totalSold}</div></div>
        <div className="sum-box g"><div className="lbl">Day's Total Amount</div><div className="val">{inr(grandTotal)}</div></div>
      </div>
      <div className="sheet-wrap">
        <table className="sheet">
          <thead>
            <tr>
              <th className="left" style={{ minWidth: 140 }}>Brand</th>
              <th style={{ minWidth: 50 }}>Size</th>
              <th title="Opening Balance">OB</th>
              <th title="Received">R</th>
              <th title="Total = OB + R">T</th>
              <th title="Sold">S</th>
              <th title="Closing Balance">CB</th>
              <th title="Rate per bottle">Rate (₹)</th>
              <th title="Amount = S × Rate">Amount (₹)</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, bi) =>
              SIZES.map((sz, si) => {
                const cell = row.sizes[sz];
                const rate = rates[row.brand]?.[sz] || 0;
                return (
                  <tr key={row.brand + sz} className={si === 0 ? "brand-row" : ""}>
                    {si === 0 && <td className="brand-cell" rowSpan={4}>{row.brand}</td>}
                    <td className="size-cell">{sz} <span style={{ color: "#4a3820", fontSize: 10 }}>({SIZE_LABELS[sz]})</span></td>
                    <td><input className="sheet-input" type="number" min="0" value={cell.ob || ""} onChange={(e) => update(bi, sz, "ob", e.target.value)} /></td>
                    <td><input className="sheet-input" type="number" min="0" value={cell.r || ""} onChange={(e) => update(bi, sz, "r", e.target.value)} /></td>
                    <td className="total-cell">{(cell.ob || 0) + (cell.r || 0)}</td>
                    <td><input className="sheet-input" type="number" min="0" value={cell.s || ""} onChange={(e) => update(bi, sz, "s", e.target.value)} /></td>
                    <td style={{ color: (cell.cb || 0) < 0 ? "#e08080" : "#c0a070" }}>{(cell.ob || 0) + (cell.r || 0) - (cell.s || 0)}</td>
                    <td style={{ color: "#7a6040", fontSize: 11 }}>{rate > 0 ? inr(rate) : "—"}</td>
                    {si === 0 && <td className="amount-cell" rowSpan={4}>{rowAmount(row) > 0 ? inr(rowAmount(row)) : "—"}</td>}
                  </tr>
                );
              })
            )}
          </tbody>
          <tfoot>
            <tr>
              <td colSpan={8} style={{ textAlign: "right", color: "#7a5535", fontSize: 12, letterSpacing: 1 }}>GRAND TOTAL</td>
              <td style={{ color: "#d4a055", fontSize: 16 }}>{inr(grandTotal)}</td>
            </tr>
          </tfoot>
        </table>
      </div>
      <div style={{ marginTop: 18, display: "flex", gap: 12, alignItems: "center" }}>
        <button className="btn btn-p" onClick={save} disabled={saving}>{saving ? "Saving..." : "💾 Save Sheet"}</button>
        {saved && <span style={{ color: "#72c98a", fontSize: 13 }}>✓ Saved for {fmtDate(date)}</span>}
      </div>
    </div>
  );
}

// ══════════════════ CASH FLOW ══════════════════════════════════════════════════
function CashFlow({ user }) {
  const [date, setDate] = useState(todayStr());
  const [type, setType] = useState("in");
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [logs, setLogs] = useState([]);
  const [msg, setMsg] = useState(null);

  useEffect(() => { loadLogs(date); }, [date]);

  const loadLogs = async (d) => {
    const { data } = await supabase.from("cash_logs").select("*").eq("date", d).order("created_at");
    setLogs(data || []);
  };

  const add = async () => {
    if (!amount || isNaN(amount)) { setMsg({ t: "e", m: "Enter a valid amount." }); return; }
    await supabase.from("cash_logs").insert({ date, type, amount: parseFloat(amount), note: note || `Cash ${type}`, by_user: user.name });
    setAmount(""); setNote("");
    setMsg({ t: "s", m: "Entry added!" });
    setTimeout(() => setMsg(null), 2000);
    loadLogs(date);
  };

  const salesAmt = logs.filter((c) => c.type === "sales").reduce((a, c) => a + c.amount, 0);
  const inAmt = logs.filter((c) => c.type === "in").reduce((a, c) => a + c.amount, 0);
  const outAmt = logs.filter((c) => c.type === "out").reduce((a, c) => a + c.amount, 0);
  const openAmt = logs.filter((c) => c.type === "opening").reduce((a, c) => a + c.amount, 0);
  const closeBal = openAmt + salesAmt + inAmt - outAmt;

  return (
    <div>
      <div className="pt">Cash Flow</div>
      <p className="ps">Track daily cash in, cash out, opening & closing balances</p>
      <div className="date-row">
        <div><label>Date</label><input type="date" value={date} onChange={(e) => setDate(e.target.value)} style={{ width: 180 }} /></div>
      </div>
      <div className="sum-row">
        <div className="sum-box b"><div className="lbl">Opening Balance</div><div className="val">{inr(openAmt)}</div></div>
        <div className="sum-box g"><div className="lbl">Sales (auto)</div><div className="val">{inr(salesAmt)}</div></div>
        <div className="sum-box g"><div className="lbl">Cash In</div><div className="val">{inr(inAmt)}</div></div>
        <div className="sum-box r"><div className="lbl">Cash Out</div><div className="val">{inr(outAmt)}</div></div>
        <div className="sum-box"><div className="lbl">Closing Balance</div><div className="val">{inr(closeBal)}</div></div>
      </div>
      <div className="card">
        <div className="card-hdr"><span className="card-title">Add Cash Entry</span></div>
        {msg && <div className={`alert alert-${msg.t}`}>{msg.m}</div>}
        <div className="cash-type-row">
          {["in", "out", "opening"].map((t) => (
            <button key={t} className={`cash-type-btn ${t === "out" ? "out" : "in"}${type === t ? " active" : ""}`} onClick={() => setType(t)}>
              {t === "in" ? "💵 Cash In" : t === "out" ? "💸 Cash Out" : "🏦 Opening Balance"}
            </button>
          ))}
        </div>
        <div className="fr c3">
          <div><label>Amount (₹)</label><input type="number" placeholder="0" value={amount} onChange={(e) => setAmount(e.target.value)} /></div>
          <div><label>Note</label><input placeholder="e.g. Petty cash, rent paid…" value={note} onChange={(e) => setNote(e.target.value)} /></div>
          <div style={{ display: "flex", alignItems: "flex-end" }}><button className="btn btn-p" onClick={add} style={{ width: "100%" }}>Add Entry</button></div>
        </div>
      </div>
      <div className="card">
        <div className="card-hdr"><span className="card-title">Entries for {fmtDate(date)}</span></div>
        {logs.length === 0 ? <p style={{ color: "#4a3828", fontSize: 13 }}>No entries for this date.</p> :
          <table className="htable">
            <thead><tr><th>Type</th><th>Amount</th><th>Note</th><th>By</th></tr></thead>
            <tbody>
              {logs.map((c) => (
                <tr key={c.id}>
                  <td><span className={`badge ${c.type === "out" ? "bg-r" : c.type === "sales" ? "bg-p" : c.type === "opening" ? "bg-e" : "bg-g"}`}>
                    {c.type === "in" ? "Cash In" : c.type === "out" ? "Cash Out" : c.type === "opening" ? "Opening" : "Sales"}
                  </span></td>
                  <td style={{ color: c.type === "out" ? "#e08080" : "#72c98a", fontWeight: 600 }}>{inr(c.amount)}</td>
                  <td>{c.note}</td>
                  <td style={{ color: "#5a4030" }}>{c.by_user || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        }
      </div>
    </div>
  );
}

// ══════════════════ HISTORY ════════════════════════════════════════════════════
function History({ brands, rates, isPartner }) {
  const [sheets, setSheets] = useState([]);
  const [selected, setSelected] = useState(null);
  const [rows, setRows] = useState([]);

  useEffect(() => {
    supabase.from("daily_sheets").select("*").order("date", { ascending: false }).then(({ data }) => setSheets(data || []));
  }, []);

  const viewSheet = async (sheet) => {
    const { data } = await supabase.from("sheet_rows").select("*").eq("sheet_id", sheet.id);
    const built = brands.map((brand) => {
      const sizes = {};
      SIZES.forEach((s) => {
        const found = data?.find((r) => r.brand_name === brand && r.size === s);
        sizes[s] = found || { ob: 0, r: 0, t: 0, s: 0, cb: 0 };
      });
      return { brand, sizes };
    });
    setRows(built);
    setSelected(sheet);
  };

  if (selected) {
    return (
      <div>
        <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 20 }}>
          <button className="btn btn-ghost btn-sm" onClick={() => setSelected(null)}>← Back</button>
          <div className="pt" style={{ margin: 0 }}>Sheet — {fmtDate(selected.date)}</div>
          <span style={{ color: "#5a4030", fontSize: 13 }}>Cashier: {selected.cashier}</span>
        </div>
        <div className="sheet-wrap">
          <table className="sheet">
            <thead>
              <tr><th className="left">Brand</th><th>Size</th><th>OB</th><th>R</th><th>T</th><th>S</th><th>CB</th><th>Rate (₹)</th><th>Amount (₹)</th></tr>
            </thead>
            <tbody>
              {rows.map((row) =>
                SIZES.map((sz, si) => {
                  const cell = row.sizes[sz];
                  const rate = rates[row.brand]?.[sz] || 0;
                  const rowAmt = SIZES.reduce((a, s) => a + (row.sizes[s].s || 0) * (rates[row.brand]?.[s] || 0), 0);
                  return (
                    <tr key={row.brand + sz} className={si === 0 ? "brand-row" : ""}>
                      {si === 0 && <td className="brand-cell" rowSpan={4}>{row.brand}</td>}
                      <td className="size-cell">{sz}</td>
                      <td>{cell.ob || 0}</td><td>{cell.r || 0}</td>
                      <td className="total-cell">{cell.t || 0}</td>
                      <td>{cell.s || 0}</td>
                      <td>{cell.cb || 0}</td>
                      <td style={{ color: "#7a6040", fontSize: 11 }}>{rate > 0 ? inr(rate) : "—"}</td>
                      {si === 0 && <td className="amount-cell" rowSpan={4}>{rowAmt > 0 ? inr(rowAmt) : "—"}</td>}
                    </tr>
                  );
                })
              )}
            </tbody>
            <tfoot>
              <tr>
                <td colSpan={8} style={{ textAlign: "right", color: "#7a5535", fontSize: 12 }}>GRAND TOTAL</td>
                <td style={{ color: "#d4a055", fontSize: 16 }}>{inr(selected.grand_total)}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="pt">History</div>
      <p className="ps">View all saved daily sheets</p>
      <div className="card">
        {sheets.length === 0 ? <p style={{ color: "#4a3828" }}>No sheets saved yet.</p> :
          <table className="htable">
            <thead><tr><th>Date</th><th>Cashier</th><th>Grand Total</th><th>Saved At</th><th></th></tr></thead>
            <tbody>
              {sheets.map((s) => (
                <tr key={s.id}>
                  <td style={{ fontWeight: 600, color: "#d4a055" }}>{fmtDate(s.date)}</td>
                  <td>{s.cashier}</td>
                  <td style={{ color: "#72c98a", fontWeight: 600 }}>{inr(s.grand_total)}</td>
                  <td style={{ color: "#4a3828", fontSize: 12 }}>{new Date(s.saved_at).toLocaleString("en-IN")}</td>
                  <td><button className="btn btn-ghost btn-sm" onClick={() => viewSheet(s)}>View</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        }
      </div>
    </div>
  );
}

// ══════════════════ BRAND & RATES ═════════════════════════════════════════════
function BrandRates({ brands, setBrands, rates, setRates, onRefresh }) {
  const [newBrand, setNewBrand] = useState("");
  const [editRates, setEditRates] = useState(() => JSON.parse(JSON.stringify(rates)));
  const [msg, setMsg] = useState(null);

  useEffect(() => { setEditRates(JSON.parse(JSON.stringify(rates))); }, [rates]);

  const addBrand = async () => {
    const b = newBrand.trim();
    if (!b) return;
    if (brands.includes(b)) { setMsg({ t: "e", m: "Brand already exists." }); return; }
    await supabase.from("brands").insert({ name: b });
    setNewBrand("");
    setMsg({ t: "s", m: `Brand "${b}" added!` });
    setTimeout(() => setMsg(null), 2000);
    onRefresh();
  };

  const removeBrand = async (b) => {
    if (!window.confirm(`Remove "${b}"?`)) return;
    await supabase.from("brands").delete().eq("name", b);
    await supabase.from("rates").delete().eq("brand_name", b);
    onRefresh();
  };

  const saveRates = async () => {
    const upserts = [];
    Object.entries(editRates).forEach(([brand, sizes]) => {
      SIZES.forEach((s) => { upserts.push({ brand_name: brand, size: s, price: sizes[s] || 0 }); });
    });
    await supabase.from("rates").upsert(upserts, { onConflict: "brand_name,size" });
    setMsg({ t: "s", m: "Rates saved!" });
    setTimeout(() => setMsg(null), 2000);
    onRefresh();
  };

  const updateRate = (brand, size, val) => {
    setEditRates((prev) => ({ ...prev, [brand]: { ...prev[brand], [size]: parseFloat(val) || 0 } }));
  };

  return (
    <div>
      <div className="pt">Brands & Rates</div>
      <p className="ps">Manage liquor brands and set selling price per bottle size</p>
      {msg && <div className={`alert alert-${msg.t}`}>{msg.m}</div>}
      <div className="card">
        <div className="card-hdr"><span className="card-title">Add New Brand</span></div>
        <div style={{ display: "flex", gap: 12 }}>
          <input placeholder="Brand name e.g. Johnnie Walker Black" value={newBrand} onChange={(e) => setNewBrand(e.target.value)} style={{ maxWidth: 340 }} onKeyDown={(e) => e.key === "Enter" && addBrand()} />
          <button className="btn btn-p" onClick={addBrand}>Add Brand</button>
        </div>
      </div>
      <div className="card">
        <div className="card-hdr">
          <span className="card-title">Brands & Selling Rates (₹ per bottle)</span>
          <button className="btn btn-g btn-sm" onClick={saveRates}>💾 Save Rates</button>
        </div>
        <div style={{ overflowX: "auto" }}>
          <table className="htable" style={{ minWidth: 600 }}>
            <thead><tr><th style={{ minWidth: 180 }}>Brand</th><th>Q (Quarter)</th><th>N (Nip)</th><th>P (Pint)</th><th>D (Full)</th><th></th></tr></thead>
            <tbody>
              {brands.map((b) => (
                <tr key={b}>
                  <td style={{ color: "#d4a055", fontWeight: 600 }}>{b}</td>
                  {SIZES.map((s) => (
                    <td key={s}><input type="number" min="0" style={{ width: 90, padding: "6px 8px", fontSize: 12 }} value={editRates[b]?.[s] || ""} onChange={(e) => updateRate(b, s, e.target.value)} placeholder="0" /></td>
                  ))}
                  <td><button className="btn btn-d btn-sm" onClick={() => removeBrand(b)}>Remove</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div style={{ marginTop: 14 }}><button className="btn btn-g" onClick={saveRates}>💾 Save All Rates</button></div>
      </div>
    </div>
  );
}

// ══════════════════ USER MANAGEMENT ══════════════════════════════════════════
function UserMgmt() {
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState({ name: "", username: "", password: "", role: "employee" });
  const [msg, setMsg] = useState(null);

  useEffect(() => {
    supabase.from("users").select("*").order("role").then(({ data }) => setUsers(data || []));
  }, []);

  const add = async () => {
    if (!form.name || !form.username || !form.password) { setMsg({ t: "e", m: "Fill all fields." }); return; }
    const { error } = await supabase.from("users").insert(form);
    if (error) { setMsg({ t: "e", m: "Username already taken." }); return; }
    setForm({ name: "", username: "", password: "", role: "employee" });
    setMsg({ t: "s", m: "User added!" });
    setTimeout(() => setMsg(null), 2000);
    const { data } = await supabase.from("users").select("*").order("role");
    setUsers(data || []);
  };

  const remove = async (id) => {
    if (!window.confirm("Remove this user?")) return;
    await supabase.from("users").delete().eq("id", id);
    setUsers(users.filter((u) => u.id !== id));
  };

  return (
    <div>
      <div className="pt">User Management</div>
      <p className="ps">Add or remove partners and staff accounts</p>
      {msg && <div className={`alert alert-${msg.t}`}>{msg.m}</div>}
      <div className="card">
        <div className="card-hdr"><span className="card-title">Add New User</span></div>
        <div className="fr c4">
          <div><label>Full Name</label><input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Name" /></div>
          <div><label>Username</label><input value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} placeholder="username" /></div>
          <div><label>Password</label><input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="••••••" /></div>
          <div><label>Role</label>
            <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
              <option value="partner">Partner (Full Access)</option>
              <option value="employee">Employee (Limited)</option>
            </select>
          </div>
        </div>
        <button className="btn btn-p" onClick={add}>Add User</button>
      </div>
      <div className="card">
        <div className="card-hdr"><span className="card-title">All Users ({users.length})</span></div>
        <table className="htable">
          <thead><tr><th>Name</th><th>Username</th><th>Role</th><th></th></tr></thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id}>
                <td style={{ fontWeight: 600, color: "#c0a070" }}>{u.name}</td>
                <td style={{ color: "#7a6040", fontFamily: "monospace" }}>{u.username}</td>
                <td><span className={`badge ${u.role === "partner" ? "bg-p" : "bg-e"}`}>{u.role === "partner" ? "Partner" : "Employee"}</span></td>
                <td><button className="btn btn-d btn-sm" onClick={() => remove(u.id)}>Remove</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ══════════════════ DASHBOARD ═════════════════════════════════════════════════
function Dashboard({ rates, brands }) {
  const [sheets, setSheets] = useState([]);
  const [todayLogs, setTodayLogs] = useState([]);
  const today = todayStr();

  useEffect(() => {
    supabase.from("daily_sheets").select("*").order("date", { ascending: false }).limit(10).then(({ data }) => setSheets(data || []));
    supabase.from("cash_logs").select("*").eq("date", today).then(({ data }) => setTodayLogs(data || []));
  }, []);

  const todaySh = sheets.find((s) => s.date === today);
  const last7Rev = sheets.slice(0, 7).reduce((a, s) => a + (s.grand_total || 0), 0);
  const cashIn = todayLogs.filter((c) => c.type !== "out").reduce((a, c) => a + c.amount, 0);
  const cashOut = todayLogs.filter((c) => c.type === "out").reduce((a, c) => a + c.amount, 0);

  return (
    <div>
      <div className="pt">Dashboard</div>
      <p className="ps">Overview — {fmtDate(today)}</p>
      <div className="sg">
        <div className="sc g"><div className="sv">{inr(todaySh?.grand_total || 0)}</div><div className="sl">Today's Revenue</div></div>
        <div className="sc b"><div className="sv">{inr(last7Rev)}</div><div className="sl">Last 7 Days</div></div>
        <div className="sc g"><div className="sv">{inr(cashIn)}</div><div className="sl">Cash In Today</div></div>
        <div className="sc r"><div className="sv">{inr(cashOut)}</div><div className="sl">Cash Out Today</div></div>
      </div>
      <div className="card">
        <div className="card-hdr"><span className="card-title">Recent Daily Sheets</span></div>
        {sheets.length === 0 ? <p style={{ color: "#4a3828" }}>No sheets saved yet.</p> :
          <table className="htable">
            <thead><tr><th>Date</th><th>Cashier</th><th>Revenue</th><th>Saved At</th></tr></thead>
            <tbody>
              {sheets.map((s) => (
                <tr key={s.id}>
                  <td style={{ fontWeight: 600, color: "#d4a055" }}>{fmtDate(s.date)}</td>
                  <td>{s.cashier}</td>
                  <td style={{ color: "#72c98a", fontWeight: 600 }}>{inr(s.grand_total)}</td>
                  <td style={{ color: "#4a3828", fontSize: 12 }}>{new Date(s.saved_at).toLocaleString("en-IN")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        }
      </div>
    </div>
  );
}

// ══════════════════ RESTRICTED ════════════════════════════════════════════════
function Restricted() {
  return (
    <div className="restricted">
      <h3>🔒 Partner Access Only</h3>
      <p>This section is restricted to partners only.</p>
    </div>
  );
}