import React from "react";
import GuestsApprovalGrid from "../../Components/Grid/GuestsApprovalGrid";
import KanbanBoard from "../../Components/KanbanBoard";
import KanbanTemp from "../../Components/KanbanTemp";

export default function ProfileAdmin() {
  return (
    <div style={{ marginTop: "30px",display:'flex',justifyContent:'flex-start',flexDirection:'column' }}>
      <h2>Dashboard</h2>
      <h3 style={{marginLeft:'20px',marginTop:'30px'}}>Student Queries</h3>
      <div style={{ width: "100%", height: "100%", marginTop: "20px" }}>
        <KanbanBoard />
      </div>
      <h3 style={{marginLeft:'20px',marginTop:'30px'}}>Guest Approval</h3>
      <div style={{ width: "100%", height: "60vh", marginTop: "20px" }}>
        <GuestsApprovalGrid />
      </div>
    </div>
  );
}
