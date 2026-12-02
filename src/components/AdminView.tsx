import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
  AlertTriangle,
  BarChart3,
  BookOpen,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  Plus,
  Save,
  Search,
  Settings2,
  Trash2,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  adminCreateUser,
  adminDeleteUser,
  adminUpdateUser,
  createCourse,
  fetchAdminOverview,
  updateAdminSettings,
} from "../lib/api";
import { exportAdminReportAsCsv, exportAdminReportAsPdf } from "../lib/pdfExport";
import {
  BRANCH_OPTIONS,
  CAREER_ROLE_LABELS,
  SKILL_CATEGORIES,
  SKILL_LABELS,
  type AdminOverviewData,
  type CareerRole,
  type SkillKey,
  type StudentProfile,
  type UserRole,
} from "../types/studentpulse";

interface AdminViewProps {
  activeProfile: StudentProfile;
  onUserListChanged?: () => void;
}

const ROLE_KEYS = Object.keys(CAREER_ROLE_LABELS) as CareerRole[];

export function AdminView({ activeProfile, onUserListChanged }: AdminViewProps) {
  const [data, setData] = useState<AdminOverviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  // Add Student / User Form
  const [showAddUser, setShowAddUser] = useState(false);
  const [newName, setNewName] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newPassword, setNewPassword] = useState("student123");
  const [newRole, setNewRole] = useState<UserRole>("student");
  const [newBranch, setNewBranch] = useState<string>("CSE");
  const [newTargetRole, setNewTargetRole] = useState<CareerRole>("fullstack_dev");
  const [newSemester, setNewSemester] = useState("6");
  const [newCgpa, setNewCgpa] = useState("8.0");
  const [addingUser, setAddingUser] = useState(false);

  // Directory Filter & Remove Confirmation
  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState<"all" | UserRole>("all");
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  // Settings form
  const [passingScore, setPassingScore] = useState("65");
  const [institutionName, setInstitutionName] = useState("KIET University");
  const [savingSettings, setSavingSettings] = useState(false);

  // Curriculum Course Control
  const [showAddCourse, setShowAddCourse] = useState(false);
  const [courseTitle, setCourseTitle] = useState("");
  const [courseProvider, setCourseProvider] = useState("");
  const [courseUrl, setCourseUrl] = useState("");
  const [courseRole, setCourseRole] = useState<CareerRole>("fullstack_dev");
  const [courseHours, setCourseHours] = useState("8");
  const [courseSkills, setCourseSkills] = useState<SkillKey[]>(["js_ts", "react_ui"]);

  async function loadOverview() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchAdminOverview();
      setData(res);
      setPassingScore(res.settings?.passing_readiness_threshold || "65");
      setInstitutionName(res.settings?.institution_name || "KIET University");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Admin overview requires an admin account."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadOverview();
  }, [activeProfile.user_id]);

  const filteredUsers = useMemo(() => {
    if (!data) return [];
    const q = searchQuery.trim().toLowerCase();
    return data.users.filter((u) => {
      const role = (u.role || "student") as UserRole;
      if (roleFilter !== "all" && role !== roleFilter) return false;
      if (!q) return true;
      return (
        u.display_name.toLowerCase().includes(q) ||
        (u.email || "").toLowerCase().includes(q) ||
        (u.branch || "").toLowerCase().includes(q)
      );
    });
  }, [data, roleFilter, searchQuery]);

  async function handleAddUser(e: FormEvent) {
    e.preventDefault();
    setAddingUser(true);
    setError(null);
    setStatusMsg(null);
    try {
      const created = await adminCreateUser({
        display_name: newName.trim(),
        email: newEmail.trim(),
        password: newPassword,
        role: newRole,
        branch: newBranch,
        target_role: newTargetRole,
        semester: Number(newSemester) || 6,
        cgpa: Number(newCgpa) || 8.0,
      });
      setStatusMsg(`Added ${created.display_name} (${created.role}) to the directory.`);
      setNewName("");
      setNewEmail("");
      setNewPassword("student123");
      setNewRole("student");
      setShowAddUser(false);
      await loadOverview();
      onUserListChanged?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not add user account.");
    } finally {
      setAddingUser(false);
    }
  }

  async function handleUpdateUserRow(
    userId: number,
    nextRole: UserRole,
    nextBranch: string,
    nextActive: boolean
  ) {
    setError(null);
    setStatusMsg(null);
    try {
      await adminUpdateUser(userId, {
        role: nextRole,
        branch: nextBranch,
        is_active: nextActive,
      });
      setStatusMsg("User permissions & status updated.");
      await loadOverview();
      onUserListChanged?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update user.");
    }
  }

  async function handleRemoveUser(userId: number, displayName: string) {
    setDeletingId(userId);
    setError(null);
    setStatusMsg(null);
    try {
      await adminDeleteUser(userId);
      setConfirmDeleteId(null);
      setStatusMsg(`Removed ${displayName} and associated student records.`);
      await loadOverview();
      onUserListChanged?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not remove user.");
    } finally {
      setDeletingId(null);
    }
  }

  async function handleSaveSettings(e: FormEvent) {
    e.preventDefault();
    setSavingSettings(true);
    setError(null);
    setStatusMsg(null);
    try {
      await updateAdminSettings({
        passing_readiness_threshold: passingScore,
        institution_name: institutionName,
      });
      setStatusMsg("Platform threshold & institution settings saved.");
      await loadOverview();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save settings.");
    } finally {
      setSavingSettings(false);
    }
  }

  async function handleCreateCourse(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setStatusMsg(null);
    try {
      await createCourse({
        title: courseTitle.trim(),
        provider: courseProvider.trim(),
        category: "technical",
        target_role: courseRole,
        duration_hours: Number(courseHours) || 8,
        resource_url: courseUrl.trim(),
        skill_keys: courseSkills,
      });
      setCourseTitle("");
      setCourseProvider("");
      setCourseUrl("");
      setShowAddCourse(false);
      setStatusMsg("Curriculum course published to learning paths.");
      await loadOverview();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not add course.");
    }
  }

  if (loading) {
    return (
      <div className="space-y-4 animate-pulse">
        <div className="h-32 bg-[#faf2e3] dark:bg-pine-900 border border-[#dfd0b4] dark:border-pine-800 rounded-2xl" />
        <div className="h-72 bg-[#faf2e3] dark:bg-pine-900 border border-[#dfd0b4] dark:border-pine-800 rounded-2xl" />
      </div>
    );
  }

  if (error && !data) {
    return (
      <div className="p-6 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 rounded-2xl text-sm text-red-700 dark:text-red-300">
        {error}
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="space-y-6">
      {/* Dedicated Admin Control Header */}
      <div className="bg-[#f3ead3] dark:bg-pine-900 border border-[#dfd0b4] dark:border-pine-800 rounded-2xl p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="text-xs font-semibold text-pine-700 dark:text-[#f0b78e]">
            Dedicated Admin Control Portal · User Access, Thresholds &amp; Analytics
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-pine-700 dark:text-cream-50 mt-0.5">
            Institution Governance &amp; Student Control
          </h1>
          <p className="text-xs text-[#4b6058] dark:text-[#b7c7c0] mt-1">
            Add or remove student and faculty accounts, control access status, configure readiness
            benchmarks, and export cohort reports.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setShowAddUser((v) => !v);
              setShowAddCourse(false);
            }}
            className="px-4 py-2 bg-pine-700 hover:bg-pine-800 text-[#faf2e3] text-xs font-semibold rounded-xl flex items-center gap-1.5 whitespace-nowrap shadow-xs"
          >
            <UserPlus className="w-3.5 h-3.5 text-[#f0b78e]" />
            {showAddUser ? "Close Add Form" : "Add Student / User"}
          </button>
          <button
            type="button"
            onClick={() => {
              setShowAddCourse((v) => !v);
              setShowAddUser(false);
            }}
            className="px-3.5 py-2 bg-[#faf2e3] dark:bg-pine-950 border border-[#d9c7a6] dark:border-pine-700 hover:border-pine-700 text-pine-700 dark:text-cream-50 text-xs font-semibold rounded-xl flex items-center gap-1.5 whitespace-nowrap"
          >
            <BookOpen className="w-3.5 h-3.5 text-pine-700 dark:text-[#86b8aa]" />
            Manage Curriculum
          </button>
          <button
            type="button"
            onClick={() => exportAdminReportAsPdf(data)}
            className="px-3.5 py-2 bg-[#faf2e3] dark:bg-pine-950 border border-[#d9c7a6] dark:border-pine-700 hover:border-pine-700 text-[#0f2622] dark:text-cream-50 text-xs font-semibold rounded-xl flex items-center gap-1.5 whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5 text-pine-700 dark:text-[#86b8aa]" />
            PDF Report
          </button>
          <button
            type="button"
            onClick={() => exportAdminReportAsCsv(data)}
            className="px-3.5 py-2 bg-[#faf2e3] dark:bg-pine-950 border border-[#d9c7a6] dark:border-pine-700 hover:border-pine-700 text-[#0f2622] dark:text-cream-50 text-xs font-semibold rounded-xl flex items-center gap-1.5 whitespace-nowrap"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
            Excel CSV
          </button>
        </div>
      </div>

      {statusMsg && (
        <div className="p-3.5 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-xl text-xs text-emerald-800 dark:text-emerald-200 flex items-center gap-2 font-medium">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{statusMsg}</span>
        </div>
      )}

      {error && (
        <div className="p-3.5 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 rounded-xl text-xs text-red-700 dark:text-red-300 font-medium">
          {error}
        </div>
      )}

      {/* Add Student / User Form */}
      {showAddUser && (
        <form
          onSubmit={handleAddUser}
          className="bg-[#faf2e3] dark:bg-pine-900 border border-[#dfd0b4] dark:border-pine-800 rounded-2xl p-5 space-y-4"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <UserPlus className="w-4 h-4 text-pine-700 dark:text-[#f0b78e]" />
              <h2 className="text-sm font-bold text-[#0f2622] dark:text-cream-50">
                Add New Student or Faculty Account
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setShowAddUser(false)}
              className="p-1 text-[#56665f] hover:text-pine-700 dark:text-[#9eb4ab]"
              aria-label="Close add user form"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div>
              <label className="block text-[11px] font-semibold mb-1 text-[#2d443f] dark:text-[#c5d4cd]">
                Full Name
              </label>
              <input
                type="text"
                required
                minLength={2}
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="e.g., Rohan Verma"
                className="w-full px-3 py-2 text-xs rounded-xl border border-[#d9c7a6] dark:border-pine-700 bg-white dark:bg-pine-950"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold mb-1 text-[#2d443f] dark:text-[#c5d4cd]">
                Email Address
              </label>
              <input
                type="email"
                required
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                placeholder="rohan@kiet.edu"
                className="w-full px-3 py-2 text-xs rounded-xl border border-[#d9c7a6] dark:border-pine-700 bg-white dark:bg-pine-950"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold mb-1 text-[#2d443f] dark:text-[#c5d4cd]">
                Initial Password
              </label>
              <input
                type="text"
                required
                minLength={6}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Min 6 characters"
                className="w-full px-3 py-2 text-xs rounded-xl border border-[#d9c7a6] dark:border-pine-700 bg-white dark:bg-pine-950 font-mono"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold mb-1 text-[#2d443f] dark:text-[#c5d4cd]">
                Account Role
              </label>
              <select
                value={newRole}
                onChange={(e) => setNewRole(e.target.value as UserRole)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-[#d9c7a6] dark:border-pine-700 bg-white dark:bg-pine-950"
              >
                <option value="student">Student</option>
                <option value="faculty">Faculty</option>
                <option value="admin">Admin</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div>
              <label className="block text-[11px] font-semibold mb-1 text-[#2d443f] dark:text-[#c5d4cd]">
                Department / Branch
              </label>
              <select
                value={newBranch}
                onChange={(e) => setNewBranch(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-[#d9c7a6] dark:border-pine-700 bg-white dark:bg-pine-950"
              >
                {BRANCH_OPTIONS.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold mb-1 text-[#2d443f] dark:text-[#c5d4cd]">
                Target Career Track
              </label>
              <select
                value={newTargetRole}
                onChange={(e) => setNewTargetRole(e.target.value as CareerRole)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-[#d9c7a6] dark:border-pine-700 bg-white dark:bg-pine-950"
              >
                {ROLE_KEYS.map((rk) => (
                  <option key={rk} value={rk}>
                    {CAREER_ROLE_LABELS[rk].label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold mb-1 text-[#2d443f] dark:text-[#c5d4cd]">
                Semester (1–8)
              </label>
              <input
                type="number"
                min={1}
                max={8}
                value={newSemester}
                onChange={(e) => setNewSemester(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-[#d9c7a6] dark:border-pine-700 bg-white dark:bg-pine-950 tabular-nums"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold mb-1 text-[#2d443f] dark:text-[#c5d4cd]">
                Current CGPA (0–10)
              </label>
              <input
                type="number"
                step="0.1"
                min={0}
                max={10}
                value={newCgpa}
                onChange={(e) => setNewCgpa(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-[#d9c7a6] dark:border-pine-700 bg-white dark:bg-pine-950 tabular-nums"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAddUser(false)}
              className="px-4 py-2 text-xs font-semibold rounded-xl border border-[#d9c7a6] dark:border-pine-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={addingUser}
              className="px-4 py-2 bg-pine-700 hover:bg-pine-800 disabled:opacity-60 text-[#faf2e3] text-xs font-semibold rounded-xl flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              {addingUser ? "Creating Account..." : "Create Account"}
            </button>
          </div>
        </form>
      )}

      {/* Curriculum Course Management Form */}
      {showAddCourse && (
        <form
          onSubmit={handleCreateCourse}
          className="bg-[#faf2e3] dark:bg-pine-900 border border-[#dfd0b4] dark:border-pine-800 rounded-2xl p-5 space-y-4"
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-bold text-[#0f2622] dark:text-cream-50">
              Publish Curriculum Course to Learning Paths
            </h2>
            <button
              type="button"
              onClick={() => setShowAddCourse(false)}
              className="p-1 text-[#56665f] hover:text-pine-700 dark:text-[#9eb4ab]"
              aria-label="Close course form"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            <input
              type="text"
              required
              value={courseTitle}
              onChange={(e) => setCourseTitle(e.target.value)}
              placeholder="Course title"
              className="px-3 py-2 text-xs rounded-xl border border-[#d9c7a6] dark:border-pine-700 bg-white dark:bg-pine-950"
            />
            <input
              type="text"
              required
              value={courseProvider}
              onChange={(e) => setCourseProvider(e.target.value)}
              placeholder="Provider (e.g., NPTEL)"
              className="px-3 py-2 text-xs rounded-xl border border-[#d9c7a6] dark:border-pine-700 bg-white dark:bg-pine-950"
            />
            <input
              type="url"
              required
              value={courseUrl}
              onChange={(e) => setCourseUrl(e.target.value)}
              placeholder="https://course-url"
              className="px-3 py-2 text-xs rounded-xl border border-[#d9c7a6] dark:border-pine-700 bg-white dark:bg-pine-950"
            />
            <select
              value={courseRole}
              onChange={(e) => setCourseRole(e.target.value as CareerRole)}
              className="px-3 py-2 text-xs rounded-xl border border-[#d9c7a6] dark:border-pine-700 bg-white dark:bg-pine-950"
            >
              {ROLE_KEYS.map((rk) => (
                <option key={rk} value={rk}>
                  {CAREER_ROLE_LABELS[rk].label}
                </option>
              ))}
            </select>
            <input
              type="number"
              min={1}
              max={100}
              value={courseHours}
              onChange={(e) => setCourseHours(e.target.value)}
              placeholder="Hours"
              className="px-3 py-2 text-xs rounded-xl border border-[#d9c7a6] dark:border-pine-700 bg-white dark:bg-pine-950"
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {SKILL_CATEGORIES.flatMap((c) => c.skills)
              .slice(0, 10)
              .map((sk) => (
                <button
                  key={sk}
                  type="button"
                  onClick={() =>
                    setCourseSkills((p) =>
                      p.includes(sk) ? p.filter((x) => x !== sk) : [...p, sk]
                    )
                  }
                  className={`px-2.5 py-1 text-[11px] rounded-lg border ${
                    courseSkills.includes(sk)
                      ? "bg-pine-700 text-white border-pine-700"
                      : "border-[#d9c7a6] dark:border-pine-700 bg-white dark:bg-pine-950"
                  }`}
                >
                  {SKILL_LABELS[sk]}
                </button>
              ))}
          </div>
          <div className="flex justify-end">
            <button
              type="submit"
              className="px-4 py-2 bg-pine-700 text-white text-xs font-semibold rounded-xl"
            >
              Publish Course
            </button>
          </div>
        </form>
      )}

      {/* Platform KPI Row */}
      <section className="grid grid-cols-2 lg:grid-cols-6 gap-4">
        <div className="bg-[#faf2e3] dark:bg-pine-900 border border-[#dfd0b4] dark:border-pine-800 rounded-2xl p-4">
          <div className="text-xs text-[#556962] dark:text-[#9eb4ab]">Total Accounts</div>
          <div className="text-2xl font-bold font-mono tabular-nums mt-1 text-[#0f2622] dark:text-cream-50">
            {data.totals.total_users}
          </div>
        </div>
        <div className="bg-[#faf2e3] dark:bg-pine-900 border border-[#dfd0b4] dark:border-pine-800 rounded-2xl p-4">
          <div className="text-xs text-[#556962] dark:text-[#9eb4ab]">Students</div>
          <div className="text-2xl font-bold font-mono tabular-nums text-pine-700 dark:text-[#86b8aa] mt-1">
            {data.totals.students}
          </div>
        </div>
        <div className="bg-[#faf2e3] dark:bg-pine-900 border border-[#dfd0b4] dark:border-pine-800 rounded-2xl p-4">
          <div className="text-xs text-[#556962] dark:text-[#9eb4ab]">Faculty</div>
          <div className="text-2xl font-bold font-mono tabular-nums mt-1 text-[#0f2622] dark:text-cream-50">
            {data.totals.faculty}
          </div>
        </div>
        <div className="bg-[#faf2e3] dark:bg-pine-900 border border-[#dfd0b4] dark:border-pine-800 rounded-2xl p-4">
          <div className="text-xs text-[#556962] dark:text-[#9eb4ab]">Avg Readiness</div>
          <div className="text-2xl font-bold font-mono tabular-nums text-emerald-700 dark:text-emerald-400 mt-1">
            {data.totals.avg_readiness}/100
          </div>
        </div>
        <div className="bg-[#faf2e3] dark:bg-pine-900 border border-[#dfd0b4] dark:border-pine-800 rounded-2xl p-4">
          <div className="text-xs text-[#556962] dark:text-[#9eb4ab]">At-Risk Students</div>
          <div className="text-2xl font-bold font-mono tabular-nums text-ochre-600 dark:text-[#f0b78e] mt-1">
            {data.totals.at_risk_students}
          </div>
        </div>
        <div className="bg-[#faf2e3] dark:bg-pine-900 border border-[#dfd0b4] dark:border-pine-800 rounded-2xl p-4">
          <div className="text-xs text-[#556962] dark:text-[#9eb4ab]">Assessments / Courses</div>
          <div className="text-2xl font-bold font-mono tabular-nums mt-1 text-[#0f2622] dark:text-cream-50">
            {data.totals.assessments} / {data.totals.courses}
          </div>
        </div>
      </section>

      {/* Student & User Directory with Add / Role / Pause / Remove Controls */}
      <section className="bg-[#faf2e3] dark:bg-pine-900 border border-[#dfd0b4] dark:border-pine-800 rounded-2xl overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-[#e4d4b7] dark:border-pine-800 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-pine-700 dark:text-[#f0b78e]" />
            <h2 className="text-sm font-bold text-[#0f2622] dark:text-cream-50">
              Student &amp; User Access Control ({filteredUsers.length})
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-[#6b7b73] absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search name, email, branch..."
                className="pl-8 pr-3 py-1.5 text-xs rounded-xl border border-[#d9c7a6] dark:border-pine-700 bg-white dark:bg-pine-950 w-52"
              />
            </div>

            <div className="flex items-center rounded-xl border border-[#d9c7a6] dark:border-pine-700 bg-[#f3ead3] dark:bg-pine-950 p-0.5 text-[11px] font-semibold">
              {(["all", "student", "faculty", "admin"] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRoleFilter(r)}
                  className={`px-2.5 py-1 rounded-lg capitalize transition-colors ${
                    roleFilter === r
                      ? "bg-pine-700 text-[#faf2e3]"
                      : "text-[#4b6058] dark:text-[#9eb4ab]"
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#f3ead3]/80 dark:bg-pine-950 border-b border-[#e4d4b7] dark:border-pine-800 text-[11px] font-semibold text-[#56665f] dark:text-[#9eb4ab]">
                <th className="py-2.5 px-4">Account</th>
                <th className="py-2.5 px-3">Role</th>
                <th className="py-2.5 px-3">Branch</th>
                <th className="py-2.5 px-3">Access Status</th>
                <th className="py-2.5 px-3 text-right">XP</th>
                <th className="py-2.5 px-4 text-right">Remove</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e4d4b7] dark:divide-pine-800">
              {filteredUsers.map((u) => {
                const role = (u.role || "student") as UserRole;
                const branch = u.branch || "CSE";
                const isActive = u.is_active !== false;
                const isSelf = u.user_id === activeProfile.user_id;
                const confirming = confirmDeleteId === u.user_id;

                return (
                  <tr key={u.user_id} className="hover:bg-[#f3ead3]/40 dark:hover:bg-pine-950/30">
                    <td className="py-2.5 px-4">
                      <div className="font-semibold text-[#0f2622] dark:text-cream-50">
                        {u.display_name}
                        {isSelf && (
                          <span className="ml-2 text-[10px] font-semibold text-pine-700 dark:text-[#f0b78e]">
                            (You)
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-[#56665f] dark:text-[#9eb4ab] font-mono">
                        {u.email || "No email"} · Sem {u.semester} · CGPA {u.cgpa.toFixed(1)}
                      </div>
                    </td>
                    <td className="py-2.5 px-3">
                      <select
                        value={role}
                        aria-label={`Role for ${u.display_name}`}
                        disabled={isSelf}
                        onChange={(e) =>
                          handleUpdateUserRow(
                            u.user_id,
                            e.target.value as UserRole,
                            branch,
                            isActive
                          )
                        }
                        className="px-2 py-1 text-xs rounded-lg border border-[#d9c7a6] dark:border-pine-700 bg-white dark:bg-pine-950 disabled:opacity-60"
                      >
                        <option value="student">student</option>
                        <option value="faculty">faculty</option>
                        <option value="admin">admin</option>
                      </select>
                    </td>
                    <td className="py-2.5 px-3">
                      <select
                        value={branch}
                        aria-label={`Branch for ${u.display_name}`}
                        onChange={(e) =>
                          handleUpdateUserRow(u.user_id, role, e.target.value, isActive)
                        }
                        className="px-2 py-1 text-xs rounded-lg border border-[#d9c7a6] dark:border-pine-700 bg-white dark:bg-pine-950"
                      >
                        {BRANCH_OPTIONS.map((b) => (
                          <option key={b} value={b}>
                            {b}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="py-2.5 px-3">
                      <button
                        type="button"
                        disabled={isSelf}
                        onClick={() => handleUpdateUserRow(u.user_id, role, branch, !isActive)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold disabled:opacity-60 ${
                          isActive
                            ? "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800"
                            : "bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800"
                        }`}
                      >
                        {isActive ? "Active" : "Paused"}
                      </button>
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums font-semibold">
                      {u.xp_points ?? 0}
                    </td>
                    <td className="py-2.5 px-4 text-right">
                      {isSelf ? (
                        <span className="text-[11px] text-[#6b7b73] dark:text-[#869b92]">
                          Active Admin
                        </span>
                      ) : confirming ? (
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={deletingId === u.user_id}
                            onClick={() => handleRemoveUser(u.user_id, u.display_name)}
                            className="px-2.5 py-1 rounded-lg bg-red-600 hover:bg-red-700 text-white text-[11px] font-semibold"
                          >
                            {deletingId === u.user_id ? "Removing..." : "Confirm"}
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="px-2 py-1 rounded-lg border border-[#d9c7a6] dark:border-pine-700 text-[11px]"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(u.user_id)}
                          aria-label={`Remove ${u.display_name}`}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-red-200 dark:border-red-900 text-red-700 dark:text-red-300 hover:bg-red-50 dark:hover:bg-red-950/40 text-[11px] font-semibold"
                        >
                          <Trash2 className="w-3 h-3" />
                          Remove
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
              {filteredUsers.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-6 text-center text-xs text-[#56665f]">
                    No accounts match your search or role filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Department Analytics Chart + At-Risk & Platform Settings */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-7 bg-[#faf2e3] dark:bg-pine-900 border border-[#dfd0b4] dark:border-pine-800 rounded-2xl p-5 space-y-3">
          <div className="flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-pine-700 dark:text-[#f0b78e]" />
            <h2 className="text-sm font-bold text-[#0f2622] dark:text-cream-50">
              Department Readiness Analytics
            </h2>
          </div>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.department_analytics}>
                <CartesianGrid strokeDasharray="3 3" stroke="#93af9e" opacity={0.35} />
                <XAxis dataKey="department" tick={{ fontSize: 11 }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar
                  dataKey="avg_readiness"
                  name="Avg Readiness"
                  fill="#0f4c45"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="lg:col-span-5 space-y-5">
          <div className="bg-[#faf2e3] dark:bg-pine-900 border border-[#dfd0b4] dark:border-pine-800 rounded-2xl p-5 space-y-3">
            <div className="flex items-center gap-2 text-sm font-bold text-[#0f2622] dark:text-cream-50">
              <AlertTriangle className="w-4 h-4 text-ochre-500" />
              Students Needing Support ({data.at_risk_students.length})
            </div>
            {data.at_risk_students.length === 0 ? (
              <p className="text-xs text-[#56665f] dark:text-[#9eb4ab]">
                All students meet the passing readiness threshold.
              </p>
            ) : (
              <div className="space-y-2 max-h-40 overflow-y-auto">
                {data.at_risk_students.map((s) => (
                  <div
                    key={s.user_id}
                    className="p-2.5 rounded-xl bg-[#f3ead3] dark:bg-pine-950/60 border border-[#e4d4b7] dark:border-pine-800 flex items-center justify-between text-xs"
                  >
                    <div>
                      <div className="font-bold text-[#0f2622] dark:text-cream-50">
                        {s.display_name}
                      </div>
                      <div className="text-[11px] text-[#56665f] dark:text-[#9eb4ab]">
                        {s.branch} · {s.skill_gaps.length} skill gaps
                      </div>
                    </div>
                    <span className="font-mono font-bold text-ochre-600 dark:text-[#f0b78e]">
                      {s.readiness_score}/100
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <form
            onSubmit={handleSaveSettings}
            className="bg-[#faf2e3] dark:bg-pine-900 border border-[#dfd0b4] dark:border-pine-800 rounded-2xl p-5 space-y-3"
          >
            <div className="flex items-center gap-2 text-sm font-bold text-[#0f2622] dark:text-cream-50">
              <Settings2 className="w-4 h-4 text-ochre-600 dark:text-[#f0b78e]" />
              Institution &amp; Threshold Controls
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold mb-1">Institution Name</label>
                <input
                  type="text"
                  value={institutionName}
                  onChange={(e) => setInstitutionName(e.target.value)}
                  className="w-full px-2.5 py-1.5 text-xs rounded-xl border border-[#d9c7a6] dark:border-pine-700 bg-white dark:bg-pine-950"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold mb-1">
                  Passing Readiness Threshold
                </label>
                <input
                  type="number"
                  min={30}
                  max={95}
                  value={passingScore}
                  onChange={(e) => setPassingScore(e.target.value)}
                  className="w-full px-2.5 py-1.5 text-xs rounded-xl border border-[#d9c7a6] dark:border-pine-700 bg-white dark:bg-pine-950 tabular-nums"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={savingSettings}
              className="w-full py-2 bg-pine-700 hover:bg-pine-800 text-[#faf2e3] text-xs font-semibold rounded-xl flex items-center justify-center gap-1.5"
            >
              <Save className="w-3.5 h-3.5" />
              {savingSettings ? "Saving..." : "Save Control Settings"}
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
