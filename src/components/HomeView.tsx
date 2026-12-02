import {
  ArrowRight,
  Award,
  BookOpen,
  Briefcase,
  CheckCircle2,
  CheckSquare,
  ClipboardCheck,
  Compass,
  FileSearch,
  FolderGit2,
  GraduationCap,
  Layers,
  LayoutDashboard,
  MessageSquareCode,
  Mic,
  Radar,
  Settings2,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Target,
  UserCheck,
} from "lucide-react";
import {
  CAREER_ROLE_LABELS,
  type AppTab,
  type StudentProfile,
} from "../types/studentpulse";

interface HomeViewProps {
  activeProfile: StudentProfile | null;
  isSignedIn: boolean;
  onNavigate: (tab: AppTab) => void;
}

const CORE_PILLARS = [
  {
    title: "Diagnose Real Skill Gaps",
    description:
      "Compare your current programming, DSA, web, cloud, and communication skills directly against industry benchmarks for 7 career roles.",
    accent: "text-pine-700 dark:text-[#86b8aa]",
    icon: Radar,
  },
  {
    title: "Daily Study Execution & Notes",
    description:
      "Turn career goals into daily target checklists, upload and download PDF study notes, and track learning streaks with XP rewards.",
    accent: "text-ochre-600 dark:text-[#f0b78e]",
    icon: CheckSquare,
  },
  {
    title: "Verified Proof Over Claims",
    description:
      "Separate self-reported skills from assessment-verified and project-verified evidence inside a shareable Digital Skill Passport.",
    accent: "text-pine-700 dark:text-[#86b8aa]",
    icon: ShieldCheck,
  },
];

const FEATURE_MODULES: Array<{
  tab: AppTab;
  title: string;
  purpose: string;
  outcome: string;
  icon: typeof LayoutDashboard;
}> = [
  {
    tab: "dashboard",
    title: "Student Readiness Dashboard",
    purpose: "Monitor your overall 0–100 Career Readiness Score, CGPA, pending targets, and skill progress in one view.",
    outcome: "Instant overview",
    icon: LayoutDashboard,
  },
  {
    tab: "tasks_notes",
    title: "Daily Targets & PDF Notes Vault",
    purpose: "Create daily study tasks with file attachments and store or download PDF lecture notes by subject.",
    outcome: "Habit + notes hub",
    icon: BookOpen,
  },
  {
    tab: "skill_gap",
    title: "AI Skill Gap Analyzer",
    purpose: "Rate skills across 24 technical and soft domains and get radar comparisons against your target job role.",
    outcome: "Pinpoint weak areas",
    icon: Radar,
  },
  {
    tab: "assessments",
    title: "Smart Timed Assessments",
    purpose: "Take timed MCQ, aptitude, and coding tests with instant weak-topic diagnosis and AI explanations.",
    outcome: "Verify your skills",
    icon: ClipboardCheck,
  },
  {
    tab: "evidence",
    title: "Readiness Calculator & Action Plan",
    purpose: "Feed study hours, coding scores, projects, and interviews into a Python rule validator + Gemini roadmap.",
    outcome: "Weekly study plan",
    icon: SlidersHorizontal,
  },
  {
    tab: "roadmap",
    title: "Personalized Learning Roadmap",
    purpose: "Follow step-by-step weekly tasks and curated courses tailored to your target engineering track.",
    outcome: "Guided upskilling",
    icon: Compass,
  },
  {
    tab: "mentor",
    title: "AI Career Mentor",
    purpose: "Ask technical or placement questions and receive personalized guidance rooted in your real profile data.",
    outcome: "24/7 career coach",
    icon: MessageSquareCode,
  },
  {
    tab: "interview",
    title: "AI Mock Interview Simulator",
    purpose: "Practice technical and HR rounds with role-specific prompts and rubric scoring on clarity and depth.",
    outcome: "Interview confidence",
    icon: Mic,
  },
  {
    tab: "resume",
    title: "AI Resume ATS Analyzer",
    purpose: "Upload your PDF resume to measure ATS compatibility against a job description and spot missing keywords.",
    outcome: "Stronger applications",
    icon: FileSearch,
  },
  {
    tab: "jobs",
    title: "Career & Role Matching Feed",
    purpose: "See job compatibility percentages calculated from your verified skills and save roles you are targeting.",
    outcome: "Smart role matching",
    icon: Briefcase,
  },
  {
    tab: "portfolio",
    title: "Projects & Digital Skill Passport",
    purpose: "Showcase GitHub repositories, live demos, and verified credentials via a shareable public passport link.",
    outcome: "Recruiter-ready proof",
    icon: FolderGit2,
  },
  {
    tab: "gamification",
    title: "XP Streaks & Cohort Leaderboard",
    purpose: "Stay consistent with daily streaks, achievement badges, weekly challenges, and peer cohort rankings.",
    outcome: "Sustained momentum",
    icon: Award,
  },
];

