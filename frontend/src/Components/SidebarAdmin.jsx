import React, { Component, useState } from "react";

import "./SidebarAdmin.css";

import { Button } from "react-bootstrap";
import { Link, useNavigate } from "react-router-dom";
import Avatar from "@mui/material/Avatar";
import JohnDoe from "../assets/profile-pics/john-doe.jpg";
import { useDispatch } from "react-redux";
import { logoutAction } from "../store/userLoginSlice";

const Sidebar = () => {
  const [active, setActive] = useState(0);

  const dispatch = useDispatch()
  const navigate = useNavigate();

  const logoutHandler = () => {
    localStorage.removeItem("userLogin");
    localStorage.removeItem("activeTab");
    dispatch(logoutAction())
    navigate('/')
  };

  // configureAnchors({scrollDuration:1000});
  return (
    <div className="navbar-container">
      <div
        className="Header"
        style={{
          fontSize: "35px",
          height: "15%",
          color: "#4839f5",
          fontWeight: "bold",
          marginTop: "5px",
        }}
      >
        <Link
          to="/"
          style={{
            color: "#E9A630",
            fontWeight: "bold",
            textDecoration: "none",
          }}
        >
          PAS
        </Link>
      </div>
      <div
        className="side-menu"
        style={{
          height: "60%",
          color: "gray",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        <Link
          style={{
            textDecoration: "none",
            color: "inherit",
            width: "70%",
            display: "inline-block",
          }}
          to="/admin"
        >
          <Button
            style={{ width: "100%" }}
            onClick={() => setActive(0)}
            className={"menu-item" + (active === 0 ? "-active" : "")}
          >
            Dashboard
          </Button>
        </Link>
        {/* <Link style={{textDecoration:'none',color:'inherit',width:'70%'}} to="/student-information-form"><Button style={{width:'100%'}} onClick = {()=> this.setState({active:1})} className={"menu-item"+(active===0?"-active":"")}>Fill Profile</Button></Link> */}
        <Link
          style={{ width: "70%", textDecoration: "none", color: "inherit" }}
          to="/admin/job-posting"
        >
          <Button
            style={{ width: "100%" }}
            onClick={() => setActive(2)}
            className={"menu-item" + (active === 2 ? "-active" : "")}
          >
            Job Posting
          </Button>
        </Link>
        <Link
          style={{ width: "70%", textDecoration: "none", color: "inherit" }}
          to="/admin/jobdetailsedit"
        >
          <Button
            style={{ width: "100%" }}
            onClick={() => setActive(3)}
            className={"menu-item" + (active === 3 ? "-active" : "")}
          >
            Edit Job Details
          </Button>
        </Link>
        <Link
          style={{ width: "70%", textDecoration: "none", color: "inherit" }}
          to="/admin/studentdetails"
        >
          <Button
            style={{ width: "100%" }}
            onClick={() => setActive(4)}
            className={"menu-item" + (active === 4 ? "-active" : "")}
          >
            Edit Student Details
          </Button>
        </Link>
        <Link
          style={{ width: "70%", textDecoration: "none", color: "inherit" }}
          to="/admin/statistics"
        >
          <Button
            style={{ width: "100%" }}
            onClick={() => setActive(5)}
            className={"menu-item" + (active === 5 ? "-active" : "")}
          >
            Placement Statistics
          </Button>
        </Link>
        <Link
          style={{ width: "70%", textDecoration: "none", color: "inherit" }}
          to="/admin/schedule"
        >
          <Button
            style={{ width: "100%" }}
            onClick={() => setActive(6)}
            className={"menu-item" + (active === 6 ? "-active" : "")}
          >
            Schedule
          </Button>
        </Link>
      </div>
      <div
        className="profile-footer"
        style={{
          height: "25%",
          display: "flex",
          flexDirection: "column",
          width: "100%",
        }}
      >
        {/* <div style={{ fontWeight: "lighter", marginLeft: "10px" }}>profile</div> */}
        <hr />
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            width: "100%",
          }}
          className="profile"
        >
          <div style={{ display: "flex", alignItems: "center", width: "80%" }}>
            <div
              className="shadow"
              style={{
                marginLeft: "20px",
                borderRadius: "50%",
                backgroundColor: "rgb(74, 191, 191)",
              }}
            >
              <Avatar
                sx={{ width: "50px", height: "50px" }}
                src={JohnDoe}
                alt="profile"
              />
            </div>
            <div style={{ marginLeft: "20px" }}>Admin</div>
          </div>
          <Button
            onClick={() => {
              setActive(-1);
              logoutHandler();
            }}
            style={{
              marginTop: "20px",
              width: "70%",
              backgroundColor: "#E9A630",
              border: "none",
            }}
          >
            <Link style={{ textDecoration: "none", color: "white" }} to="/">
              Log Out
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
