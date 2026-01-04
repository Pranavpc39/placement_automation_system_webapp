import axios from 'axios';
import {useCallback, useEffect, useState} from 'react'
import { Button, Form } from 'react-bootstrap'
import { useSelector } from 'react-redux';
import Message from '../../Components/Message'
import {useNavigate} from 'react-router-dom'
import AccountBoxIcon from '@mui/icons-material/AccountBox';
import HomeIcon from '@mui/icons-material/Home';
import SchoolIcon from '@mui/icons-material/School';
import UploadIcon from '@mui/icons-material/CloudUpload'
import './StudentProfile.css';
import Modal from 'react-bootstrap/Modal';
import ProfileIcon from '@mui/icons-material/AccountCircle'
import resume from '../../assets/resume/a-customised-curve-cv.pdf';
import moment from 'moment';
import StudentMyQueries from '../../Components/Grid/StudentMyQueries';
import getHostName from '../../config/getHostName';
// import profile_pic from '../../assets/profile-pics/john-doe.jpg';

export default function StudentProfile() {

  const [resumeFile, setResumeFile] = useState(null);
  const [resumeFileName,setResumeFileName] = useState('')
  const [userDetails,setUserDetails] = useState(null);
  const [profilePic, setProfilePic] = useState(null);
  const [resumeModal,setResumeModal] = useState(false);
  const [profileModal,setProfileModal] = useState(false);
  const [personalDetailsModal,setPersonalDetailsModal] = useState(false);
  const [isDrag,setIsDrag] = useState(false);
  const navigate = useNavigate()
  const userLogin = useSelector((state) => state.userLogin);

  const { student: studentData } = userLogin.user;
  const { token: studentToken } = userLogin.user;
  const config = {
    headers: {
      "Content-Type": "multipart/form-data",
      Authorization: `Bearer ${studentToken}`,
    },
  };

  const configUserDetails = {
    headers: {
      "Content-type": "application/json",
      Authorization: `Bearer ${studentToken}`,
    },
  }

  useEffect(()=>{
    if(studentData) {
      axios
      .get(`${getHostName()}/api/students/${studentData.id}`,configUserDetails)
      .then((res)=>{
        setUserDetails(res.data)
      })
      .catch((err) => {
        if (err.response.status === 401) {
          console.log(err.response);
        } else {
          console.error(err);
        }
      });  
    }
  },[studentData])
  

  const handleResumeUpload = (event) => {
    const file = event.target.files[0];
    setResumeFile(file);
    console.log("resume",resumeFile);
    setResumeFileName(file.name)
  };

  const handleResumeDragOver = (event)=>{
    event.preventDefault();
    setIsDrag(true);
  }

  const handleResumeDragLeave = (event)=>{
    setIsDrag(false);
  }

  const handleResumeDropOver = (event)=>{
    event.preventDefault();
    setIsDrag(false)
    // console.log(event.dataTransfer.files);
    const files = event.dataTransfer.files;
    if(files.length > 1){
      alert('Please select only 1 file')
    } 
    else if(files[0].type != 'application/pdf'){
      alert('Please select PDF file format');
    }
    else{
      setResumeFile(files[0]);
      setResumeFileName(files[0].name)
    }
  }

  const handleProfilePicUpload = (event) => {
    const file = event.target.files[0];
    if (file && (file instanceof Blob || file instanceof File)) {
      setProfilePic(file);
    } else {
      console.log("Invalid file");
    }
  };

  const fetchResume = async () => {
    try {
      const resumeUrlOnServer = studentData.resume
      const {data} = await axios.get(resumeUrlOnServer, {
        headers: {
          Authorization: `Bearer ${studentToken}`,
        },
        responseType: "blob"
      })
      const blob = new Blob([data], { type: 'application/pdf' });
      return blob;
    } catch (error) {
      console.log(error);
    }
  }

  useEffect(() => {
    if(studentData) {

      fetchResume()
      .then((resumeDataFile) => {
        
        setResumeFile(resumeDataFile);
        setResumeFileName("Resume");
      })
      .catch((error) => {
        console.log("Fetching resume from backend went wrong", error);
      });
    }
  }, [studentData]);

  const handleUpdateChanges = () => {
    console.log("Hi");
    if (userLogin) {
      const formData = new FormData();
      formData.append("studentId", studentData._id);
      formData.append(
        "collegeRegistrationNumber",
        studentData.collegeRegistrationNumber
      );

      formData.append("firstName", studentData.name.firstName);
      formData.append("resume", resumeFile);
      axios
        .post(`${getHostName()}/api/students/resume`, formData, config)
        .then(() => {
          // <Message>Resume uploaded successfully</Message>;
          alert("Resume uploaded successfully");
        })
        .catch((error) => {
          console.log('error catch', error)
          alert('Something went wrong')
        });
    }
  };


  const handleClick = () => {
    navigate('/student/personal-details');
  };



  return (
    <div style={{marginTop:'100px',width:'100%',padding:'20px'}}>
      {/* <div className='shadow' style={{display:'flex',justifyContent:'space-between',height:'350px',borderRadius:'10px'}}>
        <div style={{width:'50%',display:'flex',justifyContent:'space-between',alignItems:'center',padding:'20px'}}>
          <div style={{width:'40%',height:'200px',display:'flex',justifyContent:'center',alignItems:'center',borderRadius:'10px'}}>
            <div style={{height:'100%',width:'100%',display:'flex',alignItems:'center',justifyContent:'center'}}>
              {
                profilePic ?
                <img src={URL.createObjectURL(profilePic)} alt="profile" style={{height:'100%',width:'100%'}} />
                :
                <svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" fill="currentColor" className="bi bi-person-fill" viewBox="0 0 16 16">
                  <path d="M3 14s-1 0-1-1 1-4 6-4 6 3 6 4-1 1-1 1H3Zm5-6a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z"/>
                </svg>
              }
              
            </div>
          </div>
          <div style={{display:'flex',flexDirection:'column',width:'40%'}}>
            <form>
              <input onChange={handleProfilePicUpload} type='file' hidden/>
            </form>   
            <Button
              variant='primary'
              style={{backgroundColor:'white',color:'black',border:'1px solid gray',marginTop:'10px'}}
              onClick = {()=>{setProfilePic(null)}}
            >
              Delete
            </Button>
          </div>
        </div>
        <div style={{display:'flex',justifyContent:'space-around',width:'50%',alignItems:'center',height:'350px',backgroundColor:'rgb(161, 161, 215)'}}>
          {
            resumeFile?
            <embed src={URL.createObjectURL(resumeFile)} type="application/pdf" width="35%" height="300px" />
            :
            <div style={{backgroundColor:'grey',marginRight:'50px',width:'35%',height:'300px'}}></div>
          }
          <div style={{display:'flex',flexDirection:'column',width:'40%'}}>

            <label >Upload your resume</label>
            <input onChange={handleResumeUpload} type='file' />
            <Button
              variant='primary'
              style={{backgroundColor:'white',color:'black',border:'1px solid gray',marginTop:'10px'}}
              onClick={()=>{setResumeFile(null)}}
            >
              Delete
            </Button>
          </div>
        </div>
      </div> */}

      <div className='shadow' style={{width:'100%',padding:'20px',display:'flex',flexDirection:'column',alignItems:'center'}}>
        <div style={{display:'flex',flexDirection:'column',alignItems:'center',width:'100%'}}>
          <div style={{width:'100%',display:'flex',justifyContent:'space-between',alignItems:'center'}}>
            <div style={{width:'57%',display:'flex',justifyContent:'flex-end'}}>
              <div  
                onClick={()=>document.querySelector('.profile-input').click()}
                className='profile-photo shadow' style={{cursor:'pointer',height:'150px',width:'150px',borderRadius:'50%',display:'flex',justifyContent:'center',alignItems:'center'}}>
                  {
                    (profilePic)?(
                      <img style={{height:'100%',width:'100%',borderRadius:'50%'}} src={URL.createObjectURL(profilePic)} alt="profile" />
                    ):(
                      <ProfileIcon style={{color:'#4839f5',height:'80%',width:'80%'}} />
                    )
                  }
                  <input style={{height:'100%',width:'100%'}}
                    type='file' accept='image/*' className='profile-input' hidden
                    onChange={handleProfilePicUpload}
                  />
              </div>
            </div>
            <div style={{display:'flex',flexDirection:'column',width:'25%'}}>
              <Button onClick={()=>setProfileModal(true)} style={{height:'40px',backgroundColor:'#4839f5'}}>
                Preview
              </Button>
              <Button style={{height:'40px',marginTop:'10px',backgroundColor:'#4839f5'}}>
                Delete
              </Button>
            </div>
          </div>
          {/* <span style={{marginTop:'15px'}}>John Doe</span> */}
        </div>
        <div style={{width:'100%',display:'flex',alignItems:'center',justifyContent:'space-around'}}>
          <div style={{width:'80%',display:'flex',justifyContent:'flex-end',paddingRight:'10px'}}>
            <form 
              className='resume-upload'
              action="" 
              onClick={()=>document.querySelector('.resume-input').click()}
              onDragOver={handleResumeDragOver}
              onDragLeave={handleResumeDragLeave}
              onDrop={handleResumeDropOver}
              style={{cursor:'pointer',marginTop:'50px',height:'250px',width:'70%',borderStyle:'dotted',borderWidth:'1.5px',display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'space-around',flexWrap:'wrap',padding:'20px',textAlign:'center',backgroundColor:isDrag?'rgba(76, 169, 240, 0.2)':''}}>
              <p style={{fontWeight:'bold',fontSize:'1.2rem'}}>Drag & drop the file or click to upload here</p>
              {/* <div className='resume-upload-button' style={{display:'flex',height:'60px',borderStyle:'solid',borderWidth:'2px',borderColor:'#2782f1',borderRadius:'5px',width:'60%',alignItems:'center'}}>
                <div style={{width:'25%',display:'flex',justifyContent:'center',alignItems:'center',borderRightStyle:'solid',borderRightWidth:'2px',borderRightColor:'#2782f1',height:'100%'}}>
                  <UploadIcon style={{color:'inherit'}} />
                </div>
                <div style={{height:'100%',display:'flex',justifyContent:'center',alignItems:'center',width:'75%',fontWeight:'bold',color:'inherit'}}>UPLOAD FILES</div>
              </div> */}
              <UploadIcon style={{color:'#4839f5',fontSize:'100px'}} />
              {
                (resumeFile)?(
                  <p style={{overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap',width:'80%'}}>{resumeFileName}</p>
                ):(
                  <p>No file selected</p>
                )
              }
              <input 
              style={{height:'100%',width:'100%'}}
              type='file' accept='.pdf' className='resume-input' hidden 
              onChange={handleResumeUpload}
              />
            </form>
          </div>
          <div style={{display:'flex',flexDirection:'column',width:'25%'}}>
            <Button onClick={()=>{setResumeModal(true); console.log("test",resumeFile);}} style={{height:'40px',backgroundColor:'#4839f5'}}>
              Preview
            </Button>
            <Button style={{height:'40px',marginTop:'10px',backgroundColor:'#4839f5'}}>
              Delete
            </Button>
          </div>
          
        </div>
      </div>

      <Button onClick={handleUpdateChanges} style={{width:'100%',marginTop:'20px',backgroundColor:'#4839f5'}}>Update Changes</Button>
      <h3 style={{marginTop:'20px'}}>My Profile</h3>
      <div style={{marginTop:'20px', width:'100%',display:'flex',flexWrap:'wrap',justifyContent:'space-around'}}>
          <div onClick={()=> userDetails && setPersonalDetailsModal(true)}  className='shadow' style={{padding:'0px 20px', cursor:'pointer', borderRadius:'10px',backgroundColor:'white',height:'200px',display:'flex',flexDirection:'column', justifyContent:'flex-start' ,alignItems:'center'}}>
            <AccountBoxIcon  style={{height:'150px',width:'80%',color:'#4839f5'}} />
            <div style={{fontSize:'1.2rem'}}>personal details</div>
          </div>
          <div  className='shadow' style={{padding:'0px 20px', cursor:'pointer', borderRadius:'10px',backgroundColor:'white',height:'200px',display:'flex',flexDirection:'column', justifyContent:'flex-start' ,alignItems:'center'}}>
            <HomeIcon style={{height:'150px',width:'80%',color:'#4839f5'}} />
            <div style={{fontSize:'1.2rem'}}>Address details</div>
          </div>
          <div  className='shadow' style={{padding:'0px 20px', cursor:'pointer', borderRadius:'10px',backgroundColor:'white',height:'200px',display:'flex',flexDirection:'column', justifyContent:'flex-start' ,alignItems:'center'}}>
            <SchoolIcon style={{height:'150px',width:'80%',color:'#4839f5'}} />
            <div style={{fontSize:'1.2rem'}}>Academic details</div>
          </div>
      </div>
      <Modal  show={personalDetailsModal} fullscreen={false}  onHide={() => {
          setTimeout(() => setPersonalDetailsModal(false), 0);
        }} >
          <Modal.Header closeButton>
            <Modal.Title>Personal Details</Modal.Title>
          </Modal.Header>
          {userDetails && <Modal.Body  >
            <Form style={{ padding: "20px", width: "100%" }}>
              <div style={{ display: "flex" }}>
                <Form.Group
                  
                  className="mb-3"
                  style={{ marginLeft: "10px", width: "33%" }}
                  controlId="ControlFirstName"
                >
                  <Form.Label>
                    First Name
                  </Form.Label>
                  <Form.Control
                    disabled
                    name="firstName"
                    type="text"
                    value={userDetails.name.firstName ? userDetails.name.firstName : ""}
                  />
                </Form.Group>
                <Form.Group
                  
                  className="mb-3"
                  style={{ marginLeft: "10px", width: "33%" }}
                  controlId="formBasicName"
                >
                  <Form.Label>
                    Middle Name
                  </Form.Label>
                  <Form.Control
                    disabled
                    name="middleName"
                    type="text"
                    value={userDetails.name.middleName ? userDetails.name.middleName : ""}
                  />
                </Form.Group>
                <Form.Group
                  
                  className="mb-3"
                  style={{ marginLeft: "10px", width: "34%" }}
                  controlId="formBasicName"
                >
                  <Form.Label>
                    Last Name
                  </Form.Label>
                  <Form.Control
                    disabled
                    name="lastName"
                    type="text"
                    value={userDetails.name.lastName ? userDetails.name.lastName : ""}
                  />
                </Form.Group>
              </div>
              <Form.Group
                className="mb-3"
                style={{ marginLeft: "10px", width: "99%" }}
                controlId="formBasicName"
              >
                <Form.Label>
                  Email
                </Form.Label>
                <Form.Control
                  disabled
                  name="email"
                  type="text"
                  value={userDetails.email}
                />
              </Form.Group>
              <Form.Group
                className="mb-3"
                style={{ marginLeft: "10px", width: "99%" }}
                controlId="formBasicName"
              >
                <Form.Label>AlterName Email</Form.Label>
                <Form.Control
                  disabled
                  name="alternateEmail"
                  type="text"
                  value={userDetails.personalDetails[0].alternateEmail}
                />
              </Form.Group>
              <Form.Group
                className="mb-3"
                style={{ marginLeft: "10px", width: "99%" }}
                controlId="formBasicName"
              >
                <Form.Label>
                  Mobile Number
                </Form.Label>
                <Form.Control
                  disabled
                  name="mobileNumber"
                  type="number"
                  value={userDetails.mobileNumber}
                />
              </Form.Group>
              <div style={{ display: "flex" }}>
                <Form.Group
                  className="mb-3"
                  style={{ marginLeft: "10px", width: "60%" }}
                  controlId="formBasicName"
                >
                  <Form.Label>
                    Date of birth
                  </Form.Label>
                  <div style={{ width: "100%", display: "flex" }}>
                    <Form.Control
                      disabled
                      name="dd"
                      style={{ width: "30%" }}
                      type="number"
                      value={moment(userDetails.personalDetails[0].dateOfBirth).date()}
                    />
                    <Form.Control
                      disabled
                      name="mm"
                      style={{ width: "30%", marginLeft: "10px" }}
                      type="number"
                      value={moment(userDetails.personalDetails[0].dateOfBirth).month()}
                    />
                    <Form.Control
                    disabled
                      name="yyyy"
                      style={{ width: "40%", marginLeft: "10px" }}
                      type="number"
                      value={moment(userDetails.personalDetails[0].dateOfBirth).year()}
                    />
                  </div>
                </Form.Group>
                <Form.Group
                  className="mb-3"
                  style={{ marginLeft: "30px", width: "40%" }}
                  controlId="formBasicName"
                >
                  <Form.Label>
                    Gender
                  </Form.Label>
                  <div style={{ display: "flex", marginBottom: "20px" }}>
                    <div class="form-check">
                      <input
                        class="form-check-input"
                        type="radio"
                        name="flexRadioDefault"
                        id="flexRadioDefault1"
                        checked={userDetails.gender=='MALE' ? true : false}
                      />
                      <label class="form-check-label" for="flexRadioDefault1">
                        Male
                      </label>
                    </div>
                    <div style={{ marginLeft: "20px" }} class="form-check">
                      <input
                        class="form-check-input"
                        type="radio"
                        name="flexRadioDefault"
                        id="flexRadioDefault2"
                        checked={userDetails.gender=='FEMALE' ? true : false}
                      />
                      <label class="form-check-label" for="flexRadioDefault2">
                        Female
                      </label>
                    </div>
                  </div>
                </Form.Group>
              </div>
              <div style={{ display: "flex", width: "100%" }}>
                <Form.Group
                  className="mb-3"
                  style={{ marginLeft: "10px", width: "50%" }}
                  controlId="formBasicName"
                >
                  <Form.Label>
                    Aadhar no.
                  </Form.Label>
                  <Form.Control
                    disabled
                    name="aadharNumber"
                    type="number"
                    value={userDetails.personalDetails[0].aadharNumber}
                  />
                </Form.Group>
              </div>
              <div style={{ display: "flex", width: "100%" }}>
                <Form.Group
                  className="mb-3"
                  style={{ marginLeft: "10px", width: "50%" }}
                  controlId="formBasicName"
                >
                  <Form.Label>
                    College Registration no.
                  </Form.Label>
                  <Form.Control
                    name="collegeRegistrationNumber"
                    type="text"
                    value={userDetails.collegeRegistrationNumber}
                  />
                </Form.Group>
                <Form.Group
                  className="mb-3"
                  style={{ marginLeft: "10px", width: "50%" }}
                  controlId="formBasicName"
                >
                  <Form.Label>
                    PRN no.
                  </Form.Label>
                  <Form.Control
                    name="prnNumber"
                    type="text"
                    value={userDetails.personalDetails[0].prnNumber}
                  />
                </Form.Group>
              </div>
              <div style={{ display: "flex", width: "100%" }}>
                <Form.Group
                  className="mb-3"
                  style={{ marginLeft: "10px", width: "50%" }}
                  controlId="formBasicName"
                >
                  <Form.Label>
                    Branch
                  </Form.Label>
                  <Form.Select
                    name="branch"
                  >
                    <option  value={userDetails.academicDetails[0].branch}>{userDetails.academicDetails[0].branch}</option>
                  </Form.Select>
                </Form.Group>
                <Form.Group
                  className="mb-3"
                  style={{ marginLeft: "10px", width: "50%" }}
                  controlId="formBasicName"
                >
                  <Form.Label>
                    Current Year
                  </Form.Label>
                  <Form.Select
                    name="currentYear"
                  >
                    <option value={userDetails.currentYear}>{userDetails.currentYear}</option>
                  </Form.Select>
                </Form.Group>
              </div>
              <div style={{ display: "flex", width: "100%" }}>
                <Form.Group
                  className="mb-3"
                  style={{ marginLeft: "10px", width: "50%" }}
                  controlId="formBasicName"
                >
                  <Form.Label>
                    Division
                  </Form.Label>
                  <Form.Control
                    disabled
                    name="division"
                    type="number"
                    value={userDetails.division}
                  />
                </Form.Group>
                <Form.Group
                  className="mb-3"
                  style={{ marginLeft: "10px", width: "50%" }}
                  controlId="formBasicName"
                >
                  <Form.Label>
                    Roll no.
                  </Form.Label>
                  <Form.Control
                    disabled
                    name="rollNumber"
                    type="number"
                    value={userDetails.rollNumber}
                  />
                </Form.Group>
              </div>
            </Form>
          </Modal.Body>}
        </Modal>
      <Modal show={resumeModal} fullscreen={false} onHide={() => {
          setTimeout(() => setResumeModal(false), 0);
        }} >
          <Modal.Header closeButton>
            <Modal.Title>Resume</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            {
              (resumeFile)?(
                <div style={{height:'80vh',width:'400px',display:'flex',alignItems:'center'}}>
                  <embed src={URL.createObjectURL(resumeFile)} type="application/pdf" width="400px" height="100%" />
                </div>
              ):(
                <div>
                  No file selected
                </div>
              )
            }
          </Modal.Body>
        </Modal>
        <Modal show={profileModal} fullscreen={false} onHide={() => {
          setTimeout(() => setProfileModal(false), 0);
        }} >
          <Modal.Header closeButton>
            <Modal.Title>Profile Pic</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            {
              (profilePic)?(
                <div style={{height:'500px',width:'500px',display:'flex',alignItems:'center',justifyContent:'center'}}>
                  <img style={{width:'300px',height:'300px'}} src={URL.createObjectURL(profilePic)} alt="profile" />
                </div>
              ):(
                <div>
                  No file selected
                </div>
              )
            }
          </Modal.Body>
        </Modal>
        <StudentMyQueries />
    </div>
  )
}

