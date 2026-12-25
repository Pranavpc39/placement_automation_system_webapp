import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import timeGridPlugin from "@fullcalendar/timegrid";
import interactionPlugin from "@fullcalendar/interaction";
import Modal from "react-bootstrap/Modal";
import moment from "moment";
import useApi from "../../utils/useApi";
import EventDialog from "../../Components/EventDialog";
import "./AdminForms.css";
import "./Schedule.css";

const PLUGINS = [dayGridPlugin, timeGridPlugin, interactionPlugin];
const TOOLBAR = {
  left: "prev,next today",
  center: "title",
  right: "dayGridMonth,timeGridWeek,timeGridDay",
};
const BUTTONS = { today: "Today", month: "Month", week: "Week", day: "Day" };
const VIEWS = {
  timeGrid: { dayHeaderContent: ({ date }) => moment(date).format("ddd D MMM") },
};
const DATE = "YYYY-MM-DD";
const TIME = "HH:mm";
const UPCOMING_SHOWN = 6;

const toEvent = ({ _id, title, start, end }) => ({
  id: _id,
  title: title || "(no title)",
  start,
  end,
  allDay: !String(start).includes("T"),
  extendedProps: { saved: true },
});
// A saved event as the event form fills it in
const toDraft = (event) => {
  const start = moment(event.start);
  const last = lastMoment(event);
  return {
    id: event.id,
    title: event.title,
    allDay: event.allDay,
    startDate: start.format(DATE),
    startTime: event.allDay ? "10:00" : start.format(TIME),
    endDate: last.format(DATE),
    endTime: event.allDay ? "11:00" : last.format(TIME),
  };
};
const toVisit = (job) => ({
  id: `visit-${job._id}`,
  title: `${job.company?.name || "Company"}: ${job.jobRole}`,
  start: moment(job.testDay).format(DATE),
  allDay: true,
  classNames: "is-visit",
  editable: false,
  extendedProps: { jobId: job._id },
});

// The end of an all-day event is the day after its last day
const lastMoment = ({ start, end, allDay }) => {
  if (!end) return moment(start).endOf("day");
  return allDay ? moment(end).subtract(1, "day").endOf("day") : moment(end);
};

const describeTime = (event) => {
  const start = moment(event.start);
  const last = lastMoment(event);
  const oneDay = start.isSame(last, "day");
  if (event.allDay) {
    return oneDay ? "All day" : `Until ${last.format("D MMMM")}`;
  }
  return `${start.format("h:mm A")} to ${last.format(oneDay ? "h:mm A" : "D MMMM, h:mm A")}`;
};

const defaultDates = () => {
  const today = moment().format(DATE);
  return { allDay: true, startDate: today, startTime: "10:00", endDate: today, endTime: "11:00" };
};

