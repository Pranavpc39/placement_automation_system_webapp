import React, { useEffect, useState } from "react";

import "./Sidebar.css";

import { Button } from "react-bootstrap";
import { Link } from "react-router-dom";
import { Avatar } from "@mui/material";
import JohnDoe from "../assets/profile-pics/john-doe.jpg";
import { useDispatch, useSelector } from "react-redux";
import { logoutAction } from "../store/userLoginSlice";
import { useNavigate} from "react-router-dom";

const Sidebar = () => {

  const activeTab = localStorage.getItem("activeTab") ? localStorage.getItem("activeTab") : 0
  const [active, setActive] = useState(activeTab);

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const logoutHandler = () => {
    localStorage.removeItem("userLogin");
    localStorage.removeItem("activeTab");
    dispatch(logoutAction());
    navigate('/')
  };

  useEffect(() => {
    localStorage.setItem("activeTab", active)
  }, [active])
  const userLogin = useSelector((state) => state.userLogin);
  const { student: studentData } = userLogin.user;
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
            color: "#4839f5",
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
          to="/student"
        >
          <Button
            style={{ width: "100%" }}
            onClick={() => setActive(0)}
            className={`menu--item ${active === 0 ? "active" : ""}`}
          >
            Profile
          </Button>
        </Link>
        {/* <Link style={{textDecoration:'none',color:'inherit',width:'70%'}} to="/student-information-form"><Button style={{width:'100%'}} onClick = {()=> this.setState({active:1})} className={`menu--item ${active===1 ? "active" : ""}`}>Fill Profile</Button></Link> */}
        <Link
          style={{ width: "70%", textDecoration: "none", color: "inherit" }}
          to="/student/companies"
        >
          <Button
            style={{ width: "100%" }}
            onClick={() => setActive(2)}
            className={`menu--item ${active === 2 ? "active" : ""}`}
          >
            Company List
          </Button>
        </Link>
        <Link
          style={{ width: "70%", textDecoration: "none", color: "inherit" }}
          to="/student/myapplications"
        >
          <Button
            style={{ width: "100%" }}
            onClick={() => setActive(3)}
            className={`menu--item ${active === 3 ? "active" : ""}`}
          >
            My Applications
          </Button>
        </Link>
        <Link
          style={{ width: "70%", textDecoration: "none", color: "inherit" }}
          to="/student/schedule"
        >
          <Button
            style={{ width: "100%" }}
            onClick={() => setActive(4)}
            className={`menu--item ${active === 4 ? "active" : ""}`}
          >
            Schedule
          </Button>
        </Link>
        <Link
          style={{ width: "70%", textDecoration: "none", color: "inherit" }}
          to="/student/statistics"
        >
          <Button
            style={{ width: "100%" }}
            onClick={() => setActive(5)}
            className={`menu--item ${active === 5 ? "active" : ""}`}
          >
            Placement Statistics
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
            <div style={{ marginLeft: "20px" }}>{studentData && studentData.name.firstName}</div>
          </div>
          <Button
            onClick={() => {
              setActive(-1);
              logoutHandler();
            }}
            style={{
              marginTop: "20px",
              width: "70%",
              backgroundColor: "#4839f5",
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
