import React, { Suspense } from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";
import DashboardIcon from "@mui/icons-material/DashboardOutlined";
import PostIcon from "@mui/icons-material/AddBusinessOutlined";
import JobsIcon from "@mui/icons-material/WorkOutline";
import StudentsIcon from "@mui/icons-material/SchoolOutlined";
import StatsIcon from "@mui/icons-material/BarChartOutlined";
import ScheduleIcon from "@mui/icons-material/CalendarMonthOutlined";
import CompaniesIcon from "@mui/icons-material/BusinessOutlined";
import AdminsIcon from "@mui/icons-material/AdminPanelSettingsOutlined";
import Sidebar from "../../Components/Sidebar";
import ErrorBoundary from "../../Components/ErrorBoundary";
import USER_TYPES from "../../constants/userTypes";

const ITEMS = [
  { to: "/admin", label: "Dashboard", Icon: DashboardIcon, also: ["/admin/guest-information"] },
  { to: "/admin/job-posting", label: "Job Posting", Icon: PostIcon },
  { to: "/admin/jobdetailsedit", label: "Edit Job Details", Icon: JobsIcon, also: ["/admin/jobapplications"] },
  { to: "/admin/studentdetails", label: "Edit Student Details", Icon: StudentsIcon, also: ["/admin/studentdetails/"] },
  { to: "/admin/statistics", label: "Placement Statistics", Icon: StatsIcon },
  { to: "/admin/schedule", label: "Schedule", Icon: ScheduleIcon },
  { to: "/admin/companies", label: "Companies", Icon: CompaniesIcon },
  { to: "/admin/admins", label: "Admins", Icon: AdminsIcon },
];

const AdminController = () => {
  const location = useLocation();
  const { user } = useSelector((state) => state.userLogin);

  // Admin pages read the token from the store; without it they crash
  if (!user || !user.token || user.userType !== USER_TYPES.ADMIN) {
    return <Navigate to="/admin-login" replace />;
  }

  return (
    <div className="adm-shell">
      <Sidebar items={ITEMS} label="Admin" account="admin" />
      <main className="adm-main">
        <ErrorBoundary resetKey={location.pathname}>
          <Suspense fallback={<p role="status">Loading…</p>}>
            <Outlet />
          </Suspense>
        </ErrorBoundary>
      </main>
    </div>
  );
};

export default AdminController;
