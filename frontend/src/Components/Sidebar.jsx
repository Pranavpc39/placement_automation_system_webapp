import React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import LogoutIcon from "@mui/icons-material/Logout";
import { logoutAction } from "../store/userLoginSlice";
import "./Sidebar.css";

// items: { to, label, Icon, also }. The first one is the home page, and `also`
// lists pages without their own menu entry that belong under an item.
export default function Sidebar({ items, label, account }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const path = useLocation().pathname.replace(/\/+$/, "").toLowerCase();

  const isActive = ({ to, also = [] }) =>
    path === to || also.some((prefix) => path.startsWith(prefix));

  const logout = () => {
    localStorage.removeItem("userLogin");
    dispatch(logoutAction());
    navigate("/");
  };

  return (
    <aside className="adm-sidebar">
      <Link to={items[0].to} className="adm-brand">
        PAS
      </Link>
      <nav className="adm-nav" aria-label={label}>
        {items.map((item) => (
          <Link
            key={item.to}
            to={item.to}
            className={"adm-nav-item" + (isActive(item) ? " is-active" : "")}
            aria-current={isActive(item) ? "page" : undefined}
          >
            <item.Icon fontSize="small" />
            <span>{item.label}</span>
          </Link>
        ))}
      </nav>
      <div className="adm-account">
        <span>Signed in as {account}</span>
        <button type="button" className="adm-nav-item" onClick={logout}>
          <LogoutIcon fontSize="small" />
          <span>Log out</span>
        </button>
      </div>
    </aside>
  );
}
