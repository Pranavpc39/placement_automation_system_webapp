import { useState } from "react";
import { Alert, Button } from "react-bootstrap";
import "./CompanyCard.css";
import Modal from "react-bootstrap/Modal";
import axios from "axios";
import getHostName from "../config/getHostName";

export default (props) => {
  const [show, setShow] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [showAlert, setShowAlert] = useState(false);
  const applyButtonHandler = () => {
    try {
      const token = JSON.parse(localStorage.getItem("userLogin")).token;
      const config = {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      };
      const backendHostName = getHostName();
      const resourcePath = "/api/jobapplications"
      const completeUrl = backendHostName + resourcePath
      axios
        .post(
          completeUrl,
          { studentId: props.studentId, jobId: props.jobId },
          config
        )
        .then(() => {
          setSubmitted(true);
          setShowAlert(true);
          setTimeout(() => setShowAlert(false), 3000);
        });
    } catch (error) {
      console.log(error);
    }
  };

  // console.log(props.job);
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
      {showAlert && (
        <Alert variant="success">Applied successfully to {props.name}</Alert>
      )}
      <Button
        className="image-container shadow"
        onClick={() => setShow(true)}
        style={{
          width: "100%",
          height: "300px",
          backgroundColor: "white",
          color: "black",
        }}
      >
        <img
          className="card-image"
          style={{ width: "100%", height: "100%" }}
          src={props.image}
          alt="company"
        ></img>
      </Button>
      <div
        style={{
          fontWeight: "bold",
          textAlign: "start",
          marginTop: "10px",
          color: "black",
        }}
      >
        <p>{props.name}:</p>
        <p>{props.job.jobRole}</p>
      </div>
      {props.showButton ? (
        props.active && !submitted ? (
          <div style={{}}>
            <Button
              variant="primary"
              style={{ backgroundColor: "#4839f5", marginTop: "20px" }}
              type="submit"
              onClick={applyButtonHandler}
            >
              Apply
            </Button>
          </div>
        ) :(submitted)?(
          <div style={{}}>
            <Button
              disabled
              variant="primary"
              style={{
                backgroundColor: "gray",
                marginTop: "20px",
                cursor: "not-allowed",
                borderColor: "gray",
              }}
            >
              Applied
            </Button>
          </div>
        )
        : (
          <div style={{}}>
            <Button
              disabled
              variant="primary"
              style={{
                backgroundColor: "gray",
                marginTop: "20px",
                cursor: "not-allowed",
                borderColor: "gray",
              }}
            >
              Not Eligible
            </Button>
          </div>
        )
      ) : (
        <div></div>
      )}

      <Modal show={show} fullscreen={true} onHide={() => setShow(false)}>
        <Modal.Header closeButton>
          <Modal.Title>{props.name}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <br />
          <h4>Minimum qualification:</h4>
          <ul>
            <li>
              Branches Allowed:{" "}
              {props.job.eligibility.branchesAllowed &&
                props.job.eligibility.branchesAllowed.map((branch) => (
                  <b>{branch}{"      "}</b>
                ))}
            </li>
            <li>
              Tenth: {" "}
              <b>{props.job.eligibility.tenth}</b>
            </li>
            <li>
              Twelth: {" "}
              <b>{props.job.eligibility.twelth}</b>
            </li>
            <li>
              CGPA: {" "}
              <b>{props.job.eligibility.cgpa}</b>
            </li>
            <li>
              Active backlogs: {" "}
              <b>{props.job.eligibility.activeBacklogsAllowed}</b>
            </li>
            <li>
              Passive backlogs: {" "}
              <b>{props.job.eligibility.passiveBacklogsAllowed}</b>
            </li>
            <li>Experience with data structures or algorithms.</li>
          </ul>
          <h4>Job location:</h4>
          <ul>
            <li>
              Job location:{" "}
              {props.job.company.jobLocation &&
                props.job.company.jobLocation.map((location) => (
                  <b>{location}  </b>
                ))}
            </li>
          </ul>
          <h4>Job Description:</h4>
          <ul>
            <li>{props.job.jobDescription}</li>
          </ul>
          <br />
          <hr />
          <h3>About the job</h3>
          <br />
          <h4>Compensation (in LPA)*</h4>
          <p>{props.job.compensation}</p>
          <h4>Company overview</h4>
          {/* <p>
            {props.name}'s software engineers develop the next-generation
            technologies that change how billions of users connect, explore, and
            interact with information and one another. Our products need to
            handle information at massive scale, and extend well beyond web
            search. We're looking for engineers who bring fresh ideas from all
            areas, including information retrieval, distributed computing,
            large-scale system design, networking and data storage, security,
            artificial intelligence, natural language processing, UI design and
            mobile; the list goes on and is growing every day. As a software
            engineer, you will work on a specific project critical to{" "}
            {props.name}’s needs with opportunities to switch teams and projects
            as you and our fast-paced business grow and evolve. We need our
            engineers to be versatile, display leadership qualities and be
            enthusiastic to take on new problems across the full-stack as we
            continue to push technology forward.
          </p> */}
          <p>{props.job.company.overview}</p>
          <br />
          <hr />
          {props.job.bondDurationInMonths > 0 && (
            <div>
              <h3>Bond Duration</h3>
              <span>{props.job.bondDurationInMonths}</span>
            </div>
          )}
          <br />
        </Modal.Body>
      </Modal>

      {/* <Button>Apply</Button> */}
    </div>
  );
};
