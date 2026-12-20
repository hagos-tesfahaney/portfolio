import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  Briefcase,
  FolderGit2,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Mail,
  Plus,
  Settings,
  Trash2,
  Upload,
  UserCircle2,
  Wrench,
} from 'lucide-react';
import { api, getToken, setToken } from '../api/client';
import styles from './AdminPage.module.css';

const TABS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'projects', label: 'Projects', icon: FolderGit2 },
  { id: 'skills', label: 'Skills', icon: Wrench },
  { id: 'experience', label: 'Experience', icon: Briefcase },
  { id: 'education', label: 'Education', icon: GraduationCap },
  { id: 'about', label: 'About & CV', icon: UserCircle2 },
  { id: 'messages', label: 'Messages', icon: Mail },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export default function AdminPage() {
  const [user, setUser] = useState(null);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  // Login state
  const [credentials, setCredentials] = useState({ email: 'admin@hagos.dev', password: '' });
  const [loginError, setLoginError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  // Dashboard state
  const [stats, setStats] = useState({ projects: 0, skills: 0, experiences: 0, unreadMessages: 0 });
  const [projects, setProjects] = useState([]);
  const [skills, setSkills] = useState([]);
  const [experiences, setExperiences] = useState([]);
  const [educations, setEducations] = useState([]);
  const [messages, setMessages] = useState([]);
  const [profile, setProfile] = useState(null);
  const [settings, setSettings] = useState({});

  // Quick-create forms
  const [projectForm, setProjectForm] = useState({
    title: '',
    short_description: '',
    full_description: '',
    category: 'Full-Stack',
    tech_stack: 'React, Node.js, MySQL',
    image_url: '',
    live_url: '',
    github_url: '',
    is_featured: true,
    status: 'completed',
  });
  const [skillForm, setSkillForm] = useState({
    name: '',
    category: 'Frontend',
    proficiency: 85,
    icon: 'Code2',
    is_featured_hero: false,
  });
  const [expForm, setExpForm] = useState({
    role: '',
    company: '',
    location: 'Remote',
    employment_type: 'Full-time',
    start_date: '2025-01-01',
    end_date: '',
    is_current: true,
    description: '',
  });
  const [eduForm, setEduForm] = useState({
    degree: '',
    institution: '',
    location: '',
    field_of_study: '',
    start_year: 2020,
    end_year: 2024,
    grade: '',
    description: '',
  });

  const flash = (type, text) => {
    setFeedback({ type, text });
    setTimeout(() => setFeedback({ type: '', text: '' }), 4500);
  };

  const loadAllData = useCallback(async () => {
    try {
      const [statsRes, projRes, skillRes, expRes, eduRes, aboutRes, msgRes, setRes] =
        await Promise.all([
          api.getStats(),
          api.getProjects(),
          api.getSkills(),
          api.getExperience(),
          api.getEducation(),
          api.getAbout(true),
          api.getMessages('all'),
          api.getSettings(),
        ]);

      setStats(statsRes.data || {});
      setProjects(projRes.data || []);
      setSkills(skillRes.data || []);
      setExperiences(expRes.data || []);
      setEducations(eduRes.data || []);
      setProfile(aboutRes.data?.profile || {});
      setMessages(msgRes.data || []);
      setSettings(setRes.data || {});
    } catch (err) {
      flash('error', err.message);
    }
  }, []);

  useEffect(() => {
    const token = getToken();
    if (!token) {
      setCheckingAuth(false);
      return;
    }

    api
      .me()
      .then((res) => {
        setUser(res.data);
        return loadAllData();
      })
      .catch(() => {
        setToken(null);
        setUser(null);
      })
      .finally(() => setCheckingAuth(false));
  }, [loadAllData]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoggingIn(true);
    setLoginError('');
    try {
      const res = await api.login(credentials);
      setToken(res.data.token);
      setUser(res.data.user);
      await loadAllData();
    } catch (err) {
      setLoginError(err.message || 'Sign in failed. Ensure the API and MySQL are running.');
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = () => {
    setToken(null);
    setUser(null);
  };

  const handleCreateProject = async (e) => {
    e.preventDefault();
    try {
      await api.createProject({
        ...projectForm,
        tech_stack: projectForm.tech_stack
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean),
      });
      setProjectForm({
        title: '',
        short_description: '',
        full_description: '',
        category: 'Full-Stack',
        tech_stack: 'React, Node.js, MySQL',
        image_url: '',
        live_url: '',
        github_url: '',
        is_featured: true,
        status: 'completed',
      });
      await loadAllData();
      flash('success', 'Project created.');
    } catch (err) {
      flash('error', err.errors?.[0]?.message || err.message);
    }
  };

  const handleProjectImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const res = await api.uploadProjectImage(file);
      setProjectForm((prev) => ({ ...prev, image_url: res.data.image_url }));
      flash('success', 'Cover image uploaded.');
    } catch (err) {
      flash('error', err.message);
    }
  };

  const handleCreateSkill = async (e) => {
    e.preventDefault();
    try {
      await api.createSkill({ ...skillForm, proficiency: Number(skillForm.proficiency) });
      setSkillForm({
        name: '',
        category: 'Frontend',
        proficiency: 85,
        icon: 'Code2',
        is_featured_hero: false,
      });
      await loadAllData();
      flash('success', 'Skill added.');
    } catch (err) {
      flash('error', err.errors?.[0]?.message || err.message);
    }
  };

  const handleCreateExperience = async (e) => {
    e.preventDefault();
    try {
      await api.createExperience({
        ...expForm,
        end_date: expForm.is_current ? null : expForm.end_date || null,
      });
      setExpForm({
        role: '',
        company: '',
        location: 'Remote',
        employment_type: 'Full-time',
        start_date: '2025-01-01',
        end_date: '',
        is_current: true,
        description: '',
      });
      await loadAllData();
      flash('success', 'Experience added.');
    } catch (err) {
      flash('error', err.errors?.[0]?.message || err.message);
    }
  };

  const handleCreateEducation = async (e) => {
    e.preventDefault();
    try {
      await api.createEducation({
        ...eduForm,
        start_year: Number(eduForm.start_year),
        end_year: eduForm.end_year ? Number(eduForm.end_year) : null,
      });
      setEduForm({
        degree: '',
        institution: '',
        location: '',
        field_of_study: '',
        start_year: 2020,
        end_year: 2024,
        grade: '',
        description: '',
      });
      await loadAllData();
      flash('success', 'Education entry added.');
    } catch (err) {
      flash('error', err.errors?.[0]?.message || err.message);
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    try {
      await api.updateAbout(profile);
      await loadAllData();
      flash('success', 'Profile saved.');
    } catch (err) {
      flash('error', err.message);
    }
  };

  const handleUploadCv = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const res = await api.uploadCv(file);
      setProfile(res.data);
      flash('success', 'CV uploaded successfully.');
    } catch (err) {
      flash('error', err.message);
    }
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    try {
      await api.updateSettings(settings);
      await loadAllData();
      flash('success', 'Site settings updated.');
    } catch (err) {
      flash('error', err.message);
    }
  };

  if (checkingAuth) {
    return (
      <div className={styles.loginPage}>
        <p style={{ color: 'var(--ink-secondary)' }}>Checking session...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className={styles.loginPage}>
        <div className={styles.loginCard}>
          <div style={{ marginBottom: 24 }}>
            <Link to="/" className="brand-logo" style={{ marginBottom: 10 }}>
              HAGOS<span className="brand-dot">.</span>
            </Link>
            <h1 style={{ fontSize: '1.5rem' }}>Portfolio Admin</h1>
            <p style={{ color: 'var(--ink-muted)', fontSize: '0.9rem', marginTop: 4 }}>
              Sign in to manage projects, skills, experience, CV, and messages.
            </p>
          </div>

          {loginError && (
            <div className="alert alert-error" style={{ marginBottom: 16 }}>
              {loginError}
            </div>
          )}

          <form onSubmit={handleLogin} style={{ display: 'grid', gap: 14 }}>
            <div className="field">
              <label htmlFor="admin-email">Email</label>
              <input
                id="admin-email"
                type="email"
                required
                value={credentials.email}
                onChange={(e) => setCredentials((p) => ({ ...p, email: e.target.value }))}
              />
            </div>

            <div className="field">
              <label htmlFor="admin-password">Password</label>
              <input
                id="admin-password"
                type="password"
                required
                placeholder="Enter admin password"
                value={credentials.password}
                onChange={(e) => setCredentials((p) => ({ ...p, password: e.target.value }))}
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              style={{ marginTop: 6, width: '100%' }}
              disabled={loggingIn}
            >
              {loggingIn ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <div style={{ marginTop: 20, textAlign: 'center' }}>
            <Link
              to="/"
              className="icon-link"
              style={{ justifyContent: 'center', fontSize: '0.86rem' }}
            >
              <ArrowLeft size={15} /> Back to portfolio
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.shell}>
      <aside className={styles.sidebar}>
        <Link to="/" className={`brand-logo ${styles.sidebarLogo}`}>
          HAGOS<span className="brand-dot">.</span>
        </Link>

        {TABS.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              type="button"
              className={`${styles.navBtn} ${activeTab === tab.id ? styles.navBtnActive : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              <Icon size={17} />
              <span>{tab.label}</span>
              {tab.id === 'messages' && stats.unreadMessages > 0 && (
                <span className="chip chip-blue" style={{ marginLeft: 'auto', padding: '2px 8px' }}>
                  {stats.unreadMessages}
                </span>
              )}
            </button>
          );
        })}

        <div style={{ marginTop: 'auto', display: 'grid', gap: 6, paddingTop: 16 }}>
          <Link to="/" className={styles.navBtn}>
            <ArrowLeft size={17} /> View Site
          </Link>
          <button type="button" className={styles.navBtn} onClick={handleLogout}>
            <LogOut size={17} /> Sign Out
          </button>
        </div>
      </aside>

      <main className={styles.main}>
        <div className={styles.header}>
          <div>
            <h1 style={{ fontSize: '1.7rem' }}>
              {TABS.find((t) => t.id === activeTab)?.label}
            </h1>
            <p style={{ color: 'var(--ink-muted)', fontSize: '0.9rem' }}>
              Signed in as {user.name} ({user.role})
            </p>
          </div>
        </div>

        {feedback.text && (
          <div
            className={`alert ${feedback.type === 'success' ? 'alert-success' : 'alert-error'
              }`}
            style={{ marginBottom: 18 }}
          >
            {feedback.text}
          </div>
        )}

        {activeTab === 'overview' && (
          <>
            <div className={styles.statsGrid}>
              <div className={styles.card} style={{ margin: 0 }}>
                <div className="metric-label">Projects</div>
                <div className="metric-value">{stats.projects}</div>
              </div>
              <div className={styles.card} style={{ margin: 0 }}>
                <div className="metric-label">Skills</div>
                <div className="metric-value">{stats.skills}</div>
              </div>
              <div className={styles.card} style={{ margin: 0 }}>
                <div className="metric-label">Experience</div>
                <div className="metric-value">{stats.experiences}</div>
              </div>
              <div className={styles.card} style={{ margin: 0 }}>
                <div className="metric-label">Unread Messages</div>
                <div className="metric-value">{stats.unreadMessages}</div>
              </div>
            </div>

            <div className={styles.card}>
              <h3 style={{ marginBottom: 8 }}>Layered Backend Architecture</h3>
              <p style={{ color: 'var(--ink-secondary)', fontSize: '0.92rem' }}>
                All mutations flow strictly through{' '}
                <code>Routes → Middleware → Validation → Controllers → Services → Repositories → MySQL</code>.
              </p>
            </div>
          </>
        )}

        {activeTab === 'projects' && (
          <>
            <form className={styles.card} onSubmit={handleCreateProject}>
              <h3 style={{ marginBottom: 14 }}>Add New Project</h3>
              <div className="form-row" style={{ marginBottom: 12 }}>
                <div className="field">
                  <label>Title</label>
                  <input
                    required
                    value={projectForm.title}
                    onChange={(e) => setProjectForm((p) => ({ ...p, title: e.target.value }))}
                  />
                </div>
                <div className="field">
                  <label>Category</label>
                  <select
                    value={projectForm.category}
                    onChange={(e) => setProjectForm((p) => ({ ...p, category: e.target.value }))}
                  >
                    <option>Full-Stack</option>
                    <option>AI &amp; ML</option>
                    <option>Backend</option>
                    <option>Frontend</option>
                  </select>
                </div>
              </div>

              <div className="field" style={{ marginBottom: 12 }}>
                <label>Short Description</label>
                <input
                  required
                  value={projectForm.short_description}
                  onChange={(e) =>
                    setProjectForm((p) => ({ ...p, short_description: e.target.value }))
                  }
                />
              </div>

              <div className="field" style={{ marginBottom: 12 }}>
                <label>Full Description</label>
                <textarea
                  required
                  value={projectForm.full_description}
                  onChange={(e) =>
                    setProjectForm((p) => ({ ...p, full_description: e.target.value }))
                  }
                />
              </div>

              <div className="form-row" style={{ marginBottom: 12 }}>
                <div className="field">
                  <label>Tech Stack (comma-separated)</label>
                  <input
                    required
                    value={projectForm.tech_stack}
                    onChange={(e) =>
                      setProjectForm((p) => ({ ...p, tech_stack: e.target.value }))
                    }
                  />
                </div>
                <div className="field">
                  <label>Cover Image Upload</label>
                  <input type="file" accept="image/*" onChange={handleProjectImageUpload} />
                </div>
              </div>

              <div className="form-row" style={{ marginBottom: 14 }}>
                <div className="field">
                  <label>Live URL</label>
                  <input
                    value={projectForm.live_url}
                    onChange={(e) => setProjectForm((p) => ({ ...p, live_url: e.target.value }))}
                  />
                </div>
                <div className="field">
                  <label>GitHub URL</label>
                  <input
                    value={projectForm.github_url}
                    onChange={(e) =>
                      setProjectForm((p) => ({ ...p, github_url: e.target.value }))
                    }
                  />
                </div>
              </div>

              <button type="submit" className="btn btn-primary btn-sm">
                <Plus size={15} /> Create Project
              </button>
            </form>

            <div className={styles.card}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Category</th>
                    <th>Status</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {projects.map((p) => (
                    <tr key={p.id}>
                      <td style={{ fontWeight: 600 }}>{p.title}</td>
                      <td>{p.category}</td>
                      <td>{p.status}</td>
                      <td style={{ textAlign: 'right' }}>
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={async () => {
                            try {
                              await api.deleteProject(p.id);
                              await loadAllData();
                              flash('success', 'Project deleted.');
                            } catch (err) {
                              flash('error', err.message);
                            }
                          }}
                        >
                          <Trash2 size={14} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {activeTab === 'skills' && (
          <>
            <form className={styles.card} onSubmit={handleCreateSkill}>
              <h3 style={{ marginBottom: 14 }}>Add Skill</h3>
              <div className="form-row" style={{ marginBottom: 12 }}>
                <div className="field">
                  <label>Skill Name</label>
                  <input
                    required
                    value={skillForm.name}
                    onChange={(e) => setSkillForm((s) => ({ ...s, name: e.target.value }))}
                  />
                </div>
                <div className="field">
                  <label>Category</label>
                  <select
                    value={skillForm.category}
                    onChange={(e) => setSkillForm((s) => ({ ...s, category: e.target.value }))}
                  >
                    <option>Frontend</option>
                    <option>Backend</option>
                    <option>AI &amp; Data</option>
                    <option>Database</option>
                    <option>Tools</option>
                  </select>
                </div>
              </div>
              <div className="form-row" style={{ marginBottom: 14 }}>
                <div className="field">
                  <label>Proficiency ({skillForm.proficiency}%)</label>
                  <input
                    type="number"
                    min="1"
                    max="100"
                    value={skillForm.proficiency}
                    onChange={(e) =>
                      setSkillForm((s) => ({ ...s, proficiency: e.target.value }))
                    }
                  />
                </div>
                <div className="field">
                  <label>Icon Name (Lucide)</label>
                  <input
                    value={skillForm.icon}
                    onChange={(e) => setSkillForm((s) => ({ ...s, icon: e.target.value }))}
                  />
                </div>
              </div>
              <button type="submit" className="btn btn-primary btn-sm">
                <Plus size={15} /> Add Skill
              </button>
            </form>

            <div className={styles.card}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Category</th>
                    <th>Proficiency</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {skills.map((s) => (
                    <tr key={s.id}>
                      <td style={{ fontWeight: 600 }}>{s.name}</td>
                      <td>{s.category}</td>
                      <td>{s.proficiency}%</td>
                      <td style={{ textAlign: 'right' }}>
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={async () => {
                            try {
                              await api.deleteSkill(s.id);
                              await loadAllData();
                              flash('success', 'Skill deleted.');
                            } catch (err) {
                              flash('error', err.message);
                            }
                          }}
                        >
                          <Trash2 size={14} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {activeTab === 'experience' && (
          <>
            <form className={styles.card} onSubmit={handleCreateExperience}>
              <h3 style={{ marginBottom: 14 }}>Add Experience</h3>
              <div className="form-row" style={{ marginBottom: 12 }}>
                <div className="field">
                  <label>Role</label>
                  <input
                    required
                    value={expForm.role}
                    onChange={(e) => setExpForm((p) => ({ ...p, role: e.target.value }))}
                  />
                </div>
                <div className="field">
                  <label>Company</label>
                  <input
                    required
                    value={expForm.company}
                    onChange={(e) => setExpForm((p) => ({ ...p, company: e.target.value }))}
                  />
                </div>
              </div>
              <div className="form-row" style={{ marginBottom: 12 }}>
                <div className="field">
                  <label>Start Date</label>
                  <input
                    type="date"
                    required
                    value={expForm.start_date}
                    onChange={(e) => setExpForm((p) => ({ ...p, start_date: e.target.value }))}
                  />
                </div>
                <div className="field">
                  <label>Location</label>
                  <input
                    value={expForm.location}
                    onChange={(e) => setExpForm((p) => ({ ...p, location: e.target.value }))}
                  />
                </div>
              </div>
              <div className="field" style={{ marginBottom: 14 }}>
                <label>Description</label>
                <textarea
                  required
                  value={expForm.description}
                  onChange={(e) => setExpForm((p) => ({ ...p, description: e.target.value }))}
                />
              </div>
              <button type="submit" className="btn btn-primary btn-sm">
                <Plus size={15} /> Add Experience
              </button>
            </form>

            <div className={styles.card}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Role</th>
                    <th>Company</th>
                    <th>Location</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {experiences.map((exp) => (
                    <tr key={exp.id}>
                      <td style={{ fontWeight: 600 }}>{exp.role}</td>
                      <td>{exp.company}</td>
                      <td>{exp.location}</td>
                      <td style={{ textAlign: 'right' }}>
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={async () => {
                            await api.deleteExperience(exp.id);
                            await loadAllData();
                            flash('success', 'Experience deleted.');
                          }}
                        >
                          <Trash2 size={14} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {activeTab === 'education' && (
          <>
            <form className={styles.card} onSubmit={handleCreateEducation}>
              <h3 style={{ marginBottom: 14 }}>Add Education</h3>
              <div className="form-row" style={{ marginBottom: 12 }}>
                <div className="field">
                  <label>Degree</label>
                  <input
                    required
                    value={eduForm.degree}
                    onChange={(e) => setEduForm((p) => ({ ...p, degree: e.target.value }))}
                  />
                </div>
                <div className="field">
                  <label>Institution</label>
                  <input
                    required
                    value={eduForm.institution}
                    onChange={(e) =>
                      setEduForm((p) => ({ ...p, institution: e.target.value }))
                    }
                  />
                </div>
              </div>
              <div className="form-row" style={{ marginBottom: 12 }}>
                <div className="field">
                  <label>Start Year</label>
                  <input
                    type="number"
                    required
                    value={eduForm.start_year}
                    onChange={(e) => setEduForm((p) => ({ ...p, start_year: e.target.value }))}
                  />
                </div>
                <div className="field">
                  <label>End Year</label>
                  <input
                    type="number"
                    value={eduForm.end_year}
                    onChange={(e) => setEduForm((p) => ({ ...p, end_year: e.target.value }))}
                  />
                </div>
              </div>
              <button type="submit" className="btn btn-primary btn-sm">
                <Plus size={15} /> Add Education
              </button>
            </form>

            <div className={styles.card}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Degree</th>
                    <th>Institution</th>
                    <th>Years</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {educations.map((edu) => (
                    <tr key={edu.id}>
                      <td style={{ fontWeight: 600 }}>{edu.degree}</td>
                      <td>{edu.institution}</td>
                      <td>
                        {edu.start_year}–{edu.end_year || 'Present'}
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={async () => {
                            await api.deleteEducation(edu.id);
                            await loadAllData();
                            flash('success', 'Education deleted.');
                          }}
                        >
                          <Trash2 size={14} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {activeTab === 'about' && profile && (
          <>
            <div className={styles.card}>
              <h3 style={{ marginBottom: 10 }}>Upload CV / Resume (PDF/DOCX)</h3>
              <label className="btn btn-outline btn-sm" style={{ cursor: 'pointer' }}>
                <Upload size={15} /> Upload New CV
                <input type="file" hidden accept=".pdf,.doc,.docx" onChange={handleUploadCv} />
              </label>
              {profile.cv_filename && (
                <p style={{ marginTop: 10, fontSize: '0.86rem', color: 'var(--ink-muted)' }}>
                  Current file: {profile.cv_filename}
                </p>
              )}
            </div>

            <form className={styles.card} onSubmit={handleSaveProfile}>
              <h3 style={{ marginBottom: 14 }}>Hero &amp; About Profile</h3>
              <div className="form-row" style={{ marginBottom: 12 }}>
                <div className="field">
                  <label>Full Name</label>
                  <input
                    value={profile.full_name || ''}
                    onChange={(e) => setProfile((p) => ({ ...p, full_name: e.target.value }))}
                  />
                </div>
                <div className="field">
                  <label>Hero Badge Text</label>
                  <input
                    value={profile.hero_badge_text || ''}
                    onChange={(e) =>
                      setProfile((p) => ({ ...p, hero_badge_text: e.target.value }))
                    }
                  />
                </div>
              </div>
              <div className="field" style={{ marginBottom: 12 }}>
                <label>Short Hero Bio</label>
                <textarea
                  value={profile.short_bio || ''}
                  onChange={(e) => setProfile((p) => ({ ...p, short_bio: e.target.value }))}
                />
              </div>
              <div className="field" style={{ marginBottom: 14 }}>
                <label>Extended About Bio</label>
                <textarea
                  value={profile.extended_bio || ''}
                  onChange={(e) => setProfile((p) => ({ ...p, extended_bio: e.target.value }))}
                />
              </div>
              <button type="submit" className="btn btn-primary btn-sm">
                Save Profile
              </button>
            </form>
          </>
        )}

        {activeTab === 'messages' && (
          <div className={styles.card}>
            {messages.length === 0 ? (
              <p style={{ color: 'var(--ink-muted)' }}>No contact messages yet.</p>
            ) : (
              <div style={{ display: 'grid', gap: 14 }}>
                {messages.map((m) => (
                  <div
                    key={m.id}
                    style={{
                      border: '1px solid var(--border-subtle)',
                      borderRadius: 14,
                      padding: 18,
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        gap: 12,
                        flexWrap: 'wrap',
                        marginBottom: 8,
                      }}
                    >
                      <div>
                        <strong>{m.subject}</strong> —{' '}
                        <span style={{ color: 'var(--ink-muted)' }}>
                          {m.name} ({m.email})
                        </span>
                      </div>
                      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                        <select
                          value={m.status}
                          onChange={async (e) => {
                            await api.updateMessageStatus(m.id, e.target.value);
                            await loadAllData();
                          }}
                          style={{
                            padding: '5px 10px',
                            borderRadius: 8,
                            border: '1px solid var(--border-strong)',
                          }}
                        >
                          <option value="unread">unread</option>
                          <option value="read">read</option>
                          <option value="replied">replied</option>
                          <option value="archived">archived</option>
                        </select>
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={async () => {
                            await api.deleteMessage(m.id);
                            await loadAllData();
                            flash('success', 'Message deleted.');
                          }}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                    <p style={{ color: 'var(--ink-secondary)', fontSize: '0.92rem' }}>
                      {m.message}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'settings' && (
          <form className={styles.card} onSubmit={handleSaveSettings}>
            <h3 style={{ marginBottom: 14 }}>Site Settings</h3>
            <div className="form-row" style={{ marginBottom: 12 }}>
              <div className="field">
                <label>Brand Name</label>
                <input
                  value={settings.brand_name || ''}
                  onChange={(e) => setSettings((s) => ({ ...s, brand_name: e.target.value }))}
                />
              </div>
              <div className="field">
                <label>Availability Pill Text</label>
                <input
                  value={settings.availability_text || ''}
                  onChange={(e) =>
                    setSettings((s) => ({ ...s, availability_text: e.target.value }))
                  }
                />
              </div>
            </div>
            <div className="form-row" style={{ marginBottom: 12 }}>
              <div className="field">
                <label>Contact Email</label>
                <input
                  value={settings.contact_email || ''}
                  onChange={(e) =>
                    setSettings((s) => ({ ...s, contact_email: e.target.value }))
                  }
                />
              </div>
              <div className="field">
                <label>Location</label>
                <input
                  value={settings.location || ''}
                  onChange={(e) => setSettings((s) => ({ ...s, location: e.target.value }))}
                />
              </div>
            </div>
            <div className="form-row" style={{ marginBottom: 14 }}>
              <div className="field">
                <label>GitHub URL</label>
                <input
                  value={settings.github_url || ''}
                  onChange={(e) => setSettings((s) => ({ ...s, github_url: e.target.value }))}
                />
              </div>
              <div className="field">
                <label>LinkedIn URL</label>
                <input
                  value={settings.linkedin_url || ''}
                  onChange={(e) => setSettings((s) => ({ ...s, linkedin_url: e.target.value }))}
                />
              </div>
            </div>
            <button type="submit" className="btn btn-primary btn-sm">
              Save Settings
            </button>
          </form>
        )}
      </main>
    </div>
  );
}
