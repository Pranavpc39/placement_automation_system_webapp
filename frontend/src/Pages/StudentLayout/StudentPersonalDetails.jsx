import React ,{useState,useEffect} from 'react'
import { useSelector } from 'react-redux';
import Form from "react-bootstrap/Form";
import Loader from '../../Components/Loader';
import axios from 'axios'



export default function StudentPersonalDetails() {
  
  const [isLoading, setIsLoading] = useState(true);
  const [data, setData] = useState({
    name: {
      firstName: "",
      middleName: "",
      lastName: "",
    },
    email: "",
    mobileNumber: "",
    gender: "",
    collegeRegistrationNumber: "",
    prnNumber: "",
    branch: "",
    currentYear: 1,
    division: 1,
    rollNumber: 1,
    dateOfBirth: {
      dd: 0,
      mm: 0,
      yyyy: 0,
    },
    alternateEmail: "",
    aadharNumber: 0,
    panNumber: "",
  });

  const [studentPersonalDetails, setStudentPersonalDetails] = useState({
    dateOfBirth: {
      dd: 0,
      mm: 0,
      yyyy: 0,
    },
    alternateEmail: "",
    aadharNumber: 0,
    panNumber: "",
  })

  const userLogin = useSelector((state) => state.userLogin);
  const { token: studentToken } = userLogin.user;
  const {student: studentData} = userLogin.user;
  


  useEffect(() => {
    // set loading to true before fetching the data
    // The student record arrives asynchronously after a page refresh, so wait for it
    if (!studentData) {
      setIsLoading(true);
      return;
    }
    setData(studentData);
    setIsLoading(false);
  }, [studentData]);

  useEffect(()=>{
    const config = {
      headers:{
        Authorization: `Bearer ${studentToken}`,
      }
    }



  },[])


  return isLoading ?
  (
    <Loader/>
  )
  
  :(
    <div
        style={{
          display: "flex",
          alignItems: "center",
          flexDirection: "column",
        }}
      >
        <div style={{ width: "80%", display: "flex", marginTop: "30px" }}>
          <h4>Personal Details</h4>
        </div>

        {/* <br/> */}
        <div
          style={{ padding: "20px", width: "80%", marginTop: "20px" }}
          className="shadow p-3 mb-5 bg-white rounded"
        >
          <Form style={{ padding: "20px", width: "100%" }}>
            <div style={{ display: "flex" }}>
              <Form.Group
                className="mb-3"
                style={{ marginLeft: "10px", width: "33%" }}
                controlId="ControlFirstName"
              >
                <Form.Label>
                  First Name<span style={{ color: "red" }}>*</span>
                </Form.Label>
                <Form.Control
                  name="firstName"
                  type="text"
                  placeholder="First Name"
                  readOnly
                  value={data.name?.firstName}
                />
              </Form.Group>
              <Form.Group
                className="mb-3"
                style={{ marginLeft: "10px", width: "33%" }}
                controlId="formBasicName"
              >
                <Form.Label>
                  Middle Name<span style={{ color: "red" }}>*</span>
                </Form.Label>
                <Form.Control
                  name="middleName"
                  type="text"
                  placeholder="Middle Name"
                  readOnly
                  value={data.name?.middleName}
                />
              </Form.Group>
              <Form.Group
                className="mb-3"
                style={{ marginLeft: "10px", width: "34%" }}
                controlId="formBasicName"
              >
                <Form.Label>
                  Last Name<span style={{ color: "red" }}>*</span>
                </Form.Label>
                <Form.Control
                  name="lastName"
                  type="text"
                  placeholder="Last Name"
                  readOnly
                  value={data.name?.lastName}
                />
              </Form.Group>
            </div>
            <Form.Group
              className="mb-3"
              style={{ marginLeft: "10px", width: "99%" }}
              controlId="formBasicName"
            >
              <Form.Label>
                Email<span style={{ color: "red" }}>*</span>
              </Form.Label>
              <Form.Control
                name="email"
                type="text"
                placeholder="Email address"
                readOnly
                value={data.email}
              />
            </Form.Group>
            <Form.Group
              className="mb-3"
              style={{ marginLeft: "10px", width: "99%" }}
              controlId="formBasicName"
            >
              <Form.Label>Alternate email</Form.Label>
              <Form.Control
                name="alternateEmail"
                type="text"
                placeholder="Alternate email address"
                readOnly
                value={studentPersonalDetails.alternateEmail}
              />
            </Form.Group>
            <Form.Group
              className="mb-3"
              style={{ marginLeft: "10px", width: "99%" }}
              controlId="formBasicName"
            >
              <Form.Label>
                Whatsapp mobile no.<span style={{ color: "red" }}>*</span>
              </Form.Label>
              <Form.Control
                name="mobileNumber"
                type="number"
                placeholder="Whatsapp mobile no."
                readOnly
                value={data.mobileNumber}
              />
            </Form.Group>
            <div style={{ display: "flex" }}>
              <Form.Group
                className="mb-3"
                style={{ marginLeft: "10px", width: "50%" }}
                controlId="formBasicName"
              >
                <Form.Label>
                  Date of birth<span style={{ color: "red" }}>*</span>
                </Form.Label>
                <div style={{ width: "100%", display: "flex" }}>
                  <Form.Control
                    name="dd"
                    style={{ width: "32%" }}
                    type="number"
                    placeholder="DD"
                    readOnly
                    value={new Date(studentPersonalDetails.dateOfBirth).getDate()}
                  />
                  <Form.Control
                    name="mm"
                    style={{ width: "32%", marginLeft: "10px" }}
                    type="number"
                    placeholder="MM"
                    readOnly
                    value={new Date(studentPersonalDetails.dateOfBirth).getMonth() + 1}
                  />
                  <Form.Control
                    name="yyyy"
                    style={{ width: "32%", marginLeft: "10px" }}
                    type="number"
                    placeholder="YYYY"
                    readOnly
                    value={new Date(studentPersonalDetails.dateOfBirth).getFullYear()}
                  />
                </div>
              </Form.Group>
              <Form.Group
                className="mb-3"
                style={{ marginLeft: "30px", width: "50%" }}
                controlId="formBasicName"
              >
                <Form.Label>
                  Gender<span style={{ color: "red" }}>*</span>
                </Form.Label>
                <div style={{ display: "flex", marginBottom: "20px" }}>
                  <div className="form-check">
                    <input
                      className="form-check-input"
                      type="radio"
                      name="flexRadioDefault"
                      id="flexRadioDefault1"
                      readOnly
                      checked={data.gender === "MALE"}
                    />
                    <label
                      className="form-check-label"
                      htmlFor="flexRadioDefault1"
                    >
                      Male
                    </label>
                  </div>
                  <div style={{ marginLeft: "20px" }} className="form-check">
                    <input
                      className="form-check-input"
                      type="radio"
                      name="flexRadioDefault"
                      id="flexRadioDefault2"
                      readOnly
                      checked={data.gender === "FEMALE"}
                    />
                    <label
                      className="form-check-label"
                      htmlFor="flexRadioDefault2"
                    >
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
                  Aadhar no.<span style={{ color: "red" }}>*</span>
                </Form.Label>
                <Form.Control
                  name="aadharNumber"
                  type="number"
                  placeholder="Aadhar no."
                  readOnly
                  value={studentPersonalDetails.aadharNumber}
                />
              </Form.Group>
              <Form.Group
                className="mb-3"
                style={{ marginLeft: "10px", width: "50%" }}
                controlId="formBasicName"
              >
                <Form.Label>
                  PAN card no.<span style={{ color: "red" }}>*</span>
                </Form.Label>
                <Form.Control
                  name="panNumber"
                  type="text"
                  placeholder="PAN card no."
                  readOnly
                  value={studentPersonalDetails.panNumber}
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
                  <span style={{ color: "red" }}>*</span>
                </Form.Label>
                <Form.Control
                  name="collegeRegistrationNumber"
                  type="text"
                  placeholder="Registration no."
                  readOnly
                  value={data.collegeRegistrationNumber}
                />
              </Form.Group>
              <Form.Group
                className="mb-3"
                style={{ marginLeft: "10px", width: "50%" }}
                controlId="formBasicName"
              >
                <Form.Label>
                  PRN no.<span style={{ color: "red" }}>*</span>
                </Form.Label>
                <Form.Control
                  name="prnNumber"
                  type="text"
                  placeholder="PRN no."
                  readOnly
                  value={data.prnNumber}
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
                  Branch<span style={{ color: "red" }}>*</span>
                </Form.Label>
                <Form.Select
                  name="branch"
                  readOnly
                  disabled
                  value={data.academicDetails?.[0]?.branch ?? ""}
                >
                  <option> -- Select Branch -- </option>
                  <option value="COMP">COMP</option>
                  <option value="IT">IT</option>
                  <option value="ENTC">ENTC</option>
                  <option value="MECH">MECH</option>
                  <option value="ELE">ELE</option>
                  <option value="CIVIL">CIVIL</option>
                </Form.Select>
              </Form.Group>
              <Form.Group
                className="mb-3"
                style={{ marginLeft: "10px", width: "50%" }}
                controlId="formBasicName"
              >
                <Form.Label>
                  Current Year<span style={{ color: "red" }}>*</span>
                </Form.Label>
                <Form.Select
                  name="currentYear"
                  value={data.currentYear}
                  readOnly
                  disabled
                >
                  <option> -- Select class -- </option>
                  <option value="3">Third Year</option>
                  <option value="4">Fourth Year</option>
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
                  Division<span style={{ color: "red" }}>*</span>
                </Form.Label>
                <Form.Control
                  name="division"
                  type="number"
                  placeholder="Division"
                  readOnly
                  value={data.division}
                />
              </Form.Group>
              <Form.Group
                className="mb-3"
                style={{ marginLeft: "10px", width: "50%" }}
                controlId="formBasicName"
              >
                <Form.Label>
                  Roll no.<span style={{ color: "red" }}>*</span>
                </Form.Label>
                <Form.Control
                  name="rollNumber"
                  type="number"
                  placeholder="Roll no."
                  readOnly
                  value={data.rollNumber}
                />
              </Form.Group>
            </div>
          </Form>
        </div>
      </div>
  )
}
