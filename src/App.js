import React from "react";
import { Routes, Route, Navigate, useNavigate, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";

import LandingPage       from "./components/pages/Home/LandingPage";
import Login             from "./components/pages/Auth/Login";
import Register          from "./components/pages/Auth/Register";
import ForgotPassword    from "./components/pages/Auth/ForgotPassword";
import ResetPassword     from "./components/pages/Auth/ResetPassword";
import AdminDashboard    from "./components/pages/Admin/AdminDashboard";
import ManageMembers     from "./components/pages/Member/ManageMembers";
import MembershipPlan    from "./components/pages/Member/MembershipPlan";
import Trainer           from "./components/pages/Trainer/Trainer";
import AttendanceReport  from "./components/pages/Attendance/AttendanceReport";
import MemberDashboard   from "./components/pages/Member/MemberDashboard";
import MyMembership      from "./components/pages/Member/MyMembership";
import PaymentHistory    from "./components/pages/payment/Paymenthistory";
import Attendancehistory from "./components/pages/Attendance/Attendancehistory";
import BookTrainer       from "./components/pages/Trainer/BookTrainer";
import MemberProfile     from "./components/pages/Member/MemberProfile";
import Adminsettings     from "./components/pages/Admin/Adminsettings";


const getCurrentUser = () => {
  try {
    const user = JSON.parse(localStorage.getItem("user"));
    return user || null;
  } catch {
    return null;
  }
};

const requireAdmin = (component) => {
  const user = getCurrentUser();
  if (!user || String(user.role).toLowerCase() !== "admin") {
    return <Navigate to="/login" replace />;
  }
  return component;
};

const requireMember = (component) => {
  const user = getCurrentUser();
  if (!user || String(user.role).toLowerCase() !== "member") {
    return <Navigate to="/login" replace />;
  }
  return component;
};

function MembershipPlanPage() {
  const navigate = useNavigate();
  return (
    <MembershipPlan
      onClose={() => navigate("/admin/dashboard")}
      onSave={(data) => {
        console.log("Saved plan:", data);
        navigate("/admin/dashboard");
      }}
    />
  );
}

export default function App() {
  const location = useLocation();

  const withPageTransition = (component) => (
    <motion.div
      className="route-transition"
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.26, ease: "easeOut" }}
    >
      {component}
    </motion.div>
  );

  return (
    <AnimatePresence mode="wait" initial={false}>
      <Routes location={location} key={location.pathname}>

      {/* ── Public ── */}
      <Route path="/"         element={withPageTransition(<LandingPage />)} />
      <Route path="/login"    element={withPageTransition(<Login />)} />
      <Route path="/register" element={withPageTransition(<Register />)} />
      <Route path="/forgot-password" element={withPageTransition(<ForgotPassword />)} />
      <Route path="/reset-password" element={withPageTransition(<ResetPassword />)} />

      {/* ── Dashboard ── */}
      <Route path="/admin/dashboard"  element={withPageTransition(requireAdmin(<AdminDashboard />))} />
      <Route path="/dashboard"        element={withPageTransition(requireAdmin(<AdminDashboard />))} />
      <Route path="/member/dashboard" element={withPageTransition(requireMember(<MemberDashboard />))} />

      {/* ── Admin Pages ── */}
      <Route path="/members"        element={withPageTransition(requireAdmin(<ManageMembers />))} />
      <Route path="/membershipplan" element={withPageTransition(requireAdmin(<MembershipPlanPage />))} />
      <Route path="/trainer"        element={withPageTransition(requireAdmin(<Trainer />))} />
      <Route path="/attendance"     element={withPageTransition(requireAdmin(<AttendanceReport />))} />
      <Route path="/admin/settings" element={withPageTransition(requireAdmin(<Adminsettings />))} />

      {/* ── Member Pages ── */}
      <Route path="/member/membership" element={withPageTransition(<MyMembership />)} />
      <Route path="/member/payments"   element={withPageTransition(<PaymentHistory />)} />
      <Route path="/member/attendance" element={withPageTransition(<Attendancehistory />)} />
      <Route path="/member/trainer"    element={withPageTransition(<BookTrainer />)} />
      <Route path="/member/profile"    element={withPageTransition(<MemberProfile />)} />

      </Routes>
    </AnimatePresence>
  );
}