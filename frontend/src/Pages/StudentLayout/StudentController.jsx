import React, { useEffect } from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "../../Components/Sidebar";
import Naviagationbar from "../../Components/Naviagationbar";
import { useDispatch } from "react-redux";
import { loginStudentsAction } from "../../store/userLoginSlice";

const StudentController = () => {
  const dispatch = useDispatch();

  // Replinishing redux store when user refreshed
  useEffect(() => {
    const studentToken = JSON.parse(localStorage.getItem('userLogin')).token
    dispatch(loginStudentsAction({token: studentToken}))
  }, [])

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
          <Outlet />
        </div>
      </div>
    </div>
  );
};

export default StudentController;
