
import React, { useEffect, useState, useMemo } from 'react';
import axios from 'axios';

const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
const api = axios.create({ baseURL: API_BASE });
api.interceptors.request.use(cfg => {
  const t = localStorage.getItem('token');
  if (t) cfg.headers.Authorization = `Bearer ${t}`;
  return cfg;
});

/* ---------- Simple styles (you can move to CSS file) ---------- */
const styles = {
  container: { maxWidth: 1100, margin: '24px auto', padding: '0 16px', fontFamily: 'Inter, Arial, sans-serif' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 },
  nav: { display: 'flex', gap: 8 },
  badge: { background: '#0ea5a4', color: 'white', padding: '6px 10px', borderRadius: 6, cursor: 'pointer' },
  card: { background: 'white', padding: 16, borderRadius: 8, boxShadow: '0 6px 18px rgba(0,0,0,0.06)' },
  table: { width: '100%', borderCollapse: 'collapse' },
};

/* ---------- Mock data fallback ---------- */
const MOCK_USERS = [
  { id: 1, name: 'System Administrator Example 123', email: 'admin@example.com', address: 'HQ', role: 'SYSTEM_ADMIN' },
  { id: 2, name: 'Raghav Kumar Longname Example 456', email: 'user1@example.com', address: 'Delhi', role: 'NORMAL_USER' },
  { id: 3, name: 'Store Owner Example 789', email: 'owner@example.com', address: 'Mumbai', role: 'STORE_OWNER' },
];
const MOCK_STORES = [
  { id: 1, name: 'ElectroMart', email: 'store1@shop.com', address: 'MG Road', avgRating: 4.2 },
  { id: 2, name: 'CameraHub', email: 'store2@shop.com', address: 'Sector 18', avgRating: 4.7 },
];

/* ---------- Utilities ---------- */
function formatPrice(n) { return '₹' + (n || 0).toLocaleString('en-IN'); }

/* ---------- Auth helpers ---------- */
function saveSession(token, user) { localStorage.setItem('token', token); localStorage.setItem('user', JSON.stringify(user)); }
function getUser() { try { return JSON.parse(localStorage.getItem('user')); } catch(e){ return null; } }
function logout() { localStorage.removeItem('token'); localStorage.removeItem('user'); window.location.reload(); }

/* ---------- App ---------- */
export default function App() {
  const [route, setRoute] = useState('stores'); // 'stores' | 'admin' | 'owner' | 'login'
  const user = getUser();

  useEffect(() => {
    // simple routing from hash
    const h = window.location.hash.replace('#','');
    if (h) setRoute(h);
    const onHash = () => setRoute(window.location.hash.replace('#','') || 'stores');
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  return (
    <div style={styles.container}>
      <Header user={user} onNav={(r)=>{ setRoute(r); window.location.hash = r; }} onLogout={logout} />

      {route === 'stores' && <StoreListing />}
      {route === 'admin' && <AdminDashboard />}
      {route === 'owner' && <OwnerDashboard />}
      {route === 'login' && <Auth onLogin={() => window.location.reload()} />}

      <footer style={{ marginTop: 28, textAlign: 'center', color: '#666' }}>© {new Date().getFullYear()} Gadgets Ecomerss</footer>
    </div>
  );
}

/* ---------- Header ---------- */
function Header({ user, onNav, onLogout }) {
  return (
    <div style={styles.header}>
      <h2 style={{ margin: 0 }}>Gadgets — Ecomerss</h2>
      <div style={styles.nav}>
        <button onClick={() => onNav('stores')} style={styles.badge}>Stores</button>
        <button onClick={() => onNav('owner')} style={{...styles.badge, background:'#2563eb'}}>Owner</button>
        <button onClick={() => onNav('admin')} style={{...styles.badge, background:'#7c3aed'}}>Admin</button>
        {!user ? (
          <button onClick={() => onNav('login')} style={{...styles.badge, background:'#f59e0b'}}>Login</button>
        ) : (
          <div style={{ display:'flex', gap:8, alignItems:'center' }}>
            <div style={{ padding: '6px 10px', borderRadius:6, background:'#eef2ff' }}>{user.name}</div>
            <button onClick={onLogout} style={{ padding:'6px 10px', borderRadius:6 }}>Logout</button>
          </div>
        )}
      </div>
    </div>
  );
}

/* ---------- Auth Page (Signup/Login simplified) ---------- */
function Auth({ onLogin }){
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [msg, setMsg] = useState('');

  const login = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/auth/login', { email, password });
      saveSession(res.data.token, res.data.user);
      setMsg('Login successful');
      onLogin();
    } catch (err) {
      console.error(err);
      setMsg('Login failed — using mock login for demo');
      // fallback mock session
      saveSession('demo-token', { id: 2, name: 'Demo User', role: 'NORMAL_USER' });
      onLogin();
    }
  };

  return (
    <div style={{...styles.card, maxWidth:480, margin:'24px auto'}}>
      <h3>Login</h3>
      <form onSubmit={login} style={{ display:'grid', gap:10, marginTop:12 }}>
        <input placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} />
        <input placeholder="Password" type="password" value={password} onChange={e=>setPassword(e.target.value)} />
        <button style={{ padding:'8px 12px', background:'#2563eb', color:'white', border:'none' }}>Login</button>
        {msg && <div style={{ color:'#d97706' }}>{msg}</div>}
      </form>
    </div>
  );
}

