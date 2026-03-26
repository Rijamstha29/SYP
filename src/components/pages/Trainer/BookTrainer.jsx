import React, { useState, useMemo, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { memberAPI, trainerAPI, trainerSessionAPI } from "../../../services/api";
import { formatCurrency } from "../../../utils/currencyFormatter";
import NotificationBell from "../../NotificationBell";
import "./BookTrainer.css";

// ─────────────────────────────────────────
// NAV CONFIG
// ─────────────────────────────────────────
const navItems = [
  { label: "Dashboard",          route: "/member/dashboard",  icon: "grid"     },
  { label: "My Membership",      route: "/member/membership", icon: "card"     },
  { label: "Payment History",    route: "/member/payments",   icon: "payment"  },
  { label: "Attendance History", route: "/member/attendance", icon: "list"     },
  { label: "Book Trainer",       route: "/member/trainer",    icon: "dumbbell" },
  { label: "Profile",            route: "/member/profile",    icon: "user"     },
];

// Dynamic color generation for trainers
const TRAINER_COLORS = ["#e86414", "#3ba4fd", "#e8098e", "#1bc55f", "#f59e0b", "#8b5cf6", "#ec4899"];
const getTrainerColor = (id) => TRAINER_COLORS[(id % TRAINER_COLORS.length)];

const TIME_SLOTS = ["08:00 AM", "09:30 AM", "11:00 AM", "02:00 PM", "04:30 PM", "06:00 PM"];
const PLAN_FILTERS = ["All Plans", "Monthly", "Yearly"];
const SPECIALTY_TAGS = ["All Trainers", "Strength Training", "Cardio", "Yoga", "Personal Training", "Weight Loss"];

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
const IconSearch = () => (
  <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
    <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
  </svg>
);
const IconStar = ({ filled }) => (
  <svg width="12" height="12" fill={filled ? "#e86414" : "none"} stroke="#e86414" strokeWidth="1.5" viewBox="0 0 24 24">
    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
  </svg>
);
const IconPin = () => (
  <svg width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/>
    <circle cx="12" cy="10" r="3"/>
  </svg>
);
const IconCalendar = () => (
  <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
    <rect x="3" y="4" width="18" height="18" rx="2"/>
    <line x1="16" y1="2" x2="16" y2="6"/>
    <line x1="8" y1="2" x2="8" y2="6"/>
    <line x1="3" y1="10" x2="21" y2="10"/>
  </svg>
);
const IconClock = () => (
  <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
    <circle cx="12" cy="12" r="10"/><path d="M12 8v4l3 3"/>
  </svg>
);
const IconClose = () => (
  <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
    <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
  </svg>
);
const IconCheck = () => (
  <svg width="40" height="40" fill="none" stroke="#e86414" strokeWidth="2.5" viewBox="0 0 24 24">
    <circle cx="12" cy="12" r="10" stroke="rgba(232,100,20,0.3)"/>
    <polyline points="8 12 11 15 16 9"/>
  </svg>
);
const IconFilter = () => (
  <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
    <line x1="4" y1="6" x2="20" y2="6"/>
    <line x1="8" y1="12" x2="16" y2="12"/>
    <line x1="11" y1="18" x2="13" y2="18"/>
  </svg>
);

const navIcons = {
  grid: <IconGrid />, card: <IconCard />, payment: <IconPayment />,
  list: <IconList />, dumbbell: <IconDumbbell />, user: <IconUser />,
};

// ─────────────────────────────────────────
// STAR RATING
// ─────────────────────────────────────────
function StarRating({ rating }) {
  return (
    <div className="bt-stars">
      {[1,2,3,4,5].map((i) => (
        <IconStar key={i} filled={i <= Math.round(rating)} />
      ))}
    </div>
  );
}

// ─────────────────────────────────────────
// BOOKING MODAL
// ─────────────────────────────────────────
function BookingModal({ trainer, onClose, onConfirm }) {
  const [date, setDate]       = useState("");
  const [timeSlot, setTime]   = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState("");

  const handleConfirm = async () => {
    if (!date) { setError("Please select a date."); return; }
    if (!timeSlot) { setError("Please select a time slot."); return; }
    setError("");
    setLoading(true);

    try {
      await onConfirm({ trainer, date, timeSlot });
      setLoading(false);
      onClose();
    } catch (err) {
      setLoading(false);
      const apiMessage = err?.response?.data?.detail || err?.response?.data || err?.message || "Failed to book session. Please try again.";
      setError(apiMessage);
    }
  };

  // Min date = today
  const today = new Date().toISOString().split("T")[0];

  return (
    <div className="bt-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="bt-modal">

        {loading ? (
          <div className="bt-modal__loading">
            <div className="bt-modal__spinner"></div>
            <div className="bt-modal__loading-title">Booking Session...</div>
            <div className="bt-modal__loading-sub">
              Please wait while we confirm your booking with {trainer.name}.
            </div>
          </div>
        ) : (
          <>
            {/* Header */}
            <div className="bt-modal__header">
              <div className="bt-modal__trainer">
                <div
                  className="bt-modal__trainer-avatar"
                  style={{ background: `${trainer.color}22`, border: `2px solid ${trainer.color}55` }}
                >
                  {trainer.bg ? (
                    <img src={trainer.bg} alt={trainer.name} className="bt-modal__trainer-img" />
                  ) : (
                    <span style={{ color: trainer.color, fontWeight: 700 }}>{trainer.initials}</span>
                  )}
                </div>
                <div>
                  <div className="bt-modal__title">Book a Session</div>
                  <div className="bt-modal__subtitle">
                    <span className="bt-modal__pin"><IconPin /></span>
                    with {trainer.name}
                  </div>
                </div>
              </div>
              <button className="bt-modal__close" onClick={onClose}><IconClose /></button>
            </div>

            <div className="bt-modal__body">
              {/* Date */}
              <div className="bt-modal__field">
                <label className="bt-modal__label">
                  <IconCalendar /> Select Date
                </label>
                <input
                  type="date"
                  className={`bt-modal__date-input ${date ? "bt-modal__date-input--filled" : ""}`}
                  value={date}
                  min={today}
                  onChange={(e) => { setDate(e.target.value); setError(""); }}
                />
              </div>

              {/* Time */}
              <div className="bt-modal__field">
                <label className="bt-modal__label">
                  <IconClock /> Select Available Time
                </label>
                <div className="bt-modal__times">
                  {TIME_SLOTS.map((t) => (
                    <button
                      key={t}
                      className={`bt-modal__time ${timeSlot === t ? "bt-modal__time--active" : ""}`}
                      onClick={() => { setTime(t); setError(""); }}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              {/* Session info */}
              <div className="bt-modal__info">
                <div className="bt-modal__info-row">
                  <span className="bt-modal__info-key">Session Type</span>
                  <span className="bt-modal__info-val">Personal Training (60 min)</span>
                </div>
                <div className="bt-modal__info-row">
                  <span className="bt-modal__info-key">Rate</span>
                  <span className="bt-modal__info-val bt-modal__info-val--brand">${trainer.rate}.00</span>
                </div>
              </div>

              {error && <div className="bt-modal__error">{error}</div>}
            </div>

            {/* Footer */}
            <div className="bt-modal__footer">
              <button className="bt-modal__cancel" onClick={onClose}>Cancel</button>
              <button className="bt-modal__confirm" onClick={handleConfirm}>
                Confirm Booking
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────
// TRAINER CARD
// ─────────────────────────────────────────
function TrainerCard({ trainer, onBook }) {
  return (
    <div className={`bt-card ${!trainer.available ? "bt-card--unavailable" : ""}`}>
      {/* Years badge */}
      <div className="bt-card__years">{trainer.years} Years</div>

      {/* Image */}
      <div className="bt-card__img-wrap">
        {trainer.bg ? (
          <img src={trainer.bg} alt={trainer.name} className="bt-card__img" />
        ) : (
          <div className="bt-card__initials" style={{ color: trainer.color }}>
            {trainer.initials}
          </div>
        )}
        <div className="bt-card__img-overlay" />
        {!trainer.available && <div className="bt-card__unavail-badge">Unavailable</div>}
      </div>

      {/* Info */}
      <div className="bt-card__body">
        <div className="bt-card__name">{trainer.name}</div>
        <div className="bt-card__spec" style={{ color: trainer.color }}>
          {trainer.specialty.toUpperCase()}
        </div>

        <div className="bt-card__rating" style={{ marginTop: "8px" }}>
          <span className="bt-card__rate" style={{ color: trainer.color, fontWeight: 600, fontSize: "14px" }}>
            {formatCurrency(trainer.rate)}/hour
          </span>
          <span className="bt-card__exp" style={{ marginLeft: "12px", fontSize: "13px", color: "#999" }}>
            {trainer.years} years exp.
          </span>
        </div>

        <button
          className="bt-card__btn"
          onClick={() => trainer.available && onBook(trainer)}
          disabled={!trainer.available}
          style={trainer.available ? { background: trainer.color, boxShadow: `0 4px 18px ${trainer.color}55` } : {}}
        >
          {trainer.available ? `Book Session — ${formatCurrency(trainer.rate) }/hr` : "Unavailable"}
        </button>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────
// MAIN PAGE
// ─────────────────────────────────────────
export default function BookTrainer() {
  const navigate = useNavigate();
  const location = useLocation();

  const [search, setSearch]       = useState("");
  const [activeTag, setActiveTag] = useState("All Trainers");
  const [planFilter, setPlanFilter] = useState("All Plans");
  const [booking, setBooking]     = useState(null);     // trainer being booked
  const [toast, setToast]         = useState(null);
  const [trainers, setTrainers]   = useState([]);
  const [sessions, setSessions]   = useState([]);
  const [member, setMember]       = useState(null);
  const [loading, setLoading]     = useState(true);
  const [error, setError]         = useState("");

  const isActive = (r) => location.pathname === r;

  const normalizeTrainer = (t) => {
    const fullName = t.full_name || `${t.first_name || ""} ${t.last_name || ""}`.trim() || "Trainer";
    const specialty = t.specialty || "General Fitness";
    const color = getTrainerColor(t.id);
    const initials = fullName.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase();

    return {
      id: t.id,
      name: fullName,
      specialty,
      rate: Number(t.rate ?? 50),
      years: t.experience_years ?? 5,
      available: t.is_available ?? true,
      bio: t.bio ?? "Professional trainer available for members.",
      color,
      initials,
      bg: t.image_url ?? "", // Only use real image URLs
    };
  };

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      setError("");
      try {
        const memberResp = await memberAPI.getMe();
        setMember(memberResp.data);

        const trainersResp = await trainerAPI.getAll();
        const apiTrainers = (trainersResp.data?.results || []).map(normalizeTrainer);
        if (apiTrainers.length > 0) {
          setTrainers(apiTrainers);
        } else {
          setTrainers([]);
          setError("No trainers available. Please add trainers to the backend or run populate_data.py.");
        }

        if (memberResp.data?.id) {
          const sessionsResp = await trainerSessionAPI.getByMember(memberResp.data.id);
          setSessions(sessionsResp.data?.results || []);

          const planName = memberResp.data?.membership_plan?.name || "";
          if (planName.toLowerCase().includes("year")) setPlanFilter("Yearly");
          else if (planName.toLowerCase().includes("month")) setPlanFilter("Monthly");
        }
      } catch (err) {
        console.error(err);
        setError("Unable to load trainer details.");
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  const filtered = useMemo(() => {
    return trainers.filter((t) => {
      const matchTag    = activeTag === "All Trainers" || t.specialty?.includes(activeTag) || t.tags?.includes(activeTag);
      const matchSearch = t.name?.toLowerCase().includes(search.toLowerCase()) ||
                          t.specialty?.toLowerCase().includes(search.toLowerCase());
      const matchPlan   = planFilter === "All Plans" || t.availablePlans?.includes(planFilter.toLowerCase());
      return matchTag && matchSearch && matchPlan;
    });
  }, [trainers, search, activeTag, planFilter]);

  const handleConfirm = async ({ trainer, date, timeSlot }) => {
    if (!member) {
      throw new Error("Unable to identify member. Please log in again.");
    }

    // Convert 12-hour time to 24-hour format
    const convertTo24Hour = (time12h) => {
      const [time, modifier] = time12h.split(' ');
      let [hours, minutes] = time.split(':').map(Number);
      if (modifier === 'PM' && hours !== 12) {
        hours += 12;
      } else if (modifier === 'AM' && hours === 12) {
        hours = 0;
      }
      return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
    };

    const startTime24 = convertTo24Hour(timeSlot);
    const [hours, minutes] = startTime24.split(':').map(Number);
    const endHours = hours + 1;
    const endTime24 = `${endHours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;

    await trainerSessionAPI.create({
      member: member.id,
      trainer: trainer.id,
      session_date: date,
      session_start_time: startTime24,
      session_end_time: endTime24,
      status: 'scheduled',
    });

    const sessionsResp = await trainerSessionAPI.getByMember(member.id);
    setSessions(sessionsResp.data?.results || []);
    setToast(`✓ Session booked with ${trainer.name} on ${new Date(date + "T00:00:00").toLocaleDateString("en-US",{month:"short",day:"numeric"})} at ${timeSlot}`);
    setTimeout(() => setToast(null), 4000);
  };

  return (
    <div className="bt-root">

      {/* ══════════ SIDEBAR ══════════ */}
      <aside className="bt-sidebar">
        <div className="bt-sidebar__brand">
          <div className="bt-sidebar__brand-icon"><IconDumbbellBrand /></div>
          <div className="bt-sidebar__brand-name">FitTrack</div>
        </div>

        <div className="bt-sidebar__label">Navigation</div>

        <ul className="bt-sidebar__menu">
          {navItems.map((item) => (
            <li
              key={item.route}
              className={isActive(item.route) ? "active" : ""}
              onClick={() => navigate(item.route)}
            >
              <span className="bt-sidebar__icon">{navIcons[item.icon]}</span>
              {item.label}
              {isActive(item.route) && <span className="bt-sidebar__dot" />}
            </li>
          ))}
        </ul>

        <div className="bt-sidebar__bottom">
          <ul className="bt-sidebar__menu">
            <li onClick={() => navigate("/login")}>
              <span className="bt-sidebar__icon"><IconLogout /></span>
              Logout
            </li>
          </ul>
        </div>
      </aside>

      {/* ══════════ MAIN ══════════ */}
      <main className="bt-main">

        {/* TOPBAR */}
        <header className="bt-topbar">
          <div className="bt-topbar__title">Book Trainer</div>
          <div className="bt-topbar__right">
            <NotificationBell memberId={member?.id} />
            <div className="bt-profile">
              <div className="bt-profile__avatar">{member?.user?.first_name?.[0] || 'M'}{member?.user?.last_name?.[0] || ''}</div>
              <span className="bt-profile__name">{member ? `${member.user.first_name || ''} ${member.user.last_name || ''}`.trim() : 'Member'}</span>
              <div className="bt-profile__globe">🌐</div>
            </div>
          </div>
        </header>

        {/* CONTENT */}
        <div className="bt-content">

          {/* PAGE HEADER */}
          <div className="bt-page-header">
            <div>
              <h1 className="bt-page-title">Personal Trainers</h1>
              <p className="bt-page-sub">Find the perfect expert to reach your fitness goals faster.</p>
              {sessions.length > 0 ? (
                <div className="bt-upcoming-session">
                  <strong>Next Session:</strong> {new Date(sessions[0].session_date).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })} at {sessions[0].session_start_time} with {sessions[0].trainer_name || "Your Trainer"}
                </div>
              ) : (
                <div className="bt-upcoming-session bt-upcoming-session--empty">No trainer sessions booked yet.</div>
              )}
            </div>
            <div className="bt-header-controls">
              <div className="bt-search">
                <IconSearch />
                <input
                  type="text"
                  placeholder="Search by name or specialization..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
              <div className="bt-plan-filter">
                <label>
                  Membership:
                  <select value={planFilter} onChange={(e) => setPlanFilter(e.target.value)}>
                    {PLAN_FILTERS.map((option) => (
                      <option key={option} value={option}>{option}</option>
                    ))}
                  </select>
                </label>
              </div>
              <button className="bt-filter-btn">
                <IconFilter /> Filters
              </button>
            </div>
          </div>

          {/* SPECIALTY TABS */}
          <div className="bt-tabs">
            {SPECIALTY_TAGS.map((tag) => (
              <button
                key={tag}
                className={`bt-tab ${activeTag === tag ? "bt-tab--active" : ""}`}
                onClick={() => { setActiveTag(tag); }}
              >
                {tag}
              </button>
            ))}
          </div>

          {/* TRAINER GRID */}
          {filtered.length === 0 ? (
            <div className="bt-empty">No trainers found matching your search.</div>
          ) : (
            <div className="bt-grid">
              {filtered.map((t) => (
                <TrainerCard key={t.id} trainer={t} onBook={setBooking} />
              ))}
            </div>
          )}

        </div>

        <footer className="bt-footer">
          <span>© 2026 FitPanel Gym Automation. All rights reserved.</span>
        </footer>
      </main>

      {/* BOOKING MODAL */}
      {booking && (
        <BookingModal
          trainer={booking}
          onClose={() => setBooking(null)}
          onConfirm={handleConfirm}
        />
      )}

      {/* TOAST */}
      {toast && <div className="bt-toast">{toast}</div>}
    </div>
  );
}