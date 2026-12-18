import { useState, useEffect } from 'react';
import axios from 'axios';

const API = 'http://localhost:8000/api';

function App() {
  const [token, setToken] = useState(localStorage.getItem('token') || '');
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('user')) || null);
  const [isLogin, setIsLogin] = useState(true);
  const [darkMode, setDarkMode] = useState(false);

  const [authData, setAuthData] = useState({ name: '', email: '', password: '' });
  const [contacts, setContacts] = useState([]);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [editId, setEditId] = useState(null);
  const [copiedId, setCopiedId] = useState(null);
  const [form, setForm] = useState({ name: '', phone: '', email: '', work: '', category: 'Personal' });

  const axiosConfig = { headers: { Authorization: `Bearer ${token}` } };

  useEffect(() => {
    document.body.className = darkMode ? 'dark' : '';
  }, [darkMode]);

  const fetchContacts = async () => {
    if (!token) return;
    try {
      const res = await axios.get(`${API}/contacts?search=${search}`, axiosConfig);
      setContacts(res.data);
    } catch (err) {
      if (err.response?.status === 401) handleLogout();
    }
  };

  useEffect(() => {
    fetchContacts();
  }, [token, search]);

  const handleAuth = async (e) => {
    e.preventDefault();
    try {
      const endpoint = isLogin ? '/auth/login' : '/auth/register';
      const res = await axios.post(`${API}${endpoint}`, authData);
      if (isLogin) {
        localStorage.setItem('token', res.data.token);
        localStorage.setItem('user', JSON.stringify(res.data.user));
        setToken(res.data.token);
        setUser(res.data.user);
      } else {
        alert('Registration successful! Please login.');
        setIsLogin(true);
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Authentication failed');
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    setToken('');
    setUser(null);
  };

  const handleSaveContact = async (e) => {
    e.preventDefault();
    try {
      if (editId) {
        await axios.put(`${API}/contacts/${editId}`, form, axiosConfig);
        setEditId(null);
      } else {
        await axios.post(`${API}/contacts`, form, axiosConfig);
      }
      setForm({ name: '', phone: '', email: '', work: '', category: 'Personal' });
      fetchContacts();
    } catch (err) {
      alert(err.response?.data?.message || err.message || 'Error saving contact');
    }
  };

  const handleEdit = (c) => {
    setEditId(c._id);
    setForm({ name: c.name, phone: c.phone, email: c.email || '', work: c.work || '', category: c.category });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this contact?')) return;
    await axios.delete(`${API}/contacts/${id}`, axiosConfig);
    fetchContacts();
  };

  const toggleFavorite = async (c) => {
    await axios.put(`${API}/contacts/${c._id}`, { isFavorite: !c.isFavorite }, axiosConfig);
    fetchContacts();
  };

  const getWhatsAppLink = (phone, name) => {
    const digits = phone.replace(/\D/g, '');
    const formattedPhone = digits.length === 10 ? `91${digits}` : digits;
    const message = encodeURIComponent(`Hi ${name}!`);
    return "https://wa.me/" + formattedPhone + "?text=" + message;
  };

  const handleCopy = (phone, id) => {
    navigator.clipboard.writeText(phone);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleShare = async (c) => {
    const shareText = `Contact:\nName: ${c.name}\nPhone: ${c.phone}${c.email ? `\nEmail: ${c.email}` : ''}`;
    if (navigator.share) {
      try {
        await navigator.share({ title: c.name, text: shareText });
      } catch (err) {
        console.log('Share cancelled');
      }
    } else {
      window.open(`https://wa.me{encodeURIComponent(shareText)}`, '_blank');
    }
  };
  const exportToCSV = () => {
    if (contacts.length === 0) return alert('No contacts to export!');
    const headers = ['Name,Phone,Email,Work,Category,Favorite'];
    const rows = contacts.map(c => `"${c.name}","${c.phone}","${c.email || ''}","${c.work || ''}","${c.category}","${c.isFavorite ? 'Yes' : 'No'}"`);
    const blob = new Blob([headers.concat(rows).join('\n')], { type: 'text/csv' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'smart_contacts.csv';
    a.click();
  };

  const filteredContacts = contacts.filter((c) => {
    if (selectedCategory === 'All') return true;
    if (selectedCategory === 'Favorites') return c.isFavorite;
    return c.category === selectedCategory;
  });

  if (!token) {
    return (
      <div className="container auth-box">
        <h2>{isLogin ? 'Login to Smart Contact' : 'Create Account'}</h2>
        <form onSubmit={handleAuth} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {!isLogin && (
            <input type="text" placeholder="Full Name" required
              value={authData.name} onChange={(e) => setAuthData({ ...authData, name: e.target.value })} />
          )}
          <input type="email" placeholder="Email Address" required
            value={authData.email} onChange={(e) => setAuthData({ ...authData, email: e.target.value })} />
          <input type="password" placeholder="Password" required
            value={authData.password} onChange={(e) => setAuthData({ ...authData, password: e.target.value })} />
          <button type="submit" className="btn-primary" style={{ width: '100%', marginTop: '6px', padding: '11px' }}>
            {isLogin ? 'Login' : 'Register'}
          </button>
        </form>
        <p style={{ textAlign: 'center', marginTop: '15px', cursor: 'pointer', color: '#2563eb' }}
           onClick={() => setIsLogin(!isLogin)}>
          {isLogin ? "Don't have an account? Register" : 'Already have an account? Login'}
        </p>
      </div>
    );
  }

  return (
    <div>
      <div className="navbar">
        <h3 style={{ margin: 0 }}>📒 Smart Contact Manager</h3>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span>Welcome, <strong>{user?.name}</strong></span>
          <button onClick={() => setDarkMode(!darkMode)} className="btn-outline">
            {darkMode ? '☀️ Light' : '🌙 Dark'}
          </button>
          <button onClick={handleLogout} className="btn-danger">Logout</button>
        </div>
      </div>

      <div className="container">
        <div className="stats-row">
          <div className="stat-box">
            <div className="stat-num">{contacts.length}</div>
            <div className="stat-label">📋 Total Contacts</div>
          </div>
          <div className="stat-box">
            <div className="stat-num">{contacts.filter(c => c.isFavorite).length}</div>
            <div className="stat-label">⭐ Pinned Favorites</div>
          </div>
          <div className="stat-box">
            <div className="stat-num">{contacts.filter(c => c.category === 'Emergency').length}</div>
            <div className="stat-label">🚨 Emergency</div>
          </div>
        </div>

        <h3 style={{ marginTop: 0 }}>{editId ? '✏️ Edit Contact' : '➕ Add New Contact'}</h3>
        <form onSubmit={handleSaveContact} className="form-grid">
          <input type="text" placeholder="Name *" required value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <input type="text" placeholder="Phone Number *" required value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          <input type="email" placeholder="Email" value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <input type="text" placeholder="Work / Company" value={form.work}
            onChange={(e) => setForm({ ...form, work: e.target.value })} />
          <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
            <option value="Personal">Personal</option>
            <option value="Work">Work</option>
            <option value="Family">Family</option>
            <option value="Emergency">Emergency</option>
          </select>
          <button type="submit" className="btn-primary">
            {editId ? 'Update Contact' : '+ Save Contact'}
          </button>
        </form>

        <div className="filter-bar">
          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
            {['All', 'Favorites', 'Personal', 'Work', 'Family', 'Emergency'].map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`btn-outline ${selectedCategory === cat ? 'btn-active' : ''}`}
              >
                {cat}
              </button>
            ))}
          </div>
          <button onClick={exportToCSV} className="btn-success">⬇ Export CSV</button>
        </div>

        <input
          type="text"
          className="search-input"
          placeholder="🔍 Search by name, phone, or email..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <div className="grid">
          {filteredContacts.map((c) => (
            <div key={c._id} className="card">
              <div className="card-info">
                <div className="card-header">
                  <h4 style={{ margin: 0, fontSize: '16px' }}>{c.name}</h4>
                  <span className="badge">{c.category}</span>
                </div>
                <p>📞 {c.phone}</p>
                {c.email && <p>✉️ {c.email}</p>}
                {c.work && <p>🏢 {c.work}</p>}
              </div>

              <div className="card-actions">
                <a href={`tel:${c.phone}`} className="action-btn btn-call">📞 Call</a>
                <a href={getWhatsAppLink(c.phone, c.name)} target="_blank" rel="noopener noreferrer" className="action-btn btn-whatsapp">
                  💬 WhatsApp
                </a>
                {c.email && (
                  <a href={`mailto:${c.email}`} className="action-btn btn-email">✉️ Email</a>
                )}
                <button onClick={() => handleCopy(c.phone, c._id)} className="btn-outline">
                  {copiedId === c._id ? '✅ Copied' : '📋 Copy'}
                </button>
                <button onClick={() => handleShare(c)} className="btn-share">🔗 Share</button>
                <button onClick={() => toggleFavorite(c)} className="btn-fav">
                  {c.isFavorite ? '★ Unpin' : '☆ Pin'}
                </button>
                <button onClick={() => handleEdit(c)} className="btn-outline">Edit</button>
                <button onClick={() => handleDelete(c._id)} className="btn-danger">Delete</button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default App;
