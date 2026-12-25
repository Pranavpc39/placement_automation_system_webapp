import React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { logoutAction } from "../store/userLoginSlice";
import USER_TYPES from "../constants/userTypes";
import "./Sidebar.css";
import "./MainNavigation.css";

// Where a signed-in user's own pages start
export const HOME_FOR = {
  [USER_TYPES.STUDENT]: "/student",
  [USER_TYPES.ADMIN]: "/admin",
  [USER_TYPES.GUEST]: "/student-information-form",
};

// Top bar of the public pages: home, login and sign up
export default function MainNavigation() {
  const user = useSelector((state) => state.userLogin.user);
  const home = user?.token && HOME_FOR[user.userType];
  // The admin login and sign-up pages keep the admin colours
  const { pathname } = useLocation();
  const isAdminPage = pathname.startsWith("/admin");
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const logout = () => {
    localStorage.removeItem("userLogin");
    dispatch(logoutAction());
    navigate("/");
  };

  return (
    <header className={isAdminPage ? "pas-public public-nav" : "pas-public theme-student public-nav"}>
      <nav aria-label="Main">
        <Link to="/" className="public-logo">
          PAS
        </Link>
        <div className="public-nav-links">
          {home === pathname ? (
            // A new student filling in their details is already on their page
            <button type="button" className="public-nav-text public-nav-button" onClick={logout}>
              Log out
            </button>
          ) : home ? (
            <Link className="btn-main" to={home}>
              Open your dashboard
            </Link>
          ) : (
            // The main button is the login of the side the visitor is on
            <>
              <Link className="public-nav-text" to={isAdminPage ? "/student-login" : "/admin-login"}>
                {isAdminPage ? "Student login" : "Admin login"}
              </Link>
              <Link className="btn-main" to={isAdminPage ? "/admin-login" : "/student-login"}>
                {isAdminPage ? "Admin login" : "Student login"}
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
