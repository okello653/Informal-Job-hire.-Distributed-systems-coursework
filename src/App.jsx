import { useEffect, useMemo, useState } from 'react'
import { BrowserRouter, Navigate, Route, Routes, useNavigate } from 'react-router-dom'
import {
  BriefcaseBusiness, Users, UserPlus, BarChart3, LogOut, MapPin, Search,
  Clock3, Plus, Pencil, Trash2, Check, X, LayoutDashboard, ClipboardList,
  MessageCircle, WalletCards, Menu, ArrowLeft,
} from 'lucide-react'
import './App.css'

const API = import.meta.env.VITE_API_URL || 'http://localhost/Jobs/backend'

async function api(path, options = {}) {
  const response = await fetch(`${API}/${path}`, {
    headers: { 'Content-Type': 'application/json', Accept: 'application/json', ...options.headers },
    ...options,
  })
  const text = await response.text()
  let data
  try {
    data = JSON.parse(text)
  } catch {
    throw new Error('The PHP server returned an invalid response.')
  }
  if (!response.ok || data.success === false) throw new Error(data.message || 'Request failed')
  return data
}

function getStoredUser() {
  try {
    return JSON.parse(localStorage.getItem('jobsUser')) || null
  } catch {
    return null
  }
}

function Shell({ user, children }) {
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)

  function logout() {
    localStorage.removeItem('jobsUser')
    window.dispatchEvent(new Event('jobs-user-change'))
    navigate('/login')
  }

  const links = user.role === 'worker'
    ? [{ to: '/worker', label: 'Find Jobs', icon: Search }, { to: '/worker/applications', label: 'My Applications', icon: ClipboardList }, { to: '/worker/messages', label: 'Messages', icon: MessageCircle }]
    : user.role === 'client'
      ? [{ to: '/client', label: 'Dashboard', icon: LayoutDashboard }, { to: '/client/jobs', label: 'My Jobs', icon: BriefcaseBusiness }, { to: '/client/post', label: 'Post Job', icon: Plus }, { to: '/client/messages', label: 'Messages', icon: MessageCircle }]
      : [{ to: '/admin', label: 'Dashboard', icon: LayoutDashboard }, { to: '/admin/users', label: 'Users', icon: Users }, { to: '/admin/jobs', label: 'Jobs', icon: BriefcaseBusiness }, { to: '/admin/reports', label: 'Reports', icon: BarChart3 }]

  return (
    <div className="app-shell">
      <aside className={menuOpen ? 'sidebar open' : 'sidebar'}>
        <button className="sidebar-close" onClick={() => setMenuOpen(false)}><X /></button>
        <div className="brand"><span className="brand-mark"><BriefcaseBusiness /></span><span>JobsHub</span></div>
        <nav>
          {links.map(({ to, label, icon: Icon }) => (
            <button key={to} className="nav-link" onClick={() => { navigate(to); setMenuOpen(false) }}><Icon size={19} /><span>{label}</span></button>
          ))}
        </nav>
        <button className="logout" onClick={logout}><LogOut size={19} /><span>Log out</span></button>
      </aside>
      {menuOpen && <button className="sidebar-overlay" aria-label="Close menu" onClick={() => setMenuOpen(false)} />}
      <main className="main">
        <header className="topbar">
          <button className="menu-button" onClick={() => setMenuOpen(true)}><Menu /></button>
          <div className="topbar-user"><span className="avatar">{user.full_name?.charAt(0) || 'U'}</span><div><strong>{user.full_name}</strong><small>{user.role}</small></div></div>
        </header>
        <div className="content">{children}</div>
      </main>
    </div>
  )
}

