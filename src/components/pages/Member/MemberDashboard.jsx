import React, { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer,
} from "recharts";
import { memberAPI, attendanceAPI, paymentAPI, trainerSessionAPI, loginActivityAPI } from "../../../services/api";
import { formatCurrency } from "../../../utils/currencyFormatter";
import NotificationBell from "../../NotificationBell";
import "./MemberDashboard.css";

// ─────────────────────────────────────────
// NAV CONFIG — member-facing routes
// ─────────────────────────────────────────
const navItems = [
  { label: "Dashboard",         route: "/member/dashboard",  icon: "grid"     },
  { label: "My Membership",     route: "/member/membership", icon: "card"     },
  { label: "Payment History",   route: "/member/payments",   icon: "payment"  },
  { label: "Attendance History",route: "/member/attendance", icon: "list"     },
  { label: "Book Trainer",      route: "/member/trainer",    icon: "dumbbell" },
  { label: "Profile",           route: "/member/profile",    icon: "user"     },
];

// ─────────────────────────────────────────
// DATA
// ─────────────────────────────────────────
// Dashboard data is loaded dynamically from backend APIs.


// ─────────────────────────────────────────
// ICONS
// ─────────────────────────────────────────
const IconDumbbellBrand = () => (
  <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
    <path d="M6 5v14M18 5v14"/>
    <rect x="3" y="8" width="3" height="8" rx="1"/>
    <rect x="18" y="8" width="3" height="8" rx="1"/>
    <line x1="6" y1="12" x2="18" y2="12"/>
  </svg>
);
const IconGrid = () => (
  <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
    <rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/>
    <rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>
  </svg>
);
const IconCard = () => (
  <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
    <rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/>
  </svg>
);
const IconPayment = () => (
  <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
    <path d="M12 2v20M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6"/>
  </svg>
);
const IconList = () => (
  <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
    <path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>
  </svg>
);
const IconDumbbell = () => (
  <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
    <path d="M6 5v14M18 5v14"/>
    <rect x="3" y="8" width="3" height="8" rx="1"/>
    <rect x="18" y="8" width="3" height="8" rx="1"/>
    <line x1="6" y1="12" x2="18" y2="12"/>
  </svg>
);
const IconUser = () => (
  <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
    <circle cx="12" cy="7" r="4"/><path d="M5.5 21a6.5 6.5 0 0113 0"/>
  </svg>
);
const IconLogout = () => (
  <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
    <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"/>
    <polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>
  </svg>
);
const IconBell = () => (
  <svg width="17" height="17" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
    <path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9"/>
    <path d="M13.73 21a2 2 0 01-3.46 0"/>
  </svg>
);
const IconCheck = () => (
  <svg width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
    <polyline points="20 6 9 17 4 12"/>
  </svg>
);
const IconClock = () => (
  <svg width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
    <circle cx="12" cy="12" r="10"/><path d="M12 8v4l3 3"/>
  </svg>
);
const IconCalendar = () => (
  <svg width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
    <rect x="3" y="4" width="18" height="18" rx="2"/>
    <line x1="16" y1="2" x2="16" y2="6"/>
    <line x1="8" y1="2" x2="8" y2="6"/>
    <line x1="3" y1="10" x2="21" y2="10"/>
  </svg>
);
const IconFire = () => (
  <svg width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
    <path d="M12 2C6.5 6 4 10.5 5.5 15.5 6.5 19 9.5 21 12 21s5.5-2 6.5-5.5C20 10.5 17.5 6 12 2z"/>
  </svg>
);
const IconUsers = () => (
  <svg width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
    <circle cx="9" cy="7" r="4"/>
    <path d="M3 21v-2a4 4 0 014-4h4a4 4 0 014 4v2"/>
    <path d="M16 3.13a4 4 0 010 7.75"/>
    <path d="M21 21v-2a4 4 0 00-3-3.87"/>
  </svg>
);
const IconArrow = () => (
  <svg width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
    <line x1="5" y1="12" x2="19" y2="12"/>
    <polyline points="12 5 19 12 12 19"/>
  </svg>
);
const IconTrend = () => (
  <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
    <polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/>
    <polyline points="17 6 23 6 23 12"/>
  </svg>
);

const navIcons = {
  grid:     <IconGrid />,
  card:     <IconCard />,
  payment:  <IconPayment />,
  list:     <IconList />,
  dumbbell: <IconDumbbell />,
  user:     <IconUser />,
};

