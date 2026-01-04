import React, { useEffect, useState } from 'react';
import axios from 'axios'
import { Button } from 'react-bootstrap';

import Amazon from "../../assets/company_logo/amazon.svg";
import BNY from "../../assets/company_logo/bny.svg";
import Google from "../../assets/company_logo/google.svg";
import Intuit from "../../assets/company_logo/intuit.svg";
import Nvidia from "../../assets/company_logo/nvidia.svg";
import Phonepe from "../../assets/company_logo/phonepe.svg";
import UBS from "../../assets/company_logo/ubs.svg";
import Microsoft from "../../assets/company_logo/microsoft.svg";
import Adobe from "../../assets/company_logo/adobe.svg";
import DefaultJobSvg from "../../assets/company_logo/job.svg";
import Abott from "../../assets/company_logo/Abbott.svg";
import Apple from "../../assets/company_logo/Apple.svg";
import Facebook from "../../assets/company_logo/Facebook.svg";
import Infosys from "../../assets/company_logo/Infosys.svg";
import Intel from "../../assets/company_logo/Intel.svg";
import Larsen from "../../assets/company_logo/Larsen & Toubro.svg";
import Netflix from "../../assets/company_logo/Netflix.svg";
import PaloAlto from "../../assets/company_logo/Palo Alto Networks.svg";
import Philips from "../../assets/company_logo/Philips.svg";
import Qualcomm from "../../assets/company_logo/Qualcomm.svg";
import Tesla from "../../assets/company_logo/Tesla.svg";
import Twitter from "../../assets/company_logo/Twitter.svg";

import "../../Components/CompanyCard.css"
import { useNavigate } from 'react-router-dom';
import getHostName from '../../config/getHostName';

const JobCard = (props) => {
  const navigate = useNavigate()
  return (
    <div
      className="company-card"
      style={{
        width: "25%",
        marginBottom: "10px",
        marginLeft: "10px",
        marginTop: "10px",
        marginRight: "30px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <Button
        className=" shadow"
        onClick={() => {
          console.log("Running naviagte");
          navigate(`../jobapplications/${props.jobId}`)}}
        style={{
          width: "100%",
          height: "3x00px",
          backgroundColor: "white",
          color: "black",
        }}
      >
        <img
          className="card-image"
          style={{ width: "100%", height: "100%",borderColor:'black',borderWidth:'1px' }}
          src={props.image}
          alt="company"
        ></img>
      </Button>
      <div style={{display:'flex',width:'100%',justifyContent:'space-between',flexDirection:'column',alignItems:'center'}}>

        <div
          style={{
            fontWeight: "bold",
            textAlign: "start",
            marginTop: "10px",
            color: "black",
            // width:'30%'
          }}
        >
          {props.name}
        </div>
        <div
        style={{
          fontWeight: "bold",
          textAlign: "start",
          marginTop: "10px",
          color: "black",
          // width:'30%',
          overflow:'hidden'
        }}
      >
        {props.jobRole}
      </div>
      </div>
    </div>
  );
};

function JobDetailsEdit() {
  const [jobs, setJobs] = useState([]);
  const companyPhotos = [
    {
      name: "Amazon",
      logo: Amazon,
    },
    {
      name: "BNY Mellon",
      logo: BNY,
    },
    {
      name: "Google",
      logo: Google,
    },
    {
      name: "Intuit",
      logo: Intuit,
    },
    {
      name: "Nvidia",
      logo: Nvidia,
    },
    {
      name: "PhonePe",
      logo: Phonepe,
    },
    {
      name: "UBS",
      logo: UBS,
    },
    {
      name: "Microsoft",
      logo: Microsoft,
    },
    {
      name: "Adobe",
      logo: Adobe,
    },
    {
      name: "Abott",
      logo: Abott,
    },
    {
      name: "Apple",
      logo: Apple,
    },
    {
      name: "Facebook",
      logo: Facebook,
    },
    {
      name: "Infosys",
      logo: Infosys,
    },
    {
      name: "Intel",
      logo: Intel,
    },
    {
      name: "Larsen & Toubro",
      logo: Larsen,
    },
    {
      name: "Netflix",
      logo: Netflix,
    },
    {
      name: "Palo Alto Networks",
      logo: PaloAlto,
    },
    {
      name: "Philips",
      logo: Philips,
    },
    {
      name: "Qualcomm",
      logo: Qualcomm,
    },
    {
      name: "Tesla",
      logo: Tesla,
    },
    {
      name: "Twitter",
      logo: Twitter,
    },
    {
      name:'Default',
      logo:DefaultJobSvg,
    }
  ];

  const getImage = (companyName) => {
    
    const index = -1;
    for(const company of companyPhotos){
      if(company.name == companyName){
        return company.logo;
      }
    }

    return companyPhotos[21].logo;

    // console.log("index",index);
    

    // if (index > 0) {return companyPhotos.at(index);
    //   // console.log("index",index);

    // console.log(companyPhotos.at(index));}
    // else return DefaultJobSvg;
  };


  useEffect(() => {
    const token = JSON.parse(localStorage.getItem("userLogin")).token;
    const config = {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    };
    axios
      .get(getHostName() + "/api/jobs", config)
      .then((res) => setJobs(res.data))
      .catch((err) => {
        if (err.response.status === 401) {
          console.log("Unauthorized");
        } else {
          console.error(err);
        }
      });
      console.log(jobs);
  }, []);

  return (
    <div style={{marginTop:'30px',width:'100%'}}>
      <h2>Job List</h2>
      <div style={{width:'100%',display:'flex',flexWrap:'wrap'}}>
        <div style={{display:'flex',marginRight:'20px',marginTop:'20px',flexWrap:'wrap'}} className="company-card-container">
          {jobs.map((job) => (
            <JobCard key={job._id} image={getImage(job.company.name)} name={job.company.name} jobRole={job.jobRole} jobId = {job._id}/>
          ))}      
        </div>
      </div>
      
    </div>
  );
}

export default JobDetailsEdit;
