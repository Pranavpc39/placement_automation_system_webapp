import React, { useState,useRef } from "react";
import FullCalendar from '@fullcalendar/react'
import dayGridPlugin from "@fullcalendar/daygrid";
import timeGridPlugin from "@fullcalendar/timegrid";
import interactionPlugin from "@fullcalendar/interaction";
import { INITIAL_EVENTS, createEventId } from "../../utils/events";
import { formatDate } from '@fullcalendar/core'
import "./Calendar.css";
import Modal from 'react-bootstrap/Modal';
import Form from "react-bootstrap/Form";
import { Button } from 'react-bootstrap';
import { useSelector } from "react-redux";
import axios from 'axios';
import moment from "moment";
import getHostName from "../../config/getHostName";


export default function Calendar() {

  const [weekendsVisible, setWeekendsVisible] = useState(true);
  const [currentEvents, setCurrentEvents] = useState([]);
  const [showModal,setShowModal] = useState(false);
  const [modalTitle,setModalTitle] = useState('');
  const [selectInfo,setSelectInfo] = useState(null);
  const calendarRef = useRef(null);
  const [events,setEvents] = useState([]);

  const userLogin = useSelector((state) => state.userLogin);
  const { token: adminToken } = userLogin.user;

  const config = {
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${adminToken}`,
    },
  };

  const handleModalOpen = ()=>{
    setShowModal(true);
  }

  const handleModalClose = ()=>{
    setShowModal(false);
  }

  const handleWeekendsToggle = ()=>{
    setWeekendsVisible(!weekendsVisible)
  }

  const onEventAdded = async(event) =>{
    let calendarApi = calendarRef.current.getApi();
    calendarApi.addEvent({
        title:modalTitle,
        start:selectInfo.startStr,
        end:selectInfo.endStr,
    });
    console.log({
      title:modalTitle,
      start:selectInfo.startStr,
      end:selectInfo.endStr,
  });
    const {returnData} = await axios.post(
      getHostName() + "/api/calendar",
      {
        title:modalTitle,
        start:selectInfo.startStr,
        end:selectInfo.endStr,
    },
      config
  );
  setShowModal(false);
  return returnData;
  }

  const options = {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
    second: 'numeric',
    timeZoneName: 'short',
  };

  const handleDateSet = async (data) =>{    

    axios
    .get(getHostName() + "/api/calendar", config)
    .then((res) => {
        // const tempevents = res.data.map((event) => {
        //   return {
        //     ...event,
        //     start: new Date(event.start).toLocaleString('en-us',options),
        //     end: new Date(event.end).toLocaleString('en-us',options)
        //   }
        // })
        // console.log("get req : ",tempevents);
        setEvents(res.data)
    })
    .catch((err) => {
        if (err.response.status === 401) {
        console.log(err.response);
        } else {
        console.error(err);
        }
    });     
  }

  const handleEventAdd = async (data) =>{
    console.log("data : ",data);
    let startTime = data.event._instance.range.start.toISOString();
    let endTime = data.event._instance.range.end.toISOString();

   

    const calendarData = {
        title:modalTitle,
        start:data.event._instance.range.start,
        end:data.event._instance.range.end,
    }
    console.log("calendarData ",calendarData);  
    const {returnData} = await axios.post(
        getHostName() + "/api/calendar",
        calendarData,
        config
    );
    return returnData;       
  }

  const handleDateSelect = () =>{
    let title = modalTitle;
    let calendarApi = selectInfo.view.calendar;

    if(title){
      calendarApi.addEvent({
        id: createEventId(),
        title,
        start: selectInfo.startStr,
        end: selectInfo.endStr,
        allDay: selectInfo.allDay
      });
    }

    setShowModal(false);
  }

  const handleEventClick = ()=>{
    console.log('confirm');
  }

  const handleEvents = (events)=>{
    setCurrentEvents(events)
  }


  return (
    <div className="demo-app">
      <Modal show={showModal} onHide={handleModalClose}>
      <Modal.Header closeButton>
        <Modal.Title>New Event</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <Form>
          <Form.Group controlId="formEventTitle">
            <Form.Label>Event Title</Form.Label>
            <Form.Control
              type="text"
              placeholder="Enter event title"
              value={modalTitle}
              onChange={(e) => setModalTitle(e.target.value)}
            />
          </Form.Group>
        </Form>
      </Modal.Body>
      <Modal.Footer>
        <Button variant="secondary" onClick={handleModalClose}>
          Close
        </Button>
        <Button variant="primary" style={{backgroundColor:'#E9A630'}} onClick={onEventAdded}>
          Save Changes
        </Button>
      </Modal.Footer>
    </Modal>
      <div className="admin-calendar" style={{marginTop:'50px',padding:'20px'}}>
        <FullCalendar
          className="admin"
          ref = {calendarRef}
          events={events}
          plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
          headerToolbar={{
            left: "prev,next today",
            center: "title",
            right: "dayGridMonth,timeGridWeek,timeGridDay"
          }}
          initialView="dayGridMonth"
          editable={true}
          selectable={true}
          selectMirror={true}
          dayMaxEvents={true}
          weekends={weekendsVisible}
           // alternatively, use the `events` setting to fetch from a feed
          select={(selectInfo)=> {setShowModal(true); setSelectInfo(selectInfo)}}
          // eventAdd={handleEventAdd}
          datesSet={(date)=>handleDateSet(date)}
          // timeZone="local"
          // eventContent={renderEventContent} // custom render function
          // eventClick={handleEventClick}
          // eventsSet={handleEvents} // called after events are initialized/added/changed/removed
          /* you can update a remote database when these fire:
          eventAdd={function(){}}
          eventChange={function(){}}
          eventRemove={function(){}}
          */
        />
      </div>

    </div>
  )
}


// export default class DemoApp extends React.Component {
//   state = {
//     weekendsVisible: true,
//     currentEvents: [],
//     showModal: false,
//     modalTitle: '',
//     selectInfo:null,
//   };

//   handleModalOpen = () => {
//     this.setState({ showModal: true });
//   };
  
//   handleModalClose = () => {
//     this.setState({ showModal: false });
//   };

//   render() {
//     return (
//       <div className="demo-app">
//         <Modal show={this.state.showModal} onHide={this.handleModalClose}>
//         <Modal.Header closeButton>
//           <Modal.Title>New Event</Modal.Title>
//         </Modal.Header>
//         <Modal.Body>
//           <Form>
//             <Form.Group controlId="formEventTitle">
//               <Form.Label>Event Title</Form.Label>
//               <Form.Control
//                 type="text"
//                 placeholder="Enter event title"
//                 value={this.state.modalTitle}
//                 onChange={(e) => this.setState({ modalTitle: e.target.value })}
//               />
//             </Form.Group>
//           </Form>
//         </Modal.Body>
//         <Modal.Footer>
//           <Button variant="secondary" onClick={this.handleModalClose}>
//             Close
//           </Button>
//           <Button variant="primary" style={{backgroundColor:'#E9A630'}} onClick={this.handleDateSelect}>
//             Save Changes
//           </Button>
//         </Modal.Footer>
//       </Modal>
//         <div className="admin-calendar" style={{marginTop:'50px',padding:'20px'}}>
//           <FullCalendar
//             className="admin"
//             plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
//             headerToolbar={{
//               left: "prev,next today",
//               center: "title",
//               right: "dayGridMonth,timeGridWeek,timeGridDay"
//             }}
//             initialView="dayGridMonth"
//             editable={true}
//             selectable={true}
//             selectMirror={true}
//             dayMaxEvents={true}
//             weekends={this.state.weekendsVisible}
//             initialEvents={INITIAL_EVENTS} // alternatively, use the `events` setting to fetch from a feed
//             select={(selectInfo)=>{this.setState({showModal:true,selectInfo:selectInfo})}}
//             eventContent={renderEventContent} // custom render function
//             eventClick={this.handleEventClick}
//             eventsSet={this.handleEvents} // called after events are initialized/added/changed/removed
//             /* you can update a remote database when these fire:
//             eventAdd={function(){}}
//             eventChange={function(){}}
//             eventRemove={function(){}}
//             */
//           />
//         </div>

//       </div>
//     );
//   }

//   // MyModal(props) {
//   //   return (
//   //     <Modal show={props.show} fullscreen={false} onHide={() => props.handleHide()}>
//   //       <Modal.Header closeButton>
//   //         <Modal.Title>Add the card</Modal.Title>
//   //       </Modal.Header>
//   //       <Modal.Body>
//   //         <div>
//   //         <Form style={{ padding: "20px", width: "100%" }}>
//   //           <Form.Group
//   //             className="mb-3"
//   //             style={{}}
//   //             controlId="ControlTitle"
//   //           >
//   //             <Form.Label>
//   //               Title<span style={{ color: "red" }}>*</span>
//   //             </Form.Label>
//   //             <Form.Control
//   //               name="Title"
//   //               type="text"
//   //               placeholder="Title"
//   //             />
//   //           </Form.Group>
//   //           <Form.Group
//   //             className="mb-3"
//   //             controlId="ControlDescription"
//   //           >
//   //             <Form.Label>
//   //               Description<span style={{ color: "red" }}>*</span>
//   //             </Form.Label>
//   //             <textarea
//   //               className="form-control"
//   //               rows={5}
//   //               placeholder="Description"
//   //             />
//   //           </Form.Group>
//   //           <Button  type="submit">
//   //             Add Card
//   //           </Button>
//   //         </Form>
//   //         </div>
//   //       </Modal.Body>
//   //     </Modal>
//   //   );
//   // }

//   renderSidebar() {
//     return (
//       <div className="demo-app-sidebar">
//         <div className="demo-app-sidebar-section">
//           <h2>Instructions</h2>
//           <ul>
//             <li>Select dates and you will be prompted to create a new event</li>
//             <li>Drag, drop, and resize events</li>
//             <li>Click an event to delete it</li>
//           </ul>
//         </div>
//         <div className="demo-app-sidebar-section">
//           <label>
//             <input
//               type="checkbox"
//               checked={this.state.weekendsVisible}
//               onChange={this.handleWeekendsToggle}
//             ></input>
//             toggle weekends
//           </label>
//         </div>
//         <div className="demo-app-sidebar-section">
//           <h2>All Events ({this.state.currentEvents.length})</h2>
//           <ul>{this.state.currentEvents.map(renderSidebarEvent)}</ul>
//         </div>
//       </div>
//     );
//   }

  

//   handleWeekendsToggle = () => {
//     this.setState({
//       weekendsVisible: !this.state.weekendsVisible
//     });
//   };

//   handleDateSelect = (selectInfo) => {
    
//     let title = this.state.modalTitle
//     let calendarApi = this.state.selectInfo.view.calendar;

//     // calendarApi.unselect(); // clear date selection

//     if (title) {
//       calendarApi.addEvent({
//         id: createEventId(),
//         title,
//         start: this.state.selectInfo.startStr,
//         end: this.state.selectInfo.endStr,
//         allDay: this.state.selectInfo.allDay
//       });
//     }
//     this.setState({showModal:false})
//     console.log(this.state)
//   };

//   handleEventClick = (clickInfo) => {
//     console.log('confirm')
//   };

//   handleEvents = (events) => {
//     console.log(events);
//     this.setState({
//       currentEvents: events
//     });
//   };
// }

function renderEventContent(eventInfo) {
  return (
    <>
      <b>{eventInfo.timeText}</b>
      <i>{eventInfo.event.title}</i>
    </>
  );
}


function renderSidebarEvent(event) {
  return (
    <li key={event.id}>
      <b>
        {formatDate(event.start, {
          year: "numeric",
          month: "short",
          day: "numeric"
        })}
      </b>
      <i>{event.title}</i>
    </li>
  );
}