// Students see the same calendar without adding events (canAdd false)
export default function Calendar({ canAdd = true }) {
  const api = useApi();
  const navigate = useNavigate();
  const calendar = useRef(null);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [draft, setDraft] = useState(null);
  const [opened, setOpened] = useState(null);

  const load = useCallback(async () => {
    setFailed(false);
    try {
      const [saved, jobs] = await Promise.all([api.get("/api/calendar"), api.get("/api/jobs")]);
      setEvents([
        ...saved.data.map(toEvent),
        ...jobs.data.filter(({ testDay }) => testDay).map(toVisit),
      ]);
    } catch (err) {
      setFailed(true);
    } finally {
      setLoading(false);
    }
  }, [api]);

  useEffect(() => {
    load();
  }, [load]);

  const upcoming = useMemo(
    () =>
      events
        .filter((event) => lastMoment(event).isSameOrAfter(moment()))
        .sort((a, b) => moment(a.start) - moment(b.start)),
    [events]
  );

  // Admins go to the job's applications or edit the event; students see the
  // details, and a visit links to the job list
  const [moveError, setMoveError] = useState("");
  const open = (event) => {
    if (canAdd && event.extendedProps?.jobId) {
      navigate(`/admin/jobapplications/${event.extendedProps.jobId}`);
    } else if (canAdd && event.extendedProps?.saved) {
      setDraft(toDraft(event));
    } else {
      setOpened(event);
    }
  };

  const openDraft = ({ start, end, allDay }) => {
    const last = allDay ? moment(end).subtract(1, "day") : moment(end);
    setDraft({
      ...defaultDates(),
      allDay,
      startDate: moment(start).format(DATE),
      endDate: last.format(DATE),
      ...(!allDay && { startTime: moment(start).format(TIME), endTime: last.format(TIME) }),
    });
  };

  const save = async (event) => {
    if (draft.id) await api.patch(`/api/calendar/${draft.id}`, event);
    else await api.post("/api/calendar", event);
    setDraft(null);
    calendar.current?.getApi().gotoDate(event.start);
    await load();
  };

  const remove = async () => {
    await api.delete(`/api/calendar/${draft.id}`);
    setDraft(null);
    await load();
  };

  // Dragging an event to another day or time, or stretching it, saves it
  const moved = async ({ event, revert }) => {
    setMoveError("");
    const start = event.allDay ? event.startStr.slice(0, 10) : moment(event.start).format();
    const end = event.end
      ? event.allDay
        ? event.endStr.slice(0, 10)
        : moment(event.end).format()
      : event.allDay
      ? moment(event.start).add(1, "day").format(DATE)
      : moment(event.start).add(1, "hour").format();
    try {
      await api.patch(`/api/calendar/${event.id}`, { title: event.title, start, end });
      await load();
    } catch (err) {
      revert();
      setMoveError(`Could not move "${event.title}". It is back where it was.`);
    }
  };

  return (
    <div className={canAdd ? "form-page schedule can-add" : "form-page schedule"}>
      <div className="schedule-title">
        <h1>Schedule</h1>
        {canAdd && (
          <button type="button" className="btn-main" onClick={() => setDraft(defaultDates())}>
            Add event
          </button>
        )}
      </div>

      {failed && (
        <p className="form-alert" role="alert">
          Could not load the schedule.{" "}
          <button type="button" onClick={load}>
            Try again
          </button>
        </p>
      )}

      {moveError && (
        <p className="form-alert" role="alert">
          {moveError}
        </p>
      )}

      <div className="schedule-layout">
        <section className="form-card schedule-calendar" aria-label="Calendar">
          <FullCalendar
            ref={calendar}
            plugins={PLUGINS}
            headerToolbar={TOOLBAR}
            buttonText={BUTTONS}
            views={VIEWS}
            initialView="dayGridMonth"
            height={700}
            events={events}
            selectable={canAdd}
            editable={canAdd}
            eventDrop={moved}
            eventResize={moved}
            selectMirror
            dayMaxEvents
            nowIndicator
            scrollTime="08:00:00"
            select={(selection) => {
              calendar.current.getApi().unselect();
              openDraft(selection);
            }}
            eventClick={({ event }) => open(events.find(({ id }) => id === event.id))}
          />
          <ul className="schedule-key">
            <li className="is-event">Events</li>
            <li className="is-visit">{canAdd ? "Company visits, from your jobs" : "Company visits"}</li>
          </ul>
          {canAdd && (
            <p className="schedule-hint">
              Click a day to add an event. Click an event to change or delete it, or drag it to
              another day.
            </p>
          )}
        </section>

        <section className="form-card schedule-next">
          <h2>Coming up</h2>
          {upcoming.length > 0 ? (
            <ul>
              {upcoming.slice(0, UPCOMING_SHOWN).map((event) => (
                <li key={event.id}>
                  <button type="button" onClick={() => open(event)}>
                    <span className={event.classNames ? "date-tile is-visit" : "date-tile"}>
                      <strong>{moment(event.start).format("D")}</strong>
                      {moment(event.start).format("MMM")}
                    </span>
                    <span className="next-text">
                      <strong>{event.title}</strong>
                      {event.classNames ? "Company visit" : describeTime(event)}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="schedule-empty">
              {loading
                ? "Loading…"
                : canAdd
                ? "Nothing is planned yet. Click a day in the calendar to add an event."
                : "Nothing is planned yet. New events and company visits show here."}
            </p>
          )}
          {upcoming.length > UPCOMING_SHOWN && (
            <p className="schedule-empty">{upcoming.length - UPCOMING_SHOWN} more in the calendar</p>
          )}
        </section>
      </div>

      {draft && (
        <EventDialog
          key={draft.id || "new"}
          initial={draft}
          onClose={() => setDraft(null)}
          onSave={save}
          onDelete={draft.id ? remove : undefined}
        />
      )}

      <Modal
        show={Boolean(opened)}
        onHide={() => setOpened(null)}
        centered
        className={canAdd ? "adm-dialog" : "adm-dialog theme-student"}
      >
        {opened && (
          <>
            <Modal.Header closeButton>
              <Modal.Title className="event-title">{opened.title}</Modal.Title>
            </Modal.Header>
            <Modal.Body>
              <strong>{moment(opened.start).format("dddd, D MMMM YYYY")}</strong>
              <p className="mb-0">
                {opened.extendedProps?.jobId ? "Company visit" : describeTime(opened)}
              </p>
            </Modal.Body>
            {opened.extendedProps?.jobId && (
              <Modal.Footer>
                <Link className="btn-main" to="/student/companies">
                  See the job in the Company List
                </Link>
              </Modal.Footer>
            )}
          </>
        )}
      </Modal>
    </div>
  );
}