// ─────────────────────────────────────────
// CUSTOM TOOLTIP
// ─────────────────────────────────────────
const AttendanceTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="md-tooltip">
        <div className="md-tooltip__label">{label}</div>
        <div className="md-tooltip__value">{payload[0].value} session{payload[0].value !== 1 ? "s" : ""}</div>
      </div>
    );
  }
  return null;
};

// ─────────────────────────────────────────
// MAIN COMPONENT
// ─────────────────────────────────────────
export default function MemberDashboard() {
  const navigate = useNavigate();
  const location = useLocation();
  const [goalProgress, setGoalProgress] = useState(0);
  const [member, setMember] = useState(null);
  const [attendanceRecords, setAttendanceRecords] = useState([]);
  const [loginActivities, setLoginActivities] = useState([]);
  const [paymentRecords, setPaymentRecords] = useState([]);
  const [trainerSessions, setTrainerSessions] = useState([]);
  const [attendanceData, setAttendanceData] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [upcomingSession, setUpcomingSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showRescheduleModal, setShowRescheduleModal] = useState(false);
  const [rescheduleForm, setRescheduleForm] = useState({ date: "", startTime: "", endTime: "" });
  const [rescheduling, setRescheduling] = useState(false);

  const profileName = member?.user?.first_name ? `${member.user.first_name} ${member.user.last_name || ""}`.trim() : member?.user?.username || "Member";
  const profileInitials = profileName
    .split(" ")
    .map((w) => w[0])
    .filter(Boolean)
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const isActive = (route) => location.pathname === route;

  useEffect(() => {
    const loadMemberDashboard = async () => {
      setLoading(true);
      setError("");

      const authUser = localStorage.getItem("user") ? JSON.parse(localStorage.getItem("user")) : null;
      if (!authUser) {
        navigate("/login");
        return;
      }

      try {
        // Find member profile for current user
        const memberResp = await memberAPI.getMe();
        const memberData = memberResp.data;
        if (!memberData) {
          throw new Error("Member profile not found.");
        }
        setMember(memberData);

        // Load attendance (only real attendance records for member) - but use login activities for counts
        const attendResp = await attendanceAPI.getByMember(memberData.id);
        const attendList = attendResp.data?.results || [];
        setAttendanceRecords(attendList);

        // Load login activity (all login events) - this is what counts for attendance
        const loginResp = await loginActivityAPI.getByMember(memberData.id);
        const allLoginActivities = loginResp.data?.results || [];
        setLoginActivities(allLoginActivities);

        // Use login activities for attendance counts (only counted_attendance=true)
        const attendanceCount = allLoginActivities.filter(login => login.counted_attendance).length;

        // Load payments
        const payResp = await paymentAPI.getByMember(memberData.id);
        const payList = payResp.data?.results || [];
        setPaymentRecords(payList);

        // Load trainer sessions
        const sessionResp = await trainerSessionAPI.getByMember(memberData.id);
        const sessionList = sessionResp.data?.results || [];
        setTrainerSessions(sessionList);

        // Determine next upcoming session (first noncancelled future date)
        const now = new Date();
        const upcoming = sessionList
          .filter((s) => s.status === 'scheduled' && new Date(s.session_date) >= now)
          .sort((a, b) => new Date(a.session_date) - new Date(b.session_date))[0];
        setUpcomingSession(upcoming || null);

        // Chart data by weekday from login activities (only counted attendance)
        const weekly = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => ({ day: d, sessions: 0 }));
        allLoginActivities.filter(login => login.counted_attendance).forEach((login) => {
          const loginTime = login.login_time ? new Date(login.login_time) : null;
          if (loginTime) {
            const dayName = weekly[loginTime.getDay()].day;
            const entry = weekly.find((w) => w.day === dayName);
            if (entry) entry.sessions += 1;
          }
        });
        setAttendanceData(weekly);

        // Payment history cards
        setInvoices(payList.slice(0, 5).map((p) => ({
          id: p.transaction_id || `PAY-${p.id}`,
          date: new Date(p.payment_date).toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" }),
          amount: formatCurrency(p.amount),
          status: p.status?.charAt(0).toUpperCase() + (p.status?.slice(1) || 'Paid'),
        })));

        if (memberData.membership_plan && memberData.membership_plan.duration_days) {
          const totalSessions = attendanceCount;
          const progress = Math.min(100, Math.round((totalSessions / memberData.membership_plan.duration_days) * 100));
          setGoalProgress(progress);
        } else {
          setGoalProgress(0);
        }
      } catch (err) {
        setError(err.message || "Unable to load dashboard data.");
      } finally {
        setLoading(false);
      }
    };

    loadMemberDashboard();
  }, [navigate]);

  const statusText = member?.membership_display_status || "No Plan";
  const planName = member?.membership_plan?.name || (member?.payment_status === 'pending' ? "Payment Pending" : "No plan selected");
  const expiryDate = member?.renewal_date ? new Date(member.renewal_date).toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" }) : "N/A";

  const handleRescheduleClick = () => {
    setShowRescheduleModal(true);
  };

  const handleRescheduleClose = () => {
    setShowRescheduleModal(false);
    setRescheduleForm({ date: "", startTime: "", endTime: "" });
  };

  const handleRescheduleChange = (e) => {
    const { name, value } = e.target;
    setRescheduleForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleRescheduleSubmit = async () => {
    if (!rescheduleForm.date || !rescheduleForm.startTime || !rescheduleForm.endTime) {
      alert("Please fill in all fields.");
      return;
    }

    setRescheduling(true);
    try {
      // For now, we'll use a mock session ID. In production, this would come from the loaded session data
      const mockSessionId = 1;
      await trainerSessionAPI.update(mockSessionId, {
        session_date: rescheduleForm.date,
        session_start_time: rescheduleForm.startTime,
        session_end_time: rescheduleForm.endTime,
      });
      alert("✓ Session rescheduled successfully!");
      handleRescheduleClose();
    } catch (err) {
      console.error("Reschedule error:", err);
      alert("Failed to reschedule session. Please try again.");
    } finally {
      setRescheduling(false);
    }
  };
  const daysRemaining = member?.days_remaining !== undefined ? member.days_remaining : (member?.renewal_date ? Math.max(0, Math.ceil((new Date(member.renewal_date) - new Date()) / (1000 * 60 * 60 * 24))) : "--");
  const totalAttendance = loginActivities.filter(login => login.counted_attendance).length;

  if (loading) {
    return <div className="md-root" style={{ padding: "2rem" }}><p>Loading dashboard data...</p></div>;
  }
  if (error) {
    return <div className="md-root" style={{ padding: "2rem", color: "red" }}><p>{error}</p></div>;
  }

  return (
    <div className="md-root">

      {/* ══════════ SIDEBAR ══════════ */}
      <aside className="md-sidebar">

        {/* Brand */}
        <div className="md-sidebar__brand">
          <div className="md-sidebar__brand-icon"><IconDumbbellBrand /></div>
          <div className="md-sidebar__brand-name">FitTrack</div>
        </div>

        {/* Nav section label */}
        <div className="md-sidebar__label">Navigation</div>

        {/* Main nav */}
        <ul className="md-sidebar__menu">
          {navItems.map((item) => (
            <li
              key={item.route}
              className={isActive(item.route) ? "active" : ""}
              onClick={() => navigate(item.route)}
            >
              <span className="md-sidebar__icon">{navIcons[item.icon]}</span>
              {item.label}
              {isActive(item.route) && <span className="md-sidebar__dot" />}
            </li>
          ))}
        </ul>

        {/* Bottom — logout */}
        <div className="md-sidebar__bottom">
          <ul className="md-sidebar__menu">
            <li onClick={() => navigate("/login")}>
              <span className="md-sidebar__icon"><IconLogout /></span>
              Logout
            </li>
          </ul>
        </div>

      </aside>

      {/* ══════════ MAIN ══════════ */}
      <main className="md-main">

        {/* TOPBAR */}
        <header className="md-topbar">
          <div className="md-topbar__title">Dashboard</div>
          <div className="md-topbar__right">
            <NotificationBell memberId={member?.id} />
            <div className="md-profile">
              <div className="md-profile__avatar">{profileInitials}</div>
              <span className="md-profile__name">{profileName}</span>
              <div className="md-profile__globe">🌐</div>
            </div>
          </div>
        </header>

        {/* CONTENT */}
        <div className="md-content">

          {/* WELCOME */}
          <div className="md-welcome">
            <div>
              <h1 className="md-welcome__title">Welcome back, {member?.user?.first_name || member?.user?.username || "Member"}!</h1>
              <p className="md-welcome__sub">Here's what's happening with your membership today.</p>
            </div>
          </div>

          {/* STAT CARDS */}
          <div className="md-stats">

            <div className="md-stat-card">
              <div className="md-stat-card__top">
                <div className="md-stat-card__label">STATUS</div>
                <div className="md-stat-card__icon md-stat-card__icon--check">
                  <IconCheck />
                </div>
              </div>
              <div className="md-stat-card__value md-stat-card__value--brand">{statusText}</div>
              <div className="md-stat-card__sub">{planName}</div>
            </div>

            <div className="md-stat-card">
              <div className="md-stat-card__top">
                <div className="md-stat-card__label">MEMBERSHIP EXPIRY</div>
                <div className="md-stat-card__icon">
                  <IconCalendar />
                </div>
              </div>
              <div className="md-stat-card__value">{expiryDate}</div>
              <div className="md-stat-card__sub">{member?.membership_plan ? `${member.membership_plan.duration_days} day plan` : "No plan"}</div>
            </div>

            <div className="md-stat-card">
              <div className="md-stat-card__top">
                <div className="md-stat-card__label">DAYS REMAINING</div>
                <div className="md-stat-card__icon">
                  <IconClock />
                </div>
              </div>
              <div className="md-stat-card__value">{daysRemaining} Days
                <span className="md-stat-card__pill">{typeof daysRemaining === "number" ? `${daysRemaining}d` : "--"}</span>
              </div>
              <div className="md-stat-card__sub">{member?.renewal_date ? "Keep your plan active" : "No renewal date set"}</div>
            </div>

            <div className="md-stat-card">
              <div className="md-stat-card__top">
                <div className="md-stat-card__label">TOTAL ATTENDANCE</div>
                <div className="md-stat-card__icon md-stat-card__icon--trend">
                  <IconTrend />
                </div>
              </div>
              <div className="md-stat-card__value">{totalAttendance}</div>
              <div className="md-stat-card__sub md-stat-card__sub--green">{totalAttendance >= 0 ? `+${Math.round((totalAttendance / (member?.membership_plan?.duration_days||1))*100)}% since last month` : "--"}</div>
            </div>

          </div>

          {/* MIDDLE ROW — Chart + Next Session */}
          <div className="md-mid-row">

            {/* Attendance Chart */}
            <div className="md-chart-card">
              <div className="md-chart-card__header">
                <div>
                  <div className="md-chart-card__title">Attendance Summary</div>
                  <div className="md-chart-card__sub">Visual summary of your visits this week</div>
                </div>
                <div className="md-streak">
                  <IconFire />
                  <span>3 Day Streak!</span>
                </div>
              </div>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={attendanceData} barSize={32}>
                  <CartesianGrid strokeDasharray="3 4" stroke="rgba(255,255,255,0.04)" vertical={false} />
                  <XAxis
                    dataKey="day"
                    stroke="transparent"
                    tick={{ fill: "#6b6b78", fontSize: 11, fontFamily: "Sora" }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis hide />
                  <Tooltip content={<AttendanceTooltip />} cursor={{ fill: "rgba(232,48,42,0.06)" }} />
                  <Bar dataKey="sessions" fill="#e8302a" radius={[5, 5, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Next Session */}
            <div className="md-session-card">
              <div className="md-session-card__header">
                <div className="md-session-card__title">Next Session</div>
                <span className="md-session-card__confirmed">CONFIRMED</span>
              </div>
              <div className="md-session-card__sub">With your personal trainer</div>

              {upcomingSession ? (
                <>
                  <div className="md-trainer-block">
                    <div className="md-trainer-avatar">{upcomingSession.trainer_name?.slice(0, 2).toUpperCase() || "TR"}</div>
                    <div>
                      <div className="md-trainer-name">{upcomingSession.trainer_name || "Trainer"}</div>
                      <div className="md-trainer-spec">{upcomingSession.trainer?.specialty || "Personal training"}</div>
                    </div>
                  </div>
                  <div className="md-session-details">
                    <div className="md-session-detail">
                      <span className="md-session-detail__icon md-session-detail__icon--cal"><IconCalendar /></span>
                      <span className="md-session-detail__key">{new Date(upcomingSession.session_date).toLocaleDateString("en-US", { weekday: "short" })}</span>
                      <span className="md-session-detail__val">{new Date(upcomingSession.session_date).toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" })}</span>
                    </div>
                    <div className="md-session-detail">
                      <span className="md-session-detail__icon md-session-detail__icon--clk"><IconClock /></span>
                      <span className="md-session-detail__key">Time</span>
                      <span className="md-session-detail__val">{upcomingSession.session_start_time} – {upcomingSession.session_end_time}</span>
                    </div>
                  </div>
                </>
              ) : (
                <div className="md-empty-session">
                  <p>No upcoming trainer sessions yet.</p>
                  <p>Book your first session from the Book Trainer page.</p>
                </div>
              )}

              <button className="md-reschedule-btn" onClick={handleRescheduleClick}>RESCHEDULE SESSION</button>
            </div>

          </div>

          {/* BOTTOM ROW — Payment History + Training Progress */}
          <div className="md-bottom-row">

            {/* Payment History */}
            <div className="md-payment-card">
              <div className="md-payment-card__header">
                <div>
                  <div className="md-payment-card__title">Payment History</div>
                  <div className="md-payment-card__sub">Manage your billing and invoices</div>
                </div>
                <div className="md-payment-card__icon"><IconPayment /></div>
              </div>

              <div className="md-invoices">
                {invoices.map((inv) => (
                  <div key={inv.id} className="md-invoice">
                    <div className={`md-invoice__icon ${inv.status === "Upcoming" ? "md-invoice__icon--upcoming" : "md-invoice__icon--paid"}`}>
                      {inv.status === "Upcoming" ? "$" : <IconCheck />}
                    </div>
                    <div className="md-invoice__info">
                      <div className="md-invoice__id">{inv.id}</div>
                      <div className="md-invoice__date">{inv.date}</div>
                    </div>
                    <div className="md-invoice__amount">{inv.amount}</div>
                    <span className={`md-invoice__status md-invoice__status--${inv.status.toLowerCase()}`}>
                      {inv.status}
                    </span>
                  </div>
                ))}
              </div>

              <button className="md-view-ledger">
                VIEW FULL LEDGER <IconArrow />
              </button>
            </div>

            {/* Training Progress */}
            <div className="md-progress-card">
              <div className="md-progress-card__header">
                <div className="md-progress-card__title">Training Progress</div>
                <div className="md-progress-card__sub">Your fitness journey at a glance</div>
              </div>

              <div className="md-goal">
                <div className="md-goal__header">
                  <span className="md-goal__label">MONTHLY GOAL (20 SESSIONS)</span>
                  <span className="md-goal__pct">{goalProgress}%</span>
                </div>
                <div className="md-goal__bar">
                  <div className="md-goal__fill" style={{ width: `${goalProgress}%` }} />
                </div>
                <div className="md-goal__note">Only 5 sessions away from your goal</div>
              </div>

              <div className="md-progress-stats">
                <div className="md-progress-stat">
                  <div className="md-progress-stat__label">AVG DURATION</div>
                  <div className="md-progress-stat__value">68 min</div>
                </div>
                <div className="md-progress-stat">
                  <div className="md-progress-stat__label">EST. CALORIES</div>
                  <div className="md-progress-stat__value">12.4k</div>
                </div>
              </div>

              <div className="md-pro-tip">
                <div className="md-pro-tip__label">Pro Tip of the Week:</div>
                <div className="md-pro-tip__text">
                  "Consistent sleep patterns are just as important as your leg day. Aim for 7-9 hours to maximize recovery."
                </div>
              </div>
            </div>

          </div>

        </div>{/* /md-content */}

        {/* FOOTER */}
        <footer className="md-footer">
          <span>© 2026 FitPanel Gym Automation. All rights reserved.</span>
        </footer>

      </main>

      {/* Reschedule Modal */}
      {showRescheduleModal && (
        <div className="md-modal-overlay" onClick={handleRescheduleClose}>
          <div className="md-modal" onClick={(e) => e.stopPropagation()}>
            <div className="md-modal__header">
              <h2>Reschedule Session</h2>
              <button className="md-modal__close" onClick={handleRescheduleClose}>✕</button>
            </div>
            <div className="md-modal__content">
              <div className="md-form-group">
                <label>New Date</label>
                <input
                  type="date"
                  name="date"
                  value={rescheduleForm.date}
                  onChange={handleRescheduleChange}
                  className="md-form-input"
                />
              </div>
              <div className="md-form-group">
                <label>Start Time</label>
                <input
                  type="time"
                  name="startTime"
                  value={rescheduleForm.startTime}
                  onChange={handleRescheduleChange}
                  className="md-form-input"
                />
              </div>
              <div className="md-form-group">
                <label>End Time</label>
                <input
                  type="time"
                  name="endTime"
                  value={rescheduleForm.endTime}
                  onChange={handleRescheduleChange}
                  className="md-form-input"
                />
              </div>
            </div>
            <div className="md-modal__footer">
              <button
                className="md-modal__cancel"
                onClick={handleRescheduleClose}
                disabled={rescheduling}
              >
                Cancel
              </button>
              <button
                className="md-modal__confirm"
                onClick={handleRescheduleSubmit}
                disabled={rescheduling}
              >
                {rescheduling ? "Updating..." : "Confirm"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}