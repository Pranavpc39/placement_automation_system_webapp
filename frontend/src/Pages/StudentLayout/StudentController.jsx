import React, { useEffect } from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import Sidebar from "../../Components/Sidebar";
import Naviagationbar from "../../Components/Naviagationbar";
import Loader from "../../Components/Loader";
import ErrorBoundary from "../../Components/ErrorBoundary";
import { useDispatch, useSelector } from "react-redux";
import { loginStudentsAction } from "../../store/userLoginSlice";
import USER_TYPES from "../../constants/userTypes";
import STATUSES from "../../constants/statuses";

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
    <div style={{ display: "flex", justifyContent: "space-between" }}>
      <div>
        <Sidebar />
      </div>
      <div style={{ width: "80%", display: "flex", flexDirection: "column" }}>
        <div style={{ width: "100%" }}>
          <Naviagationbar />
        </div>
        <div style={{ marginLeft: "50px" }}>
          <ErrorBoundary resetKey={location.pathname}>
            <Outlet />
          </ErrorBoundary>
        </div>
      </div>
    </div>
  );
};

export default StudentController;
