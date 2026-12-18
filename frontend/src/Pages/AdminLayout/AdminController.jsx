import React from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";
import Sidebar from "../../Components/SidebarAdmin";
import Naviagationbar from "../../Components/Naviagationbar";
import ErrorBoundary from "../../Components/ErrorBoundary";
import USER_TYPES from "../../constants/userTypes";

const AdminController = () => {
  const location = useLocation();
  const { user } = useSelector((state) => state.userLogin);

  // Admin pages read the token from the store; without it they crash
  if (!user || !user.token || user.userType !== USER_TYPES.ADMIN) {
    return <Navigate to="/admin-login" replace />;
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

export default AdminController;
