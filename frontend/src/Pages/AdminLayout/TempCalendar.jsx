import React, { useRef, useState } from 'react'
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
import axios from 'axios';
import moment from 'moment';
import { useSelector } from "react-redux";
import getHostName from '../../config/getHostName';


export default function TempCalendar() {

    const [showModal,setShowModal] = useState(false);
    const [modalTitle,setModalTitle] = useState('');
    const calendarRef = useRef(null);
    const [selectInfo,setSelectInfo] = useState(null);
    const [events,setEvents] = useState([]);

    const userLogin = useSelector((state) => state.userLogin);
    const { token: adminToken } = userLogin.user;

    const config = {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${adminToken}`,
        },
      };

    const handleModalClose = ()=>{
        setShowModal(false);
    }

    const onEventAdded = event =>{
        let calendarApi = calendarRef.current.getApi();
        calendarApi.addEvent({
            title:modalTitle,
            start:selectInfo.startStr,
            end:selectInfo.endStr,
            allDay:selectInfo.allDay
        });
        console.log(calendarApi);
        setShowModal(false);
    }

    // async function handleEventAdd(data){
    //     await axios.post('/api/calendar/create-event',data.event);
    // }

    // async function handleDateSet(data){
    //     const response = await axios.get('api/calendar/get-events?start='+moment(data.start).toISOString()+"&end="+moment(data.end).toISOString())
    //     setEvents(response.data)
    // }

    const handleDateSet = async (data) =>{
        axios
        .get(getHostName() + "/api/calendar", config)
        .then((res) => {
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
        const calendarData = {
            title:modalTitle,
            start:data.event._instance.range.start.toISOString(),
            end:data.event._instance.range.end.toISOString(),
        }
        console.log("calendarData ",calendarData);  
        const {returnData} = await axios.post(
            getHostName() + "/api/calendar",
            calendarData,
            config
        );
        return returnData;       
    }

  return (
    <div>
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
        {/* <FullCalendar
            // ref={calendarRef}
            plugins={{dayGridPlugin}}
            initialView='dayGridMonth'
            // select={()=>setShowModal(true)}
        /> */}
        <FullCalendar
            ref={calendarRef}
            events={events}
            plugins={[ dayGridPlugin,interactionPlugin ]}
            initialView="dayGridMonth"
            editable={true}
            selectMirror={true}
            selectable={true}
            select={(selectInfo)=>{setShowModal(true);setSelectInfo(selectInfo);}}
            eventAdd={handleEventAdd}
            datesSet={(date)=>handleDateSet(date)}
        />
    </div>
  )
}

