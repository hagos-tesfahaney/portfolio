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
  Pencil,
  Plus,
  Settings,
  Trash2,
  Upload,
  UserCircle2,
  Wrench,
} from 'lucide-react';
import { api, getToken, notifyPortfolioUpdated, setToken } from '../api/client';
import { formatEducationPeriod } from '../utils/date';
import {
  mapServerValidationErrors,
  validateEducationForm,
  validateExperienceForm,
  validateFileUpload,
  validateLoginForm,
  validateProfileForm,
  validateProjectForm,
  validateSettingsForm,
  validateSkillForm,
} from '../utils/validation';
import styles from './AdminPage.module.css';

function FieldError({ error }) {
  if (!error) return null;
  return <span className="field-error">{error}</span>;
}

const EMPTY_PROJECT_FORM = {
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
};

const EMPTY_SKILL_FORM = {
  name: '',
  category: 'Frontend',
  description: '',
  proficiency: 85,
  icon: 'Code2',
  is_featured_hero: false,
};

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
  const [credentials, setCredentials] = useState({
    email: 'hagoskebedom2002@gmail.com',
    password: '',
  });
  const [loginError, setLoginError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);
  const [uploadingCv, setUploadingCv] = useState(false);
  const [formErrors, setFormErrors] = useState({});
  const [pendingConfirm, setPendingConfirm] = useState(null);
  const [confirming, setConfirming] = useState(false);

  // Dashboard state
  const [stats, setStats] = useState({ projects: 0, skills: 0, experiences: 0, unreadMessages: 0 });
  const [projects, setProjects] = useState([]);
  const [skills, setSkills] = useState([]);
  const [experiences, setExperiences] = useState([]);
  const [educations, setEducations] = useState([]);
  const [messages, setMessages] = useState([]);
  const [profile, setProfile] = useState(null);
  const [settings, setSettings] = useState({});

  // Quick-create / edit forms
  const [editingProjectId, setEditingProjectId] = useState(null);
  const [editingSkillId, setEditingSkillId] = useState(null);
  const [projectForm, setProjectForm] = useState(EMPTY_PROJECT_FORM);
  const [skillForm, setSkillForm] = useState(EMPTY_SKILL_FORM);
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
    start_date: '2024-01-01',
    end_date: '',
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

  const clearFieldError = (field) => {
    if (formErrors[field]) {
      setFormErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const handleServerFormError = (err, fallbackMsg) => {
    const serverErrors = mapServerValidationErrors(err);
    if (Object.keys(serverErrors).length > 0) {
      setFormErrors(serverErrors);
      return;
    }
    flash('error', err.message || fallbackMsg);
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    const { isValid, errors, data } = validateLoginForm(credentials);
    if (!isValid) {
      setFormErrors(errors);
      setLoginError('');
      return;
    }

    setLoggingIn(true);
    setFormErrors({});
    setLoginError('');
    try {
      const res = await api.login(data);
      setToken(res.data.token);
      setUser(res.data.user);
      await loadAllData();
    } catch (err) {
      const serverErrors = mapServerValidationErrors(err);
      if (Object.keys(serverErrors).length > 0) setFormErrors(serverErrors);
      setLoginError(err.errors?.[0]?.message || err.message || 'Sign in failed. Ensure the API and MySQL are running.');
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = () => {
    setToken(null);
    setUser(null);
    setFormErrors({});
    setPendingConfirm(null);
  };

  const handleConfirmAction = async () => {
    if (!pendingConfirm || confirming) return;
    if (pendingConfirm.type === 'logout') {
      handleLogout();
      return;
    }

    setConfirming(true);
    const { type, id } = pendingConfirm;
    try {
      if (type === 'project') {
        await api.deleteProject(id);
        if (editingProjectId === id) handleCancelEditProject();
        flash('success', 'Project deleted.');
      } else if (type === 'skill') {
        await api.deleteSkill(id);
        if (editingSkillId === id) handleCancelEditSkill();
        flash('success', 'Skill deleted.');
      } else if (type === 'experience') {
        await api.deleteExperience(id);
        flash('success', 'Experience deleted.');
      } else if (type === 'education') {
        await api.deleteEducation(id);
        flash('success', 'Education deleted.');
      } else if (type === 'message') {
        await api.deleteMessage(id);
        flash('success', 'Message deleted.');
      }

      setPendingConfirm(null);
      await loadAllData();
      if (type !== 'message') {
        notifyPortfolioUpdated();
      }
    } catch (err) {
      flash('error', err.message || 'Could not delete item.');
    } finally {
      setConfirming(false);
    }
  };

  const handleSaveProject = async (e) => {
    e.preventDefault();
    const { isValid, errors, data } = validateProjectForm(projectForm);
    if (!isValid) {
      setFormErrors(errors);
      return;
    }

    setFormErrors({});
    try {
      const isEditing = Boolean(editingProjectId);
      if (isEditing) {
        await api.updateProject(editingProjectId, data);
      } else {
        await api.createProject(data);
      }
      setEditingProjectId(null);
      setProjectForm(EMPTY_PROJECT_FORM);
      await loadAllData();
      notifyPortfolioUpdated();
      flash('success', isEditing ? 'Project updated.' : 'Project created.');
    } catch (err) {
      handleServerFormError(err, 'Could not save project.');
    }
  };

  const handleEditProject = (project) => {
    setEditingProjectId(project.id);
    setFormErrors({});
    setProjectForm({
      title: project.title || '',
      short_description: project.short_description || '',
      full_description: project.full_description || '',
      category: project.category || 'Full-Stack',
      tech_stack: Array.isArray(project.tech_stack)
        ? project.tech_stack.join(', ')
        : project.tech_stack || '',
      image_url: project.image_url || '',
      live_url: project.live_url || '',
      github_url: project.github_url || '',
      is_featured: Boolean(project.is_featured),
      status: project.status || 'completed',
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancelEditProject = () => {
    setEditingProjectId(null);
    setFormErrors({});
    setProjectForm(EMPTY_PROJECT_FORM);
  };

  const handleProjectImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fileErr = validateFileUpload(file, {
      allowedExts: ['.jpg', '.jpeg', '.png', '.webp', '.gif'],
      maxSizeMb: 5,
      label: 'cover image',
    });
    if (fileErr) {
      flash('error', fileErr);
      e.target.value = '';
      return;
    }
    try {
      const res = await api.uploadProjectImage(file);
      setProjectForm((prev) => ({ ...prev, image_url: res.data.image_url }));
      flash('success', 'Cover image uploaded.');
    } catch (err) {
      flash('error', err.message);
    } finally {
      e.target.value = '';
    }
  };

  const handleSaveSkill = async (e) => {
    e.preventDefault();
    const { isValid, errors, data } = validateSkillForm(skillForm);
    if (!isValid) {
      setFormErrors(errors);
      return;
    }

    setFormErrors({});
    try {
      const isEditing = Boolean(editingSkillId);
      if (isEditing) {
        await api.updateSkill(editingSkillId, data);
      } else {
        await api.createSkill(data);
      }
      setEditingSkillId(null);
      setSkillForm(EMPTY_SKILL_FORM);
      await loadAllData();
      notifyPortfolioUpdated();
      flash('success', isEditing ? 'Skill updated.' : 'Skill added.');
    } catch (err) {
      handleServerFormError(err, 'Could not save skill.');
    }
  };

  const handleEditSkill = (skill) => {
    setEditingSkillId(skill.id);
    setFormErrors({});
    setSkillForm({
      name: skill.name || '',
      category: skill.category || 'Frontend',
      description: skill.description || '',
      proficiency: skill.proficiency ?? 85,
      icon: skill.icon || 'Code2',
      is_featured_hero: Boolean(skill.is_featured_hero),
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancelEditSkill = () => {
    setEditingSkillId(null);
    setFormErrors({});
    setSkillForm(EMPTY_SKILL_FORM);
  };

  const handleCreateExperience = async (e) => {
    e.preventDefault();
    const { isValid, errors, data } = validateExperienceForm(expForm);
    if (!isValid) {
      setFormErrors(errors);
      return;
    }

    setFormErrors({});
    try {
      await api.createExperience(data);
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
      notifyPortfolioUpdated();
      flash('success', 'Experience added.');
    } catch (err) {
      handleServerFormError(err, 'Could not add experience.');
    }
  };

  const handleCreateEducation = async (e) => {
    e.preventDefault();
    const { isValid, errors, data } = validateEducationForm(eduForm);
    if (!isValid) {
      setFormErrors(errors);
      return;
    }

    setFormErrors({});
    try {
      await api.createEducation(data);
      setEduForm({
        degree: '',
        institution: '',
        location: '',
        field_of_study: '',
        start_date: '2024-01-01',
        end_date: '',
        grade: '',
        description: '',
      });
      await loadAllData();
      notifyPortfolioUpdated();
      flash('success', 'Education entry added.');
    } catch (err) {
      handleServerFormError(err, 'Could not add education.');
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    const { isValid, errors, data } = validateProfileForm(profile);
    if (!isValid) {
      setFormErrors(errors);
      return;
    }

    setFormErrors({});
    try {
      await api.updateAbout(data);
      await loadAllData();
      notifyPortfolioUpdated();
      flash('success', 'Profile saved.');
    } catch (err) {
      handleServerFormError(err, 'Could not save profile.');
    }
  };

  const handleUploadCv = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fileErr = validateFileUpload(file, {
      allowedExts: ['.pdf', '.doc', '.docx'],
      maxSizeMb: 5,
      label: 'CV file',
    });
    if (fileErr) {
      flash('error', fileErr);
      e.target.value = '';
      return;
    }

    setUploadingCv(true);
    try {
      const res = await api.uploadCv(file);
      setProfile(res.data);
      notifyPortfolioUpdated();
      flash('success', `CV uploaded: ${res.data?.cv_filename || file.name}`);
    } catch (err) {
      flash('error', err.errors?.[0]?.message || err.message);
    } finally {
      setUploadingCv(false);
      e.target.value = '';
    }
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    const { isValid, errors, data } = validateSettingsForm(settings);
    if (!isValid) {
      setFormErrors(errors);
      return;
    }

    setFormErrors({});
    try {
      await api.updateSettings(data);
      await loadAllData();
      notifyPortfolioUpdated();
      flash('success', 'Site settings updated.');
    } catch (err) {
      handleServerFormError(err, 'Could not update settings.');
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
          <div style={{ marginBottom: 24, textAlign: 'center' }}>
            <h1 style={{ fontSize: '1.5rem' }}>Portfolio Admin</h1>
          </div>

          {loginError && (
            <div className="alert alert-error" style={{ marginBottom: 16 }}>
              {loginError}
            </div>
          )}

          <form onSubmit={handleLogin} noValidate style={{ display: 'grid', gap: 14 }}>
            <div className="field">
              <label htmlFor="admin-email">Email</label>
              <input
                id="admin-email"
                type="email"
                className={formErrors.email ? 'field-invalid' : ''}
                value={credentials.email}
                onChange={(e) => {
                  setCredentials((p) => ({ ...p, email: e.target.value }));
                  clearFieldError('email');
                }}
              />
              <FieldError error={formErrors.email} />
            </div>

            <div className="field">
              <label htmlFor="admin-password">Password</label>
              <input
                id="admin-password"
                type="password"
                placeholder="Enter admin password"
                className={formErrors.password ? 'field-invalid' : ''}
                value={credentials.password}
                onChange={(e) => {
                  setCredentials((p) => ({ ...p, password: e.target.value }));
                  clearFieldError('password');
                }}
              />
              <FieldError error={formErrors.password} />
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
        <Link to="/" className={`brand-logo ${styles.sidebarLogo}`} aria-label="HAGOS.">
          <img src="/images/hagos-logo.png" alt="HAGOS." className="brand-logo-img" />
        </Link>

        {TABS.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              type="button"
              className={`${styles.navBtn} ${activeTab === tab.id ? styles.navBtnActive : ''}`}
              onClick={() => {
                setActiveTab(tab.id);
                setFormErrors({});
              }}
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
          <button
            type="button"
            className={styles.navBtn}
            onClick={() => setPendingConfirm({ type: 'logout' })}
          >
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
            <form className={styles.card} onSubmit={handleSaveProject} noValidate>
              <h3 style={{ marginBottom: 14 }}>
                {editingProjectId ? 'Edit Project' : 'Add New Project'}
              </h3>
              <div className="form-row" style={{ marginBottom: 12 }}>
                <div className="field">
                  <label>Title</label>
                  <input
                    className={formErrors.title ? 'field-invalid' : ''}
                    value={projectForm.title}
                    onChange={(e) => {
                      setProjectForm((p) => ({ ...p, title: e.target.value }));
                      clearFieldError('title');
                    }}
                  />
                  <FieldError error={formErrors.title} />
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
                  className={formErrors.short_description ? 'field-invalid' : ''}
                  value={projectForm.short_description}
                  onChange={(e) => {
                    setProjectForm((p) => ({ ...p, short_description: e.target.value }));
                    clearFieldError('short_description');
                  }}
                />
                <FieldError error={formErrors.short_description} />
              </div>

              <div className="field" style={{ marginBottom: 12 }}>
                <label>Full Description</label>
                <textarea
                  className={formErrors.full_description ? 'field-invalid' : ''}
                  value={projectForm.full_description}
                  onChange={(e) => {
                    setProjectForm((p) => ({ ...p, full_description: e.target.value }));
                    clearFieldError('full_description');
                  }}
                />
                <FieldError error={formErrors.full_description} />
              </div>

              <div className="form-row" style={{ marginBottom: 12 }}>
                <div className="field">
                  <label>Tech Stack (comma-separated)</label>
                  <input
                    className={formErrors.tech_stack ? 'field-invalid' : ''}
                    value={projectForm.tech_stack}
                    onChange={(e) => {
                      setProjectForm((p) => ({ ...p, tech_stack: e.target.value }));
                      clearFieldError('tech_stack');
                    }}
                  />
                  <FieldError error={formErrors.tech_stack} />
                </div>
                <div className="field">
                  <label>Status</label>
                  <select
                    value={projectForm.status}
                    onChange={(e) => setProjectForm((p) => ({ ...p, status: e.target.value }))}
                  >
                    <option value="completed">completed</option>
                    <option value="in_progress">in_progress</option>
                    <option value="archived">archived</option>
                  </select>
                </div>
              </div>

              <div className="field" style={{ marginBottom: 12 }}>
                <label>Cover Image Upload</label>
                <input type="file" accept="image/*" onChange={handleProjectImageUpload} />
                {projectForm.image_url && (
                  <span style={{ fontSize: '0.82rem', color: 'var(--ink-muted)' }}>
                    Current image: {projectForm.image_url}
                  </span>
                )}
              </div>

              <div className="form-row" style={{ marginBottom: 14 }}>
                <div className="field">
                  <label>Live URL</label>
                  <input
                    className={formErrors.live_url ? 'field-invalid' : ''}
                    value={projectForm.live_url}
                    onChange={(e) => {
                      setProjectForm((p) => ({ ...p, live_url: e.target.value }));
                      clearFieldError('live_url');
                    }}
                  />
                  <FieldError error={formErrors.live_url} />
                </div>
                <div className="field">
                  <label>GitHub URL</label>
                  <input
                    className={formErrors.github_url ? 'field-invalid' : ''}
                    value={projectForm.github_url}
                    onChange={(e) => {
                      setProjectForm((p) => ({ ...p, github_url: e.target.value }));
                      clearFieldError('github_url');
                    }}
                  />
                  <FieldError error={formErrors.github_url} />
                </div>
              </div>

              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <button type="submit" className="btn btn-primary btn-sm">
                  {editingProjectId ? <Pencil size={15} /> : <Plus size={15} />}
                  {editingProjectId ? 'Save Changes' : 'Create Project'}
                </button>
                {editingProjectId && (
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={handleCancelEditProject}
                  >
                    Cancel
                  </button>
                )}
              </div>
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
                        <div style={{ display: 'inline-flex', gap: 8 }}>
                          <button
                            type="button"
                            className="btn btn-outline btn-sm"
                            aria-label={`Edit ${p.title}`}
                            title="Edit project"
                            onClick={() => handleEditProject(p)}
                          >
                            <Pencil size={14} />
                          </button>
                          <button
                            type="button"
                            className="btn btn-danger btn-sm"
                            aria-label={`Delete ${p.title}`}
                            title="Delete project"
                            onClick={() =>
                              setPendingConfirm({ type: 'project', id: p.id, label: p.title })
                            }
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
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
            <form className={styles.card} onSubmit={handleSaveSkill} noValidate>
              <h3 style={{ marginBottom: 14 }}>
                {editingSkillId ? 'Edit Skill' : 'Add Skill'}
              </h3>
              <div className="form-row" style={{ marginBottom: 12 }}>
                <div className="field">
                  <label>Skill Name</label>
                  <input
                    className={formErrors.name ? 'field-invalid' : ''}
                    value={skillForm.name}
                    onChange={(e) => {
                      setSkillForm((s) => ({ ...s, name: e.target.value }));
                      clearFieldError('name');
                    }}
                  />
                  <FieldError error={formErrors.name} />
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
              <div className="field" style={{ marginBottom: 12 }}>
                <label>Description</label>
                <input
                  placeholder="Functional components, hooks, state & props..."
                  className={formErrors.description ? 'field-invalid' : ''}
                  value={skillForm.description}
                  onChange={(e) => {
                    setSkillForm((s) => ({ ...s, description: e.target.value }));
                    clearFieldError('description');
                  }}
                />
                <FieldError error={formErrors.description} />
              </div>
              <div className="form-row" style={{ marginBottom: 14 }}>
                <div className="field">
                  <label>Proficiency ({skillForm.proficiency}%)</label>
                  <input
                    type="number"
                    min="1"
                    max="100"
                    className={formErrors.proficiency ? 'field-invalid' : ''}
                    value={skillForm.proficiency}
                    onChange={(e) => {
                      setSkillForm((s) => ({ ...s, proficiency: e.target.value }));
                      clearFieldError('proficiency');
                    }}
                  />
                  <FieldError error={formErrors.proficiency} />
                </div>
                <div className="field">
                  <label>Icon Name (Lucide)</label>
                  <input
                    className={formErrors.icon ? 'field-invalid' : ''}
                    value={skillForm.icon}
                    onChange={(e) => {
                      setSkillForm((s) => ({ ...s, icon: e.target.value }));
                      clearFieldError('icon');
                    }}
                  />
                  <FieldError error={formErrors.icon} />
                </div>
              </div>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <button type="submit" className="btn btn-primary btn-sm">
                  {editingSkillId ? <Pencil size={15} /> : <Plus size={15} />}
                  {editingSkillId ? 'Save Changes' : 'Add Skill'}
                </button>
                {editingSkillId && (
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={handleCancelEditSkill}
                  >
                    Cancel
                  </button>
                )}
              </div>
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
                        <div style={{ display: 'inline-flex', gap: 8 }}>
                          <button
                            type="button"
                            className="btn btn-outline btn-sm"
                            aria-label={`Edit ${s.name}`}
                            title="Edit skill"
                            onClick={() => handleEditSkill(s)}
                          >
                            <Pencil size={14} />
                          </button>
                          <button
                            type="button"
                            className="btn btn-danger btn-sm"
                            aria-label={`Delete ${s.name}`}
                            title="Delete skill"
                            onClick={() =>
                              setPendingConfirm({ type: 'skill', id: s.id, label: s.name })
                            }
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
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
            <form className={styles.card} onSubmit={handleCreateExperience} noValidate>
              <h3 style={{ marginBottom: 14 }}>Add Experience</h3>
              <div className="form-row" style={{ marginBottom: 12 }}>
                <div className="field">
                  <label>Role</label>
                  <input
                    className={formErrors.role ? 'field-invalid' : ''}
                    value={expForm.role}
                    onChange={(e) => {
                      setExpForm((p) => ({ ...p, role: e.target.value }));
                      clearFieldError('role');
                    }}
                  />
                  <FieldError error={formErrors.role} />
                </div>
                <div className="field">
                  <label>Company</label>
                  <input
                    className={formErrors.company ? 'field-invalid' : ''}
                    value={expForm.company}
                    onChange={(e) => {
                      setExpForm((p) => ({ ...p, company: e.target.value }));
                      clearFieldError('company');
                    }}
                  />
                  <FieldError error={formErrors.company} />
                </div>
              </div>
              <div className="form-row" style={{ marginBottom: 12 }}>
                <div className="field">
                  <label>Start Date</label>
                  <input
                    type="date"
                    className={formErrors.start_date ? 'field-invalid' : ''}
                    value={expForm.start_date}
                    onChange={(e) => {
                      setExpForm((p) => ({ ...p, start_date: e.target.value }));
                      clearFieldError('start_date');
                    }}
                  />
                  <FieldError error={formErrors.start_date} />
                </div>
                <div className="field">
                  <label>Location</label>
                  <input
                    className={formErrors.location ? 'field-invalid' : ''}
                    value={expForm.location}
                    onChange={(e) => {
                      setExpForm((p) => ({ ...p, location: e.target.value }));
                      clearFieldError('location');
                    }}
                  />
                  <FieldError error={formErrors.location} />
                </div>
              </div>
              <div className="field" style={{ marginBottom: 14 }}>
                <label>Description</label>
                <textarea
                  className={formErrors.description ? 'field-invalid' : ''}
                  value={expForm.description}
                  onChange={(e) => {
                    setExpForm((p) => ({ ...p, description: e.target.value }));
                    clearFieldError('description');
                  }}
                />
                <FieldError error={formErrors.description} />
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
                          aria-label={`Delete ${exp.role}`}
                          title="Delete experience"
                          onClick={() =>
                            setPendingConfirm({
                              type: 'experience',
                              id: exp.id,
                              label: `${exp.role} at ${exp.company}`,
                            })
                          }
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
            <form className={styles.card} onSubmit={handleCreateEducation} noValidate>
              <h3 style={{ marginBottom: 14 }}>Add Education / Bootcamp / Certification</h3>
              <div className="form-row" style={{ marginBottom: 12 }}>
                <div className="field">
                  <label>Program / Degree / Bootcamp Title</label>
                  <input
                    placeholder="e.g. Full-Stack Web Bootcamp or B.Sc. in Computer Science"
                    className={formErrors.degree ? 'field-invalid' : ''}
                    value={eduForm.degree}
                    onChange={(e) => {
                      setEduForm((p) => ({ ...p, degree: e.target.value }));
                      clearFieldError('degree');
                    }}
                  />
                  <FieldError error={formErrors.degree} />
                </div>
                <div className="field">
                  <label>Type / Field of Study</label>
                  <input
                    list="education-types"
                    placeholder="e.g. Bootcamp, Degree, Certificate, AI & ML"
                    className={formErrors.field_of_study ? 'field-invalid' : ''}
                    value={eduForm.field_of_study}
                    onChange={(e) => {
                      setEduForm((p) => ({ ...p, field_of_study: e.target.value }));
                      clearFieldError('field_of_study');
                    }}
                  />
                  <datalist id="education-types">
                    <option value="Bootcamp" />
                    <option value="Degree" />
                    <option value="Certification" />
                    <option value="Course" />
                    <option value="Software Engineering" />
                  </datalist>
                  <FieldError error={formErrors.field_of_study} />
                </div>
              </div>
              <div className="form-row" style={{ marginBottom: 12 }}>
                <div className="field">
                  <label>Institution / Platform</label>
                  <input
                    placeholder="e.g. Evangadi Tech or Addis Ababa University"
                    className={formErrors.institution ? 'field-invalid' : ''}
                    value={eduForm.institution}
                    onChange={(e) => {
                      setEduForm((p) => ({ ...p, institution: e.target.value }));
                      clearFieldError('institution');
                    }}
                  />
                  <FieldError error={formErrors.institution} />
                </div>
                <div className="field">
                  <label>Location</label>
                  <input
                    placeholder="e.g. Online / Remote or Addis Ababa, Ethiopia"
                    className={formErrors.location ? 'field-invalid' : ''}
                    value={eduForm.location}
                    onChange={(e) => {
                      setEduForm((p) => ({ ...p, location: e.target.value }));
                      clearFieldError('location');
                    }}
                  />
                  <FieldError error={formErrors.location} />
                </div>
              </div>
              <div className="form-row" style={{ marginBottom: 12 }}>
                <div className="field">
                  <label>Start Date</label>
                  <input
                    type="date"
                    className={formErrors.start_date ? 'field-invalid' : ''}
                    value={eduForm.start_date}
                    onChange={(e) => {
                      setEduForm((p) => ({ ...p, start_date: e.target.value }));
                      clearFieldError('start_date');
                    }}
                  />
                  <FieldError error={formErrors.start_date} />
                </div>
                <div className="field">
                  <label>End Date (leave blank if ongoing)</label>
                  <input
                    type="date"
                    className={formErrors.end_date ? 'field-invalid' : ''}
                    value={eduForm.end_date}
                    onChange={(e) => {
                      setEduForm((p) => ({ ...p, end_date: e.target.value }));
                      clearFieldError('end_date');
                    }}
                  />
                  <FieldError error={formErrors.end_date} />
                </div>
              </div>
              <div className="field" style={{ marginBottom: 12 }}>
                <label>Grade / Credential (optional)</label>
                <input
                  placeholder="e.g. Certificate of Completion or First Class Honors"
                  className={formErrors.grade ? 'field-invalid' : ''}
                  value={eduForm.grade}
                  onChange={(e) => {
                    setEduForm((p) => ({ ...p, grade: e.target.value }));
                    clearFieldError('grade');
                  }}
                />
                <FieldError error={formErrors.grade} />
              </div>
              <div className="field" style={{ marginBottom: 14 }}>
                <label>What I Learned (Description &amp; Takeaways)</label>
                <textarea
                  rows={4}
                  placeholder="Describe what you learned (start lines with '-' for bullet points inside the Details popup)"
                  className={formErrors.description ? 'field-invalid' : ''}
                  value={eduForm.description}
                  onChange={(e) => {
                    setEduForm((p) => ({ ...p, description: e.target.value }));
                    clearFieldError('description');
                  }}
                />
                <FieldError error={formErrors.description} />
              </div>
              <button type="submit" className="btn btn-primary btn-sm">
                <Plus size={15} /> Add Education
              </button>
            </form>

            <div className={styles.card}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Program / Title</th>
                    <th>Type / Field</th>
                    <th>Institution</th>
                    <th>Dates</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {educations.map((edu) => (
                    <tr key={edu.id}>
                      <td style={{ fontWeight: 600 }}>{edu.degree}</td>
                      <td>{edu.field_of_study || '—'}</td>
                      <td>{edu.institution}</td>
                      <td>{formatEducationPeriod(edu)}</td>
                      <td style={{ textAlign: 'right' }}>
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          aria-label={`Delete ${edu.degree}`}
                          title="Delete education"
                          onClick={() =>
                            setPendingConfirm({
                              type: 'education',
                              id: edu.id,
                              label: edu.degree,
                            })
                          }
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
                <Upload size={15} /> {uploadingCv ? 'Uploading CV...' : 'Upload New CV'}
                <input
                  type="file"
                  hidden
                  accept=".pdf,.doc,.docx"
                  disabled={uploadingCv}
                  onChange={handleUploadCv}
                />
              </label>
              {profile.cv_filename && (
                <p style={{ marginTop: 10, fontSize: '0.86rem', color: 'var(--ink-muted)' }}>
                  Current file: {profile.cv_filename}
                </p>
              )}
            </div>

            <form className={styles.card} onSubmit={handleSaveProfile} noValidate>
              <h3 style={{ marginBottom: 14 }}>Hero &amp; About Profile</h3>
              <div className="form-row" style={{ marginBottom: 12 }}>
                <div className="field">
                  <label>Full Name</label>
                  <input
                    className={formErrors.full_name ? 'field-invalid' : ''}
                    value={profile.full_name || ''}
                    onChange={(e) => {
                      setProfile((p) => ({ ...p, full_name: e.target.value }));
                      clearFieldError('full_name');
                    }}
                  />
                  <FieldError error={formErrors.full_name} />
                </div>
                <div className="field">
                  <label>Hero Badge Text</label>
                  <input
                    className={formErrors.hero_badge_text ? 'field-invalid' : ''}
                    value={profile.hero_badge_text || ''}
                    onChange={(e) => {
                      setProfile((p) => ({ ...p, hero_badge_text: e.target.value }));
                      clearFieldError('hero_badge_text');
                    }}
                  />
                  <FieldError error={formErrors.hero_badge_text} />
                </div>
              </div>
              <div className="field" style={{ marginBottom: 12 }}>
                <label>Short Hero Bio</label>
                <textarea
                  className={formErrors.short_bio ? 'field-invalid' : ''}
                  value={profile.short_bio || ''}
                  onChange={(e) => {
                    setProfile((p) => ({ ...p, short_bio: e.target.value }));
                    clearFieldError('short_bio');
                  }}
                />
                <FieldError error={formErrors.short_bio} />
              </div>
              <div className="field" style={{ marginBottom: 14 }}>
                <label>Extended About Bio</label>
                <textarea
                  className={formErrors.extended_bio ? 'field-invalid' : ''}
                  value={profile.extended_bio || ''}
                  onChange={(e) => {
                    setProfile((p) => ({ ...p, extended_bio: e.target.value }));
                    clearFieldError('extended_bio');
                  }}
                />
                <FieldError error={formErrors.extended_bio} />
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
                          aria-label={`Delete message ${m.subject}`}
                          title="Delete message"
                          onClick={() =>
                            setPendingConfirm({
                              type: 'message',
                              id: m.id,
                              label: m.subject || m.name,
                            })
                          }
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
          <form className={styles.card} onSubmit={handleSaveSettings} noValidate>
            <h3 style={{ marginBottom: 14 }}>Site Settings</h3>
            <div className="form-row" style={{ marginBottom: 12 }}>
              <div className="field">
                <label>Brand Name</label>
                <input
                  className={formErrors.brand_name ? 'field-invalid' : ''}
                  value={settings.brand_name || ''}
                  onChange={(e) => {
                    setSettings((s) => ({ ...s, brand_name: e.target.value }));
                    clearFieldError('brand_name');
                  }}
                />
                <FieldError error={formErrors.brand_name} />
              </div>
              <div className="field">
                <label>Availability Pill Text</label>
                <input
                  className={formErrors.availability_text ? 'field-invalid' : ''}
                  value={settings.availability_text || ''}
                  onChange={(e) => {
                    setSettings((s) => ({ ...s, availability_text: e.target.value }));
                    clearFieldError('availability_text');
                  }}
                />
                <FieldError error={formErrors.availability_text} />
              </div>
            </div>
            <div className="form-row" style={{ marginBottom: 12 }}>
              <div className="field">
                <label>Contact Email</label>
                <input
                  type="email"
                  className={formErrors.contact_email ? 'field-invalid' : ''}
                  value={settings.contact_email || ''}
                  onChange={(e) => {
                    setSettings((s) => ({ ...s, contact_email: e.target.value }));
                    clearFieldError('contact_email');
                  }}
                />
                <FieldError error={formErrors.contact_email} />
              </div>
              <div className="field">
                <label>Contact Phone</label>
                <input
                  className={formErrors.contact_phone ? 'field-invalid' : ''}
                  value={settings.contact_phone || ''}
                  onChange={(e) => {
                    setSettings((s) => ({ ...s, contact_phone: e.target.value }));
                    clearFieldError('contact_phone');
                  }}
                />
                <FieldError error={formErrors.contact_phone} />
              </div>
            </div>
            <div className="form-row" style={{ marginBottom: 12 }}>
              <div className="field">
                <label>Location</label>
                <input
                  className={formErrors.location ? 'field-invalid' : ''}
                  value={settings.location || ''}
                  onChange={(e) => {
                    setSettings((s) => ({ ...s, location: e.target.value }));
                    clearFieldError('location');
                  }}
                />
                <FieldError error={formErrors.location} />
              </div>
            </div>
            <div className="form-row" style={{ marginBottom: 14 }}>
              <div className="field">
                <label>GitHub URL</label>
                <input
                  type="url"
                  className={formErrors.github_url ? 'field-invalid' : ''}
                  value={settings.github_url || ''}
                  onChange={(e) => {
                    setSettings((s) => ({ ...s, github_url: e.target.value }));
                    clearFieldError('github_url');
                  }}
                />
                <FieldError error={formErrors.github_url} />
              </div>
              <div className="field">
                <label>LinkedIn URL</label>
                <input
                  type="url"
                  className={formErrors.linkedin_url ? 'field-invalid' : ''}
                  value={settings.linkedin_url || ''}
                  onChange={(e) => {
                    setSettings((s) => ({ ...s, linkedin_url: e.target.value }));
                    clearFieldError('linkedin_url');
                  }}
                />
                <FieldError error={formErrors.linkedin_url} />
              </div>
            </div>
            <button type="submit" className="btn btn-primary btn-sm">
              Save Settings
            </button>
          </form>
        )}
      </main>

      {pendingConfirm && (
        <div
          className={styles.confirmBackdrop}
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-action-title"
          onClick={() => {
            if (!confirming) setPendingConfirm(null);
          }}
        >
          <div className={styles.confirmBox} onClick={(e) => e.stopPropagation()}>
            <h3 id="confirm-action-title" className={styles.confirmTitle}>
              {pendingConfirm.type === 'logout' ? 'Confirm Sign Out' : 'Confirm Delete'}
            </h3>
            <p className={styles.confirmText}>
              {pendingConfirm.type === 'logout' ? (
                'Are you sure you want to sign out of the admin dashboard?'
              ) : (
                <>
                  Are you sure you want to delete{' '}
                  <strong>&ldquo;{pendingConfirm.label}&rdquo;</strong>?
                </>
              )}
            </p>
            <div className={styles.confirmActions}>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                disabled={confirming}
                onClick={() => setPendingConfirm(null)}
              >
                Cancel
              </button>
              <button
                type="button"
                className={`btn ${
                  pendingConfirm.type === 'logout' ? 'btn-primary' : 'btn-danger'
                } btn-sm`}
                disabled={confirming}
                onClick={handleConfirmAction}
              >
                {pendingConfirm.type === 'logout'
                  ? 'Yes, Sign Out'
                  : confirming
                    ? 'Deleting...'
                    : 'Yes, Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
