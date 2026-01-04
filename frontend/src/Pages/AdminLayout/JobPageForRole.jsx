import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import StudentApplicationForJobGrid from "../../Components/Grid/StudentApplicationForJobGrid";
import axios from "axios";
import { useSelector } from "react-redux";
import AddPlacedStudentsGrid from '../../Components/Grid/PlacedStudentsGrid'
import './JobPageForRole.css';
import getHostName from "../../config/getHostName";

const JobPageForRole = () => {
  const {jobId} = useParams();
    const [tab,setTab] = useState(0);


  const userLogin = useSelector((state) => state.userLogin);
  const { token: adminToken } = userLogin.user;
  const [jobData, setJobData] = useState({
    company: {
      name: ""
    },
    jobRole: ""
  });

  useEffect(() => {
    const config = {
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${adminToken}`,
      },
    };
    axios.get(`${getHostName()}/api/jobs/${jobId}`, config).then((res) => {
      setJobData(res.data)
    })
  }, [])
  const handleClick = (tabNumber)=>{
        setTab(tabNumber);
    }

  return <>
  <h2 style={{ marginTop: "1.5rem" , marginLeft: "1.2rem"}}>Job Applicants</h2>
  <h4 style={{ marginTop: "2rem" , marginLeft: "1.2rem"}}>{jobData.company.name}: {jobData.jobRole}</h4>
  <div style={{height:'100%',width:'100%'}}>
      <div style={{marginTop:'80px',display:'flex',width:'80%',borderBottom:'1px solid gray',marginLeft:'20px'}}>
          <div className={(tab==0)?"active":"tabswitch"} onClick={()=>handleClick(0)} >Applicants</div>
          <div className={(tab==1)?"active":"tabswitch"} onClick={()=>handleClick(1)} >Placed Students</div>
      </div>
      {
          tab==0?(
              <StudentApplicationForJobGrid jobId = {jobId} company={jobData.company.name} jobRole={jobData.jobRole} />
          ):(
              <AddPlacedStudentsGrid jobId = {jobId} company={jobData.company.name} jobRole={jobData.jobRole} />
          )
      }
  </div>
  </>;
};

export default JobPageForRole;
