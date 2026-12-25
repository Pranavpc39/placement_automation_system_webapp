import React, { useState } from "react";
import moment from "moment";
import Modal from "react-bootstrap/Modal";
import FormField from "./FormField";

const DATE = "YYYY-MM-DD";

// initial: { title?, allDay, startDate, startTime, endDate, endTime }
// onSave receives { title, start, end } and may throw
// onDelete, given for a saved event, removes it and may throw
export default function EventDialog({ initial, onClose, onSave, onDelete }) {
  const [event, setEvent] = useState({ title: "", ...initial });
  const [errors, setErrors] = useState({});
  const [saveError, setSaveError] = useState("");
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const editing = Boolean(onDelete);

  const remove = async () => {
    setSaving(true);
    setSaveError("");
    try {
      await onDelete();
    } catch (err) {
      setSaveError(
        err.response?.status === 401
          ? "Your session has expired. Log out and sign in again."
          : "Could not delete the event. Check your connection and try again."
      );
      setSaving(false);
      setConfirmDelete(false);
    }
  };

  const change = (changes) => {
    setEvent((prev) => {
      const next = { ...prev, ...changes };
      // Moving the start past the end takes the end date along
      if (changes.startDate && next.endDate < changes.startDate) next.endDate = changes.startDate;
      return next;
    });
    setErrors({});
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const { title, allDay, startDate, startTime, endDate, endTime } = event;
    const start = moment(`${startDate}T${startTime}`);
    const end = moment(`${endDate}T${endTime}`);

    const found = {};
    if (!title.trim()) found.title = "Enter a title.";
    if (!startDate) found.startDate = "Choose a date.";
    if (!endDate) found.endDate = "Choose a date.";
    else if (endDate < startDate) found.endDate = "The event must end after it starts.";
    if (!allDay) {
      if (!startTime) found.startTime = "Choose a time.";
      if (!endTime) found.endTime = "Choose a time.";
      else if (startDate === endDate && startTime && !end.isAfter(start))
        found.endTime = "The event must end after it starts.";
    }
    setErrors(found);
    const [firstInvalid] = Object.keys(found);
    if (firstInvalid) {
      document.getElementById(firstInvalid)?.focus();
      return;
    }

    setSaving(true);
    setSaveError("");
    try {
      await onSave({
        title: title.trim(),
        // The calendar treats a date without a time as all day, and its end as exclusive
        start: allDay ? startDate : start.format(),
        end: allDay ? moment(endDate).add(1, "day").format(DATE) : end.format(),
      });
    } catch (err) {
      setSaveError(
        err.response?.status === 401
          ? "Your session has expired. Log out and sign in again."
          : "Could not save the event. Check your connection and try again."
      );
      setSaving(false);
    }
  };

  const field = (name, label, type) => (
    <FormField name={name} label={label} error={errors[name]}>
      <input
        type={type}
        value={event[name]}
        onChange={({ target }) => change({ [name]: target.value })}
      />
    </FormField>
  );

  return (
    <Modal show onHide={() => !saving && onClose()} centered className="adm-dialog">
      <form onSubmit={handleSubmit} noValidate>
        <Modal.Header closeButton>
          <Modal.Title>{editing ? "Edit event" : "Add event"}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <div className="form-grid event-form">
            <FormField name="title" label="Title" error={errors.title} wide>
              <input
                type="text"
                value={event.title}
                onChange={({ target }) => change({ title: target.value })}
                autoFocus
              />
            </FormField>
            <label className="form-toggle is-wide">
              <input
                type="checkbox"
                checked={event.allDay}
                onChange={({ target }) => change({ allDay: target.checked })}
              />
              All day
            </label>
            {field("startDate", "Starts on", "date")}
            {!event.allDay && field("startTime", "Start time", "time")}
            {field("endDate", "Ends on", "date")}
            {!event.allDay && field("endTime", "End time", "time")}
          </div>
          <p className="event-note">
            {editing
              ? "Students see the changes as soon as you save."
              : "Students will see this event. You can change or delete it later."}
          </p>
          {saveError && (
            <p className="form-alert" role="alert">
              {saveError}
            </p>
          )}
        </Modal.Body>
        <Modal.Footer className={editing ? "event-footer is-editing" : "event-footer"}>
          {confirmDelete ? (
            <>
              <span className="event-confirm">Delete this event for everyone?</span>
              <button type="button" className="btn-plain" onClick={() => setConfirmDelete(false)} disabled={saving}>
                Keep it
              </button>
              <button type="button" className="btn-danger" onClick={remove} disabled={saving}>
                {saving ? "Deleting…" : "Delete event"}
              </button>
            </>
          ) : (
            <>
              {editing && (
                <button
                  type="button"
                  className="btn-plain is-danger"
                  onClick={() => setConfirmDelete(true)}
                  disabled={saving}
                >
                  Delete
                </button>
              )}
              <button type="button" className="btn-plain" onClick={onClose} disabled={saving}>
                Cancel
              </button>
              <button type="submit" className="btn-main" disabled={saving}>
                {saving ? "Saving…" : editing ? "Save changes" : "Save event"}
              </button>
            </>
          )}
        </Modal.Footer>
      </form>
    </Modal>
  );
}