/* ---------- Store Listing (for Normal Users) ---------- */
function StoreListing(){
  const [stores, setStores] = useState([]);
  const [q, setQ] = useState('');
  const [sort, setSort] = useState('name');
  const [loading, setLoading] = useState(true);

  useEffect(()=>{ load(); }, []);
  const load = async () => {
    try{
      const res = await api.get('/stores', { params: { limit: 100 } });
      setStores(res.data);
    }catch(e){
      console.warn('API stores failed, using mock', e);
      setStores(MOCK_STORES);
    }finally{ setLoading(false); }
  };

  const filtered = useMemo(()=>{
    let list = stores.filter(s => s.name.toLowerCase().includes(q.toLowerCase()) || s.address.toLowerCase().includes(q.toLowerCase()));
    if (sort === 'rating') list = list.sort((a,b)=> (b.avgRating||0) - (a.avgRating||0));
    else list = list.sort((a,b)=> a.name.localeCompare(b.name));
    return list;
  }, [stores,q,sort]);

  return (
    <div>
      <div style={{ display:'flex', gap:8, marginBottom:12 }}>
        <input placeholder="Search by name or address" value={q} onChange={e=>setQ(e.target.value)} style={{ flex:1, padding:8 }} />
        <select value={sort} onChange={e=>setSort(e.target.value)}>
          <option value="name">Sort: Name</option>
          <option value="rating">Sort: Rating</option>
        </select>
      </div>

      {loading ? <div>Loading stores...</div> : (
        <div style={{ display:'grid', gap:12 }}>
          {filtered.map(s => (
            <div key={s.id} style={{ ...styles.card, display:'flex', justifyContent:'space-between', alignItems:'center' }}>
              <div>
                <div style={{ fontWeight:700 }}>{s.name}</div>
                <div style={{ color:'#555' }}>{s.address} • {s.email}</div>
                <div style={{ marginTop:6 }}>Overall Rating: <strong>{s.avgRating ?? 'N/A'}</strong></div>
              </div>
              <div style={{ display:'flex', gap:8, alignItems:'center' }}>
                <RatingControl storeId={s.id} onRated={()=>load()} />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* Rating Control - submit/modify rating */
function RatingControl({ storeId, onRated }){
  const [val, setVal] = useState(5);
  const handle = async () => {
    try{
      await api.post('/ratings', { storeId, rating: val });
      alert('Rating submitted');
      if (onRated) onRated();
    }catch(e){
      console.warn('Rating API failed, simulating success', e);
      alert('Rating saved (demo)');
      if (onRated) onRated();
    }
  };
  return (
    <div style={{ display:'flex', gap:8, alignItems:'center' }}>
      <select value={val} onChange={e=>setVal(Number(e.target.value))}>
        {[1,2,3,4,5].map(n => <option key={n} value={n}>{n}</option>)}
      </select>
      <button onClick={handle} style={{ padding:'8px 10px', background:'#0ea5a4', color:'white', border:'none', borderRadius:6 }}>Submit</button>
    </div>
  );
}

/* ---------- Admin Dashboard ---------- */
function AdminDashboard(){
  const [users, setUsers] = useState([]);
  const [stores, setStores] = useState([]);
  const [q, setQ] = useState('');
  const [role, setRole] = useState('');
  const [sortBy, setSortBy] = useState('name');

  useEffect(()=>{ load(); }, []);
  const load = async () => {
    try{
      const [uRes, sRes] = await Promise.all([api.get('/admin/users'), api.get('/admin/stores')]);
      setUsers(uRes.data);
      setStores(sRes.data);
    }catch(e){
      console.warn('Admin APIs failed - using mock', e);
      setUsers(MOCK_USERS);
      setStores(MOCK_STORES);
    }
  };

  const filteredUsers = useMemo(()=>{
    let list = users.filter(u => (!role || u.role === role) && (u.name.toLowerCase().includes(q.toLowerCase()) || u.email.toLowerCase().includes(q.toLowerCase()) || (u.address||'').toLowerCase().includes(q.toLowerCase())));
    if (sortBy) list = list.sort((a,b)=> (a[sortBy]||'').toString().localeCompare((b[sortBy]||'').toString()));
    return list;
  }, [users,q,role,sortBy]);

  return (
    <div>
      <h3>Admin Dashboard</h3>
      <div style={{ display:'flex', gap:8, margin:'12px 0' }}>
        <input placeholder="Filter by name/email/address" value={q} onChange={e=>setQ(e.target.value)} style={{ flex:1, padding:8 }} />
        <select value={role} onChange={e=>setRole(e.target.value)}>
          <option value="">All Roles</option>
          <option value="SYSTEM_ADMIN">Admin</option>
          <option value="NORMAL_USER">Normal User</option>
          <option value="STORE_OWNER">Store Owner</option>
        </select>
        <select value={sortBy} onChange={e=>setSortBy(e.target.value)}>
          <option value="name">Sort: Name</option>
          <option value="email">Sort: Email</option>
        </select>
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
        <div style={styles.card}>
          <h4>Users</h4>
          <table style={styles.table}>
            <thead>
              <tr style={{ textAlign:'left', background:'#f3f4f6' }}>
                <th style={{ padding:8 }}>Name</th>
                <th style={{ padding:8 }}>Email</th>
                <th style={{ padding:8 }}>Address</th>
                <th style={{ padding:8 }}>Role</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map(u => (
                <tr key={u.id}>
                  <td style={{ padding:8 }}>{u.name}</td>
                  <td style={{ padding:8 }}>{u.email}</td>
                  <td style={{ padding:8 }}>{u.address}</td>
                  <td style={{ padding:8 }}>{u.role}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div style={styles.card}>
          <h4>Stores</h4>
          <table style={styles.table}>
            <thead>
              <tr style={{ textAlign:'left', background:'#f3f4f6' }}>
                <th style={{ padding:8 }}>Name</th>
                <th style={{ padding:8 }}>Email</th>
                <th style={{ padding:8 }}>Address</th>
                <th style={{ padding:8 }}>Rating</th>
              </tr>
            </thead>
            <tbody>
              {stores.map(s => (
                <tr key={s.id}>
                  <td style={{ padding:8 }}>{s.name}</td>
                  <td style={{ padding:8 }}>{s.email}</td>
                  <td style={{ padding:8 }}>{s.address}</td>
                  <td style={{ padding:8 }}>{s.avgRating ?? 'N/A'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

/* ---------- Owner Dashboard ---------- */
function OwnerDashboard(){
  const [data, setData] = useState(null);
  useEffect(()=>{ load(); }, []);
  const load = async () => {
    try{
      const res = await api.get('/stores/owner/dashboard');
      setData(res.data);
    }catch(e){
      console.warn('Owner API failed - using mock');
      setData({ 1: { store: { id:1, name:'ElectroMart' }, ratings: [ { user:{ name:'Ravi' }, rating:5 } ], avg:4.2 } });
    }
  };

  if (!data) return <div>Loading owner dashboard...</div>;
  return (
    <div>
      <h3>Owner Dashboard</h3>
      {Object.keys(data).map(k => (
        <div key={k} style={{ ...styles.card, marginBottom:12 }}>
          <div style={{ fontWeight:700 }}>{data[k].store.name} — Avg: {data[k].avg}</div>
          <div style={{ marginTop:8 }}>
            {data[k].ratings.map((r,i) => (
              <div key={i} style={{ borderTop: '1px solid #eee', paddingTop:8, marginTop:8 }}>
                <div style={{ fontWeight:600 }}>{r.user?.name || r.userName}</div>
                <div style={{ color:'#444' }}>Rating: {r.rating}</div>
                {r.comment && <div style={{ color:'#666' }}>{r.comment}</div>}
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