const WORKFLOW_STEPS = [
  {
    step: "01",
    title: "Set Your Target Role & Profile",
    detail:
      "Sign in as a student, select your branch, semester, CGPA, and target career (Full-Stack, AI/ML, Data Analytics, Cloud, UI/UX, or Security).",
  },
  {
    step: "02",
    title: "Track Targets, Notes & Assessments",
    detail:
      "Plan daily study targets, save PDF notes, attempt timed MCQ checks, log GitHub projects, and test your resume against real job requirements.",
  },
  {
    step: "03",
    title: "Close Gaps & Share Verified Proof",
    detail:
      "Follow your weekly Readiness Action Plan within your exact study hours, practice mock interviews, and share your Digital Skill Passport.",
  },
];

export function HomeView({ activeProfile, isSignedIn, onNavigate }: HomeViewProps) {
  const userRole = activeProfile?.role || "student";
  const primaryTab: AppTab =
    userRole === "admin" ? "admin" : userRole === "faculty" ? "faculty" : "dashboard";
  const primaryLabel =
    userRole === "admin"
      ? "Open Admin Control Portal"
      : userRole === "faculty"
      ? "Open Faculty Portal"
      : "Open Student Dashboard";

  const roleLabel = activeProfile
    ? CAREER_ROLE_LABELS[activeProfile.target_role]?.label || activeProfile.target_role
    : "Full-Stack Software Developer";

  return (
    <div className="space-y-8">
      {/* Split Editorial Hero: What StudentPulse AI Does & Its Purpose */}
      <section className="rounded-3xl overflow-hidden border border-[#d9c7a6] dark:border-pine-800 shadow-[0_12px_36px_-18px_rgba(15,76,69,0.28)] grid grid-cols-1 lg:grid-cols-12">
        {/* Left Warm Peach Panel */}
        <div className="lg:col-span-7 bg-[#f3ead3] dark:bg-pine-900 p-6 sm:p-9 flex flex-col justify-between gap-6">
          <div className="space-y-3.5">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-pine-700 dark:text-[#f0b78e]">
              <GraduationCap className="w-4 h-4 shrink-0" />
              <span>StudentPulse AI · AI-Powered Student Success &amp; Career Readiness Platform</span>
            </div>

            <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-pine-700 dark:text-cream-50 leading-tight">
              One Unified Workspace to Turn College Learning into Verified Career Readiness
            </h1>

            <p className="text-sm text-[#2d443f] dark:text-[#c5d4cd] leading-relaxed max-w-2xl">
              <strong className="text-[#0f2622] dark:text-cream-50">Why this platform exists:</strong>{" "}
              Students often track college notes, daily study goals, coding skills, projects, resume
              checks, and placement prep in disconnected tools with no clear measure of whether they
              are actually ready for their target role. StudentPulse AI brings every step together,
              scores your real readiness from 0–100, highlights missing skills, and connects students
              with faculty guidance and institutional analytics.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate(primaryTab)}
              className="px-5 py-2.5 rounded-xl bg-pine-700 hover:bg-pine-800 dark:bg-pine-600 dark:hover:bg-pine-500 text-[#faf2e3] text-xs sm:text-sm font-semibold flex items-center gap-2 transition-colors whitespace-nowrap shadow-xs"
            >
              {primaryLabel}
              <ArrowRight className="w-4 h-4 text-[#f0b78e]" />
            </button>

            <button
              type="button"
              onClick={() => onNavigate("evidence")}
              className="px-4 py-2.5 rounded-xl bg-[#faf2e3] dark:bg-pine-950 border border-[#d9c7a6] dark:border-pine-700 hover:border-pine-700 text-pine-700 dark:text-cream-50 text-xs sm:text-sm font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap"
            >
              <SlidersHorizontal className="w-4 h-4 text-ochre-600 dark:text-[#f0b78e]" />
              Calculate Readiness Score
            </button>

            <button
              type="button"
              onClick={() => onNavigate("profile")}
              className="px-4 py-2.5 rounded-xl bg-[#faf2e3] dark:bg-pine-950 border border-[#d9c7a6] dark:border-pine-700 hover:border-pine-700 text-[#1e3531] dark:text-cream-50 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap"
            >
              {isSignedIn ? "Switch Account / Role" : "Sign In / Register"}
            </button>
          </div>
        </div>

        {/* Right Peach-to-Botanical-Sage Gradient Panel */}
        <div className="lg:col-span-5 bg-gradient-to-b from-[#faedda] via-[#b5cabd] to-[#69897e] dark:from-[#12332e] dark:via-[#0d2420] dark:to-[#081714] p-6 sm:p-8 relative overflow-hidden flex flex-col justify-between gap-5 border-t lg:border-t-0 lg:border-l border-[#dfd0b4] dark:border-pine-800">
          <svg
            aria-hidden="true"
            viewBox="0 0 260 180"
            className="absolute right-0 bottom-0 w-64 h-44 opacity-40 dark:opacity-20 pointer-events-none"
          >
            <path
              d="M25 45 C75 45, 85 95, 130 95 S185 45, 230 45 M40 135 C90 135, 100 95, 130 95 S175 135, 225 135"
              fill="none"
              stroke="#0f4c45"
              strokeWidth="2.4"
            />
            <rect x="14" y="24" width="38" height="44" rx="8" fill="#0f4c45" />
            <rect x="206" y="22" width="42" height="48" rx="8" fill="#16514d" />
            <rect x="22" y="112" width="44" height="44" rx="8" fill="#16514d" />
            <rect x="196" y="114" width="46" height="42" rx="8" fill="#0f4c45" />
            <circle cx="130" cy="95" r="14" fill="#d98254" />
            <circle cx="164" cy="44" r="9" fill="#f0b78e" />
          </svg>

          <div className="relative z-10 bg-[#0f4c45]/95 dark:bg-pine-900/95 border border-[#2a6b62] dark:border-pine-700 rounded-2xl p-5 text-[#faf2e3] space-y-3.5 shadow-md">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[#d7e5da]">
                How Readiness Is Measured
              </span>
              <Sparkles className="w-4 h-4 text-[#f0b78e] shrink-0" />
            </div>

            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div className="p-2.5 rounded-xl bg-[#16514d] border border-[#286860]">
                <div className="text-[11px] text-[#c4d6cb]">Academic &amp; Quizzes</div>
                <div className="font-mono font-bold text-[#faf2e3] mt-0.5">25% Weight</div>
              </div>
              <div className="p-2.5 rounded-xl bg-[#16514d] border border-[#286860]">
                <div className="text-[11px] text-[#c4d6cb]">Verified Skills</div>
                <div className="font-mono font-bold text-[#faf2e3] mt-0.5">30% Weight</div>
              </div>
              <div className="p-2.5 rounded-xl bg-[#16514d] border border-[#286860]">
                <div className="text-[11px] text-[#c4d6cb]">Projects &amp; GitHub</div>
                <div className="font-mono font-bold text-[#faf2e3] mt-0.5">25% Weight</div>
              </div>
              <div className="p-2.5 rounded-xl bg-[#16514d] border border-[#286860]">
                <div className="text-[11px] text-[#c4d6cb]">Interview Prep</div>
                <div className="font-mono font-bold text-[#faf2e3] mt-0.5">20% Weight</div>
              </div>
            </div>

            {activeProfile && (
              <div className="pt-2.5 border-t border-[#236159] flex items-center justify-between gap-2 text-xs">
                <span className="text-[#d7e5da] truncate">
                  Active: <strong className="text-[#faf2e3]">{activeProfile.display_name}</strong>
                </span>
                <span className="font-mono text-[#f0b78e] shrink-0">{roleLabel.split(" ")[0]}</span>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Core Purpose Section */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="text-xs font-semibold text-pine-700 dark:text-[#f0b78e] flex items-center gap-1.5">
              <Target className="w-3.5 h-3.5" />
              Platform Purpose &amp; Problem Solved
            </div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[#0f2622] dark:text-cream-50 mt-0.5">
              Why StudentPulse AI Matters for Students &amp; Universities
            </h2>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {CORE_PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <article
                key={pillar.title}
                className="bg-[#faf2e3] dark:bg-pine-900 border border-[#dfd0b4] dark:border-pine-800 rounded-2xl p-5 space-y-2.5 shadow-[0_2px_10px_-6px_rgba(15,76,69,0.16)]"
              >
                <div className="w-9 h-9 rounded-xl bg-[#f3ead3] dark:bg-pine-800 border border-[#dfd0b4] dark:border-pine-700 flex items-center justify-center">
                  <Icon className={`w-4.5 h-4.5 ${pillar.accent}`} />
                </div>
                <h3 className="text-sm font-bold text-[#0f2622] dark:text-cream-50">
                  {pillar.title}
                </h3>
                <p className="text-xs text-[#4b6058] dark:text-[#b7c7c0] leading-relaxed">
                  {pillar.description}
                </p>
              </article>
            );
          })}
        </div>
      </section>

      {/* 3-Step Workflow */}
      <section className="bg-[#faf2e3] dark:bg-pine-900 border border-[#dfd0b4] dark:border-pine-800 rounded-2xl p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Layers className="w-4 h-4 text-pine-700 dark:text-[#f0b78e]" />
          <h2 className="text-base font-bold text-[#0f2622] dark:text-cream-50">
            How the Platform Works in 3 Steps
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {WORKFLOW_STEPS.map((item) => (
            <div
              key={item.step}
              className="p-4 rounded-xl bg-[#f3ead3]/75 dark:bg-pine-950/60 border border-[#e4d4b7] dark:border-pine-800 space-y-2"
            >
              <div className="text-xs font-mono font-bold text-ochre-600 dark:text-[#f0b78e]">
                STEP {item.step}
              </div>
              <div className="text-sm font-bold text-[#0f2622] dark:text-cream-50">
                {item.title}
              </div>
              <p className="text-xs text-[#4b6058] dark:text-[#b7c7c0] leading-relaxed">
                {item.detail}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Interactive Module Explorer */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-[#0f2622] dark:text-cream-50">
              Explore Everything Built Into StudentPulse AI
            </h2>
            <p className="text-xs text-[#4b6058] dark:text-[#9eb4ab] mt-0.5">
              Click any capability card below to jump directly into that tool.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {FEATURE_MODULES.map((mod) => {
            const Icon = mod.icon;
            return (
              <button
                key={mod.tab}
                type="button"
                onClick={() => onNavigate(mod.tab)}
                className="text-left bg-[#faf2e3] dark:bg-pine-900 border border-[#dfd0b4] dark:border-pine-800 hover:border-pine-700 dark:hover:border-pine-500 rounded-2xl p-4.5 flex flex-col justify-between gap-3 transition-colors group"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="w-8 h-8 rounded-xl bg-[#f3ead3] dark:bg-pine-800 border border-[#dfd0b4] dark:border-pine-700 flex items-center justify-center text-pine-700 dark:text-[#86b8aa]">
                      <Icon className="w-4 h-4" />
                    </span>
                    <span className="text-[11px] font-semibold text-ochre-600 dark:text-[#f0b78e]">
                      {mod.outcome}
                    </span>
                  </div>
                  <div className="text-sm font-bold text-[#0f2622] dark:text-cream-50 group-hover:text-pine-700 dark:group-hover:text-[#f0b78e] transition-colors">
                    {mod.title}
                  </div>
                  <p className="text-xs text-[#4b6058] dark:text-[#b7c7c0] leading-relaxed">
                    {mod.purpose}
                  </p>
                </div>

                <div className="flex items-center gap-1 text-xs font-semibold text-pine-700 dark:text-[#86b8aa]">
                  <span>Open module</span>
                  <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Role-Based Portals Summary */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-[#faf2e3] dark:bg-pine-900 border border-[#dfd0b4] dark:border-pine-800 rounded-2xl p-5 space-y-2.5">
          <div className="flex items-center gap-2 text-sm font-bold text-pine-700 dark:text-cream-50">
            <GraduationCap className="w-4 h-4 text-pine-700 dark:text-[#f0b78e]" />
            Student Workspace
          </div>
          <p className="text-xs text-[#4b6058] dark:text-[#b7c7c0] leading-relaxed">
            Manage daily study targets, PDF notes, assessments, AI mentor chats, mock interviews,
            resumes, and your public Digital Skill Passport.
          </p>
          <button
            type="button"
            onClick={() => onNavigate("dashboard")}
            className="text-xs font-semibold text-pine-700 dark:text-[#86b8aa] flex items-center gap-1 hover:underline"
          >
            Go to Student Dashboard <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="bg-[#faf2e3] dark:bg-pine-900 border border-[#dfd0b4] dark:border-pine-800 rounded-2xl p-5 space-y-2.5">
          <div className="flex items-center gap-2 text-sm font-bold text-pine-700 dark:text-cream-50">
            <UserCheck className="w-4 h-4 text-pine-700 dark:text-[#f0b78e]" />
            Faculty Mentor Portal
          </div>
          <p className="text-xs text-[#4b6058] dark:text-[#b7c7c0] leading-relaxed">
            Review student readiness scores, inspect project evidence, build custom MCQ quizzes, and
            send targeted mentoring feedback to students needing support.
          </p>
          <button
            type="button"
            onClick={() => onNavigate("profile")}
            className="text-xs font-semibold text-pine-700 dark:text-[#86b8aa] flex items-center gap-1 hover:underline"
          >
            Sign In as Faculty <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="bg-[#faf2e3] dark:bg-pine-900 border border-[#dfd0b4] dark:border-pine-800 rounded-2xl p-5 space-y-2.5">
          <div className="flex items-center gap-2 text-sm font-bold text-pine-700 dark:text-cream-50">
            <Settings2 className="w-4 h-4 text-pine-700 dark:text-[#f0b78e]" />
            Dedicated Admin Control Portal
          </div>
          <p className="text-xs text-[#4b6058] dark:text-[#b7c7c0] leading-relaxed">
            Separate governance console for administrators to add or remove student accounts, manage
            roles &amp; branches, configure passing thresholds, and export PDF/CSV cohort reports.
          </p>
          <button
            type="button"
            onClick={() => onNavigate("profile")}
            className="text-xs font-semibold text-pine-700 dark:text-[#86b8aa] flex items-center gap-1 hover:underline"
          >
            Switch to Admin Account <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </section>

      <div className="flex items-center justify-center gap-2 text-xs text-[#4b6058] dark:text-[#9eb4ab]">
        <CheckCircle2 className="w-3.5 h-3.5 text-pine-700 dark:text-[#86b8aa]" />
        <span>
          Backed by Python 3.11 + SQLite relational persistence, deterministic constraint validation, and Gemini AI.
        </span>
      </div>
    </div>
  );
}
