import React, { useState } from "react";
import Nav from "react-bootstrap/Nav";
import Navbar from "react-bootstrap/Navbar";
import "./Navigationbar.css";
import BellImg from "../assets/bell.svg";
import ContactImg from "../assets/contact.svg";
import ChatImg from "../assets/chat.svg";
import { IconButton } from "@mui/material";
import Close from "@mui/icons-material/Close";
import { Form } from "react-bootstrap";
import Send from "@mui/icons-material/Send";
import axios from "axios";
import { useSelector } from "react-redux";
import getHostName from "../config/getHostName";

export default function Naviagationbar() {
  const [chatMenu, setChatMenu] = useState(false);
  const [queryDetails, setQueryDetails] = useState({
    title: "",
    description: "",
  });

  const userLogin = useSelector((state) => state.userLogin);
  const { token: studentToken } = userLogin.user;
  const config = {
    headers: {
      "Content-type": "application/json",
      Authorization: `Bearer ${studentToken}`,
    },
  };

  function handleChatClick() {
    setChatMenu(true);
  }

  const handleQuerySubmit = (event) => {
    event.preventDefault();
    console.log({ config });
    const payload = {
      ...queryDetails,
      studentId: userLogin.user.student.id,
    };
    axios
      .post(getHostName() + "/api/studentQuery", payload, config)
      .then((res) => {
        alert("Successfull: ", res.data);
        console.log(res);
        setChatMenu(false)
      })
      .catch((err) => {
        alert(`Error: ${err.response.data.message}`);
        console.log(err);
      });
  };

  const handleQueryChange = (event) => {
    setQueryDetails((prevState) => {
      return {
        ...prevState,
        [event.target.name]: event.target.value,
      };
    });
  };

  return (
    <div>
      {chatMenu ? (
        <div
          className="chatMenu"
          style={{
            height: "100vh",
            width: "100vw",
            backgroundColor: "rgb(0,0,0,0.3)",
            zIndex: "2000",
            position: "fixed",
          }}
        >
          <div
            style={{
              height: "100vh",
              width: "30%",
              backgroundColor: "white",
              right: "0",
              position: "fixed",
              display: "flex",
              flexDirection: "column",
            }}
          >
            <div style={{ display: "flex", justifyContent: "flex-end" }}>
              <IconButton
                onClick={() => {
                  setChatMenu(false);
                }}
              >
                <Close />
              </IconButton>
            </div>
            <Form
              style={{
                padding: "20px",
                width: "100%",
                height: "100%",
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
              }}
              onSubmit={handleQuerySubmit}
            >
              <Form.Group
                className="mb-3"
                style={{ marginLeft: "10px", width: "100%" }}
                controlId="formTitle"
              >
                <Form.Label>
                  Query Title<span style={{ color: "red" }}>*</span>
                </Form.Label>
                <Form.Control
                  name="title"
                  type="text"
                  placeholder="Title"
                  value={queryDetails.title}
                  onChange={handleQueryChange}
                />
              </Form.Group>
              <Form.Group
                className="mb-3"
                style={{ marginLeft: "10px", width: "100%" }}
                controlId="formDescription"
              >
                <Form.Label>
                  Query Description<span style={{ color: "red" }}>*</span>
                </Form.Label>
                <textarea
                  name="description"
                  className="form-control"
                  rows={10}
                  placeholder="Query Description"
                  value={queryDetails.description}
                  onChange={handleQueryChange}
                />
              </Form.Group>
              <div style={{ display: "flex", justifyContent: "flex-end" }}>
                <IconButton type="submit">
                  <Send style={{ color: "#4839f5" }} />
                </IconButton>
              </div>
            </Form>
          </div>
        </div>
      ) : (
        <Navbar
          style={{
            marginBottom: "10px",
            position: "fixed",
            right: "0",
            top: "0",
            zIndex: "1",
          }}
        >
          <div
            style={{
              margin: " 5px 20px",
              display: "flex",
              justifyContent: "space-between",
              width: "40%",
            }}
          >
            {/* <NavbarBrand style={{fontWeight:'bold',fontSize:'30px'}}>Welcome</NavbarBrand> */}
            <Nav>
              {/* <NavLink href='#'>Dashboard</NavLink>
                                <NavLink href='#'>Schedule</NavLink>
                                <NavLink href='/student-login'>Login</NavLink> */}
              {/* <div> */}
              <div
                className="nav-icons shadow"
                style={{
                  height: "40px",
                  width: "40px",
                  display: "flex",
                  justifyContent: "center",
                  alignContent: "center",
                  alignItems: "center",
                  margin: "0px 10px",
                }}
              >
                <img alt="bell" src={BellImg}></img>
              </div>
              <div
                className="nav-icons shadow"
                style={{
                  height: "40px",
                  width: "40px",
                  display: "flex",
                  justifyContent: "center",
                  alignContent: "center",
                  alignItems: "center",
                  margin: "0px 10px",
                }}
              >
                <img alt="bell" src={ContactImg}></img>
              </div>
              <div
                onClick={handleChatClick}
                className="nav-icons shadow"
                style={{
                  height: "40px",
                  width: "40px",
                  display: "flex",
                  justifyContent: "center",
                  alignContent: "center",
                  alignItems: "center",
                  margin: "0px 10px",
                }}
              >
                <img alt="bell" src={ChatImg}></img>
              </div>
              {/* </div> */}
            </Nav>
          </div>
        </Navbar>
      )}
    </div>
  );
}
