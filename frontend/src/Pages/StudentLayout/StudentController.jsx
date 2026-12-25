import React, { Suspense, useEffect } from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import DashboardIcon from "@mui/icons-material/DashboardOutlined";
import CompaniesIcon from "@mui/icons-material/BusinessOutlined";
import ApplicationsIcon from "@mui/icons-material/AssignmentOutlined";
import ScheduleIcon from "@mui/icons-material/CalendarMonthOutlined";
import StatsIcon from "@mui/icons-material/BarChartOutlined";
import Sidebar from "../../Components/Sidebar";
import Loader from "../../Components/Loader";
import ErrorBoundary from "../../Components/ErrorBoundary";
import { useDispatch, useSelector } from "react-redux";
import { loginStudentsAction } from "../../store/userLoginSlice";
import USER_TYPES from "../../constants/userTypes";
import STATUSES from "../../constants/statuses";

const ITEMS = [
  { to: "/student", label: "Dashboard", Icon: DashboardIcon },
  { to: "/student/companies", label: "Company List", Icon: CompaniesIcon },
  { to: "/student/myapplications", label: "My Applications", Icon: ApplicationsIcon },
  { to: "/student/schedule", label: "Schedule", Icon: ScheduleIcon },
  { to: "/student/statistics", label: "Placement Statistics", Icon: StatsIcon },
];

const getStoredLogin = () => {
  try {
    return JSON.parse(localStorage.getItem("userLogin"));
  } catch (error) {
    return null;
  }
};

const StudentController = () => {
  const dispatch = useDispatch();
  const location = useLocation();
  const { user, status } = useSelector((state) => state.userLogin);
  const storedLogin = getStoredLogin();
  const hasStudent = Boolean(user && user.student);

  // Replenishing redux store when user refreshed
  useEffect(() => {
    if (!hasStudent && storedLogin && storedLogin.userType === USER_TYPES.STUDENT) {
      dispatch(loginStudentsAction({ token: storedLogin.token }));
    }
  }, []);

  // Not logged in as a student, or the saved session was rejected
  if (!storedLogin || storedLogin.userType !== USER_TYPES.STUDENT || (!hasStudent && status === STATUSES.ERROR)) {
    return <Navigate to="/student-login" replace />;
  }

  // Child pages read the student record from the store, so wait for it
  if (!hasStudent) {
    return <Loader />;
  }

  return (
    <div className="adm-shell theme-student">
      <Sidebar items={ITEMS} label="Student" account={user.student.name.firstName} />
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

export default StudentController;