function Login() {
  const navigate = useNavigate()
  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function submit(event) {
    event.preventDefault()
    setError('')
    setLoading(true)
    try {
      const data = await api('login.php', { method: 'POST', body: JSON.stringify({ identifier, password }) })
      localStorage.setItem('jobsUser', JSON.stringify(data.user))
      window.dispatchEvent(new Event('jobs-user-change'))
      navigate(data.user.role === 'admin' ? '/admin' : data.user.role === 'worker' ? '/worker' : '/client')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-brand"><div className="brand-mark"><BriefcaseBusiness /></div><strong>JobsHub</strong></div>
      <form className="auth-card" onSubmit={submit}>
        <span className="eyebrow">Welcome back</span>
        <h1>Sign in to your account</h1>
        {error && <div className="alert error">{error}</div>}
        <label>Phone number or full name<input value={identifier} onChange={(e) => setIdentifier(e.target.value)} placeholder="Enter your identifier" required /></label>
        <label>Password<input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter your password" required /></label>
        <button className="primary full" disabled={loading}>{loading ? 'Signing in...' : 'Sign in'}</button>
        <p className="auth-switch">Don't have an account? <button type="button" onClick={() => navigate('/register')}>Create account</button></p>
      </form>
    </div>
  )
}

function Register() {
  const navigate = useNavigate()
  const [form, setForm] = useState({ full_name: '', phone: '', email: '', location: '', role: 'worker', password: '', confirm: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function submit(event) {
    event.preventDefault()
    setError('')
    if (form.password.length < 6) return setError('Password must be at least 6 characters.')
    if (form.password !== form.confirm) return setError('Passwords do not match.')
    setLoading(true)
    try {
      await api('register.php', { method: 'POST', body: JSON.stringify(form) })
      navigate('/login')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const set = (key) => (event) => setForm({ ...form, [key]: event.target.value })
  return (
    <div className="auth-page register-page">
      <div className="auth-brand"><div className="brand-mark"><BriefcaseBusiness /></div><strong>JobsHub</strong></div>
      <form className="auth-card register-card" onSubmit={submit}>
        <span className="eyebrow">Join JobsHub</span><h1>Create your account</h1>
        {error && <div className="alert error">{error}</div>}
        <div className="form-grid">
          <label>Full name<input value={form.full_name} onChange={set('full_name')} required /></label>
          <label>Phone number<input value={form.phone} onChange={set('phone')} required /></label>
          <label>Email<input type="email" value={form.email} onChange={set('email')} /></label>
          <label>Location<input value={form.location} onChange={set('location')} required /></label>
        </div>
        <label>I want to<input type="hidden" value="" /> </label>
        <div className="role-picker">
          <button type="button" className={form.role === 'worker' ? 'selected' : ''} onClick={() => setForm({ ...form, role: 'worker' })}><Users />Find work</button>
          <button type="button" className={form.role === 'client' ? 'selected' : ''} onClick={() => setForm({ ...form, role: 'client' })}><BriefcaseBusiness />Hire workers</button>
        </div>
        <div className="form-grid">
          <label>Password<input type="password" value={form.password} onChange={set('password')} required /></label>
          <label>Confirm password<input type="password" value={form.confirm} onChange={set('confirm')} required /></label>
        </div>
        <button className="primary full" disabled={loading}>{loading ? 'Creating...' : 'Create account'}</button>
        <p className="auth-switch">Already have an account? <button type="button" onClick={() => navigate('/login')}>Sign in</button></p>
      </form>
    </div>
  )
}

function PageTitle({ eyebrow, title, action }) {
  return <div className="page-heading"><div>{eyebrow && <span className="eyebrow">{eyebrow}</span>}<h1>{title}</h1></div>{action}</div>
}

function Stat({ icon: Icon, value, label, tone }) {
  return <div className="stat-card"><span className={`stat-icon ${tone}`}><Icon /></span><div><strong>{value}</strong><small>{label}</small></div></div>
}

function JobCard({ job, action, extra }) {
  return (
    <article className="job-card">
      <div className="job-card-top"><span className="category">{job.category || 'General'}</span>{extra}</div>
      <h3>{job.title}</h3>
      <p>{job.description || 'No description provided.'}</p>
      <div className="job-meta"><span><WalletCards /> UGX {Number(job.pay || 0).toLocaleString()}</span><span><MapPin /> {job.location}</span><span><Clock3 /> {job.duration || 'Flexible'}</span></div>
      {action && <div className="card-actions">{action}</div>}
    </article>
  )
}

function WorkerDashboard({ user }) {
  const [jobs, setJobs] = useState([])
  const [applications, setApplications] = useState([])
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('all')
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState('')

  async function load() {
    setLoading(true)
    try {
      const [jobData, appData] = await Promise.all([
        api('get_jobs.php'),
        api(`get_worker_applications.php?worker_id=${user.id}`),
      ])
      setJobs(jobData.jobs || [])
      setApplications(appData.applications || [])
    } catch (err) { setMessage(err.message) }
    finally { setLoading(false) }
  }

  useEffect(() => { load() }, [user.id])

  async function apply(jobId) {
    try {
      await api('apply_job.php', { method: 'POST', body: JSON.stringify({ job_id: jobId, worker_id: user.id, message: '' }) })
      setMessage('Application submitted successfully.')
      load()
    } catch (err) { setMessage(err.message) }
  }

  const appliedIds = new Set(applications.map((item) => String(item.job_id)))
  const filtered = useMemo(() => jobs.filter((job) => {
    const query = search.trim().toLowerCase()
    const matchesSearch = `${job.title || ''} ${job.location || ''}`.toLowerCase().includes(query)
    return (category === 'all' || job.category === category) && matchesSearch
  }), [jobs, search, category])

  const categories = [...new Set(jobs.map((job) => job.category).filter(Boolean))]
  return (
    <Shell user={user}>
      <PageTitle eyebrow="Worker dashboard" title={`Good to see you, ${user.full_name}`} />
      {message && <div className="alert">{message}<button onClick={() => setMessage('')}><X size={16} /></button></div>}
      <div className="stats-grid"><Stat icon={BriefcaseBusiness} value={jobs.length} label="Available jobs" tone="green" /><Stat icon={ClipboardList} value={applications.length} label="Applications" tone="blue" /><Stat icon={Check} value={applications.filter((a) => a.status === 'accepted').length} label="Accepted" tone="orange" /></div>
      <div className="toolbar">
        <label className="search-box"><Search /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search jobs or locations" /></label>
        <select value={category} onChange={(e) => setCategory(e.target.value)}><option value="all">All categories</option>{categories.map((item) => <option key={item}>{item}</option>)}</select>
      </div>
      {loading ? <div className="loading">Loading jobs...</div> : <div className="job-grid">{filtered.map((job) => <JobCard key={job.id} job={job} action={appliedIds.has(String(job.id)) ? <button className="secondary" disabled><Check /> Applied</button> : <button className="primary" onClick={() => apply(job.id)}>Apply now</button>} />)}{filtered.length === 0 && <div className="empty">No jobs match your search.</div>}</div>}
    </Shell>
  )
}

function Applications({ user }) {
  const [applications, setApplications] = useState([])
  const [jobs, setJobs] = useState([])
  useEffect(() => {
    Promise.all([api(`get_worker_applications.php?worker_id=${user.id}`), api('get_jobs.php')]).then(([apps, data]) => {
      setApplications(apps.applications || [])
      setJobs(data.jobs || [])
    }).catch(() => {})
  }, [user.id])
  return <Shell user={user}><PageTitle eyebrow="Applications" title="My applications" /><div className="table-card">{applications.length === 0 ? <div className="empty">You have not applied to any jobs yet.</div> : applications.map((app) => {
    const job = jobs.find((item) => String(item.id) === String(app.job_id))
    return <div className="application-row" key={app.application_id}><div><strong>{job?.title || `Job #${app.job_id}`}</strong><small>{job?.location || 'Unknown location'} · {app.applied_at}</small></div><span className={`status ${app.status || 'pending'}`}>{app.status || 'pending'}</span></div>
  })}</div></Shell>
}

function JobForm({ user, existing = null, onDone }) {
  const navigate = useNavigate()
  const [form, setForm] = useState(existing || { title: '', category: 'cleaning', description: '', pay: '', location: '', duration: '', deadline: '', skills: '' })
  const [error, setError] = useState('')
  function set(key) { return (event) => setForm({ ...form, [key]: event.target.value }) }
  async function submit(event) {
    event.preventDefault()
    setError('')
    try {
      const payload = { ...form, pay: Number(form.pay), skills: typeof form.skills === 'string' ? form.skills : JSON.stringify(form.skills) }
      if (existing) await api('update_job.php', { method: 'POST', body: JSON.stringify({ ...payload, job_id: existing.id }) })
      else await api('post_job.php', { method: 'POST', body: JSON.stringify(payload) })
      onDone?.()
      navigate('/client/jobs')
    } catch (err) { setError(err.message) }
  }
  return <Shell user={user}><PageTitle eyebrow="Job listing" title={existing ? 'Edit job' : 'Post a new job'} /><form className="form-card" onSubmit={submit}>{error && <div className="alert error">{error}</div>}<div className="form-grid"><label>Job title<input value={form.title} onChange={set('title')} required /></label><label>Category<select value={form.category} onChange={set('category')}><option>cleaning</option><option>painting</option><option>gardening</option><option>plumbing</option><option>electrical</option><option>moving</option><option>other</option></select></label><label>Payment (UGX)<input type="number" value={form.pay} onChange={set('pay')} required /></label><label>Location<input value={form.location} onChange={set('location')} required /></label><label>Duration<input value={form.duration} onChange={set('duration')} required /></label><label>Deadline<input type="date" value={form.deadline} onChange={set('deadline')} required /></label></div><label>Description<textarea value={form.description} onChange={set('description')} required /></label><label>Required skills <small>(comma separated)</small><input value={form.skills} onChange={set('skills')} required /></label><div className="form-actions"><button type="button" className="secondary" onClick={() => navigate(-1)}><ArrowLeft /> Cancel</button><button className="primary">{existing ? 'Save changes' : 'Post job'}</button></div></form></Shell>
}

function ClientDashboard({ user }) {
  const navigate = useNavigate()
  const [jobs, setJobs] = useState([])
  useEffect(() => { api('get_jobs.php').then((data) => setJobs(data.jobs || [])).catch(() => {}) }, [])
  return (
    <Shell user={user}>
      <PageTitle eyebrow="Client dashboard" title={`Hello, ${user.full_name}`} action={<button className="primary" onClick={() => navigate('/client/post')}><Plus /> Post job</button>} />
      <div className="stats-grid"><Stat icon={BriefcaseBusiness} value={jobs.length} label="Job listings" tone="green" /><Stat icon={Users} value="-" label="Applicants" tone="blue" /><Stat icon={Check} value="-" label="Completed" tone="orange" /></div>
      <PageTitle title="Recent job posts" />
      <div className="job-grid">{jobs.slice(0, 6).map((job) => <JobCard key={job.id} job={job} extra={<button className="icon-button" onClick={() => navigate(`/client/jobs/${job.id}`)}><Pencil /></button>} />)}{jobs.length === 0 && <div className="empty">No jobs posted yet.</div>}</div>
    </Shell>
  )
}

function MyJobs({ user }) {
  const navigate = useNavigate()
  const [jobs, setJobs] = useState([])
  const [error, setError] = useState('')
  async function load() { try { const data = await api('get_jobs.php'); setJobs(data.jobs || []) } catch (err) { setError(err.message) } }
  useEffect(() => { load() }, [])
  async function remove(job) {
    if (!window.confirm(`Delete "${job.title}"?`)) return
    try { await api(`delete_job.php?job_id=${job.id}`); load() } catch (err) { setError(err.message) }
  }
  return <Shell user={user}><PageTitle eyebrow="Manage listings" title="My jobs" action={<button className="primary" onClick={() => navigate('/client/post')}><Plus /> Post job</button>} />{error && <div className="alert error">{error}</div>}<div className="job-grid">{jobs.map((job) => <JobCard key={job.id} job={job} action={<><button className="secondary" onClick={() => navigate(`/client/jobs/${job.id}`)}><Pencil /> Edit</button><button className="danger" onClick={() => remove(job)}><Trash2 /> Delete</button></>} />)}{jobs.length === 0 && <div className="empty">No jobs found.</div>}</div></Shell>
}

function EditJob({ user }) {
  const [job, setJob] = useState(null)
  const id = window.location.pathname.split('/').pop()
  useEffect(() => { api(`get_job.php?id=${id}`).then((data) => setJob(data.job || data)).catch(() => {}) }, [id])
  if (!job) return <Shell user={user}><div className="loading">Loading job...</div></Shell>
  return <JobForm user={user} existing={job} />
}

function AdminDashboard({ user }) {
  const navigate = useNavigate()
  const [users, setUsers] = useState([])
  const [jobs, setJobs] = useState([])
  useEffect(() => {
    Promise.all([api('admin_manage_data.php?type=users'), api('admin_manage_data.php?type=jobs')]).then(([u, j]) => {
      setUsers(u.data || [])
      setJobs(j.data || [])
    }).catch(() => {})
  }, [])
  return <Shell user={user}><PageTitle eyebrow="Administration" title="Platform overview" /><div className="stats-grid"><Stat icon={Users} value={users.length} label="Registered users" tone="blue" /><Stat icon={BriefcaseBusiness} value={jobs.length} label="Job listings" tone="green" /><Stat icon={BarChart3} value={users.filter((u) => u.role === 'worker').length} label="Workers" tone="orange" /></div><div className="admin-actions"><button onClick={() => navigate('/admin/users')}><UserPlus /><strong>Add or manage users</strong><span>Control user accounts</span></button><button onClick={() => navigate('/admin/jobs')}><BriefcaseBusiness /><strong>Manage jobs</strong><span>Review and remove listings</span></button><button onClick={() => navigate('/admin/reports')}><BarChart3 /><strong>Generate reports</strong><span>View platform statistics</span></button></div></Shell>
}

function AdminUsers({ user }) {
  const [users, setUsers] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ full_name: '', phone: '', email: '', location: '', password: '', role: 'worker' })
  const [message, setMessage] = useState('')
  async function load() { const data = await api('admin_manage_data.php?type=users'); setUsers(data.data || []) }
  useEffect(() => { load().catch(() => {}) }, [])
  async function add(event) {
    event.preventEvent?.()
    event.preventDefault()
    try { await api('admin_add_user.php', { method: 'POST', body: JSON.stringify(form) }); setShowForm(false); setMessage('User added successfully.'); load() } catch (err) { setMessage(err.message) }
  }
  async function remove(id) { if (!window.confirm('Delete this user?')) return; try { await api('admin_delete_user.php', { method: 'POST', body: JSON.stringify({ user_id: id }) }); load() } catch (err) { setMessage(err.message) } }
  const set = (key) => (event) => setForm({ ...form, [key]: event.target.value })
  return <Shell user={user}><PageTitle eyebrow="Administration" title="Manage users" action={<button className="primary" onClick={() => setShowForm(!showForm)}><Plus /> Add user</button>} />{message && <div className="alert">{message}</div>}{showForm && <form className="form-card compact" onSubmit={add}><div className="form-grid"><label>Full name<input value={form.full_name} onChange={set('full_name')} required /></label><label>Phone<input value={form.phone} onChange={set('phone')} required /></label><label>Email<input value={form.email} onChange={set('email')} /></label><label>Location<input value={form.location} onChange={set('location')} /></label><label>Password<input type="password" value={form.password} onChange={set('password')} required /></label><label>Role<select value={form.role} onChange={set('role')}><option>worker</option><option>client</option><option>admin</option></select></label></div><button className="primary">Add user</button></form>}<div className="table-card">{users.map((item) => <div className="table-row" key={item.id}><span className="avatar small">{item.full_name?.charAt(0)}</span><div><strong>{item.full_name}</strong><small>{item.phone}</small></div><span className={`status ${item.role}`}>{item.role}</span><button className="icon-button danger-icon" onClick={() => remove(item.id)}><Trash2 /></button></div>)}</div></Shell>
}

function AdminJobs({ user }) {
  const [jobs, setJobs] = useState([])
  const [message, setMessage] = useState('')
  async function load() { const data = await api('admin_manage_data.php?type=jobs'); setJobs(data.data || []) }
  useEffect(() => { load().catch(() => {}) }, [])
  async function remove(id) { if (!window.confirm('Delete this job?')) return; try { await api(`delete_job.php?job_id=${id}`); load() } catch (err) { setMessage(err.message) } }
  return <Shell user={user}><PageTitle eyebrow="Administration" title="Manage jobs" />{message && <div className="alert error">{message}</div>}<div className="table-card">{jobs.map((job) => <div className="table-row" key={job.id}><span className="avatar job-avatar"><BriefcaseBusiness /></span><div><strong>{job.title}</strong><small>{job.location} · UGX {Number(job.pay).toLocaleString()}</small></div><button className="icon-button danger-icon" onClick={() => remove(job.id)}><Trash2 /></button></div>)}</div></Shell>
}

function AdminReports({ user }) {
  const [users, setUsers] = useState([])
  const [jobs, setJobs] = useState([])
  useEffect(() => {
    Promise.all([api('admin_manage_data.php?type=users'), api('admin_manage_data.php?type=jobs')]).then(([u, j]) => { setUsers(u.data || []); setJobs(j.data || []) }).catch(() => {})
  }, [])
  const workers = users.filter((u) => u.role === 'worker').length
  const clients = users.filter((u) => u.role === 'client').length
  return <Shell user={user}><PageTitle eyebrow="Administration" title="Platform reports" /><div className="stats-grid"><Stat icon={Users} value={users.length} label="Total users" tone="blue" /><Stat icon={BriefcaseBusiness} value={jobs.length} label="Total jobs" tone="green" /><Stat icon={Users} value={workers} label="Workers" tone="orange" /><Stat icon={Users} value={clients} label="Clients" tone="purple" /></div><div className="report-card"><h3>Platform summary</h3><p><strong>{jobs.length}</strong> jobs are currently represented in the database.</p><p><strong>{workers}</strong> workers and <strong>{clients}</strong> clients are registered.</p></div></Shell>
}

function Placeholder({ user, title }) {
  return <Shell user={user}><PageTitle eyebrow="JobsHub" title={title} /><div className="empty-panel">This feature is available in the mobile app and can be connected to the matching PHP endpoints.</div></Shell>
}

function Protected({ user, children }) {
  if (!user) return <Navigate to="/login" replace />
  return children
}

export default function App() {
  const [user, setUser] = useState(getStoredUser)

  useEffect(() => {
    const refresh = () => setUser(getStoredUser())
    window.addEventListener('storage', refresh)
    window.addEventListener('jobs-user-change', refresh)
    return () => {
      window.removeEventListener('storage', refresh)
      window.removeEventListener('jobs-user-change', refresh)
    }
  }, [])

  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <Routes>
        <Route path="/" element={<Navigate to={user ? (user.role === 'admin' ? '/admin' : user.role === 'worker' ? '/worker' : '/client') : '/login'} replace />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/worker" element={<Protected user={user}><WorkerDashboard user={user} /></Protected>} />
        <Route path="/worker/applications" element={<Protected user={user}><Applications user={user} /></Protected>} />
        <Route path="/worker/messages" element={<Protected user={user}><Placeholder user={user} title="Messages" /></Protected>} />
        <Route path="/client" element={<Protected user={user}><ClientDashboard user={user} /></Protected>} />
        <Route path="/client/jobs" element={<Protected user={user}><MyJobs user={user} /></Protected>} />
        <Route path="/client/jobs/:id" element={<Protected user={user}><EditJob user={user} /></Protected>} />
        <Route path="/client/post" element={<Protected user={user}><JobForm user={user} /></Protected>} />
        <Route path="/client/messages" element={<Protected user={user}><Placeholder user={user} title="Messages" /></Protected>} />
        <Route path="/admin" element={<Protected user={user}><AdminDashboard user={user} /></Protected>} />
        <Route path="/admin/users" element={<Protected user={user}><AdminUsers user={user} /></Protected>} />
        <Route path="/admin/jobs" element={<Protected user={user}><AdminJobs user={user} /></Protected>} />
        <Route path="/admin/reports" element={<Protected user={user}><AdminReports user={user} /></Protected>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
