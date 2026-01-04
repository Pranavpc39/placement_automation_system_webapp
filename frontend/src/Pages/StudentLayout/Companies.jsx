import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";

import CompanyCard from "../../Components/CompanyCard";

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
import Loader from "../../Components/Loader";



import axios from "axios";
import getHostName from "../../config/getHostName";

export default function Companies() {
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
  

  const [jobs, setJobs] = useState([]);
  const [isLoding,setIsLoading] = useState(true);
  // const [student, setStudent] = useState(null);
  const [eligibility, setEligibility] = useState(null);
  const userLogin = useSelector((state) => state.userLogin);
  const { student: studentData } = userLogin.user;
  // console.log(studentData);
  const calculateEligibility = async () => {
    try {
      // console.log(studentData);
      setIsLoading(true);
      let tenth = studentData.academicDetails[0].tenthPercentage;
      let twelth = studentData.academicDetails[0].twelthPercentage;
      let cgpa = studentData.academicDetails[0].cgpa;
      let branch = studentData.academicDetails[0].branch;
      let activeBacklog = studentData.academicDetails[0].activeBacklogs;
      let passiveBacklog = studentData.academicDetails[0].passiveBacklogs;
      let isPlacedDream = studentData.isPlacedDream;
      let isPlaced = studentData.isPlaced;
      let studentCompensation = studentData.compensation;

      setEligibility({
        tenth: tenth,
        twelth: twelth,
        cgpa: cgpa,
        branch: branch,
        activeBacklogs: activeBacklog,
        passiveBacklogs: passiveBacklog,
        isPlacedDream,
        isPlaced,
        studentCompensation
      });
      setIsLoading(false);
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    if(studentData){
      calculateEligibility();
    }
    // console.log("data" , eligibility);
  }, [studentData]);

  useEffect(() => {
    setIsLoading(true);
    const token = JSON.parse(localStorage.getItem("userLogin")).token;
    const config = {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    };
    // console.log(config)
    axios
      .get(getHostName() + "/api/jobs", config)
      .then((res) => {
        setJobs(res.data)
        setIsLoading(false);
      })
      .catch((err) => {
        if (err.response.status === 401) {
          console.log(err.response);
        } else {
          console.error(err);
        }
      });

      

  }, []);

  function isEligible(jobEligibility) {
    // console.log("job ", jobEligibility.branchesAllowed,eligibility.branch,jobEligibility.branchesAllowed.includes(eligibility.branch));
    if(eligibility == null) return false;
    if (
      !eligibility.isPlacedDream &&
      !(jobEligibility.compensation < 2000000 && eligibility.isPlaced) &&
      eligibility.tenth >= jobEligibility.tenth &&
      eligibility.twelth >= jobEligibility.twelth &&
      eligibility.cgpa >= jobEligibility.cgpa &&
      eligibility.activeBacklogs <= jobEligibility.activeBacklogsAllowed &&
      eligibility.passiveBacklogs <= jobEligibility.passiveBacklogsAllowed &&
      jobEligibility.branchesAllowed.includes(eligibility.branch)
    ) {
      return true;
    }

    return false;
  }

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

  return isLoding || (studentData==null)?(
    <Loader/>
  ):(
    <div style={{ marginTop: "20px" }} className="companies-page">
      <h2>Company List</h2>
      <div
        className="company-card-container"
        style={{ marginTop: "40px", width: "90%" }}
      >
        <h4>Current Drive</h4>
        <div
          style={{
            display: "flex",
            marginRight: "20px",
            marginTop: "20px",
            flexWrap: "wrap",
          }}
          className="company-card-container"
        >
          {jobs.map((job) => (
            <CompanyCard
              active={eligibility && isEligible(job.eligibility)}
              key={job._id}
              showButton={true}
              image={getImage(job.company.name)}
              name={job.company.name}
              studentId={studentData._id}
              jobId={job._id}
              job={job}
            />
          ))}
        </div>
      </div>

      {/* <div className='company-card-container' style={{marginTop:'40px',width:'90%'}}>
            <h4>Past Drive</h4>
            <div style={{display:'flex', flexWrap:'wrap' ,marginRight:'20px',marginTop:'20px',width:'100%'}} className="company-card-container">
            {jobs.map((job) => (
              <CompanyCard active={false}  key={job._id} showButton={false} image={Google} name={job.company.name} job={job} />
            ))}  
            </div>
        </div> */}
    </div>
  );
}
