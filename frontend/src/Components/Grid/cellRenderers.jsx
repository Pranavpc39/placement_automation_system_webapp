import { TextareaAutosize } from "@mui/material";
import React, { useState } from "react";
import { Anchor, Button, Form, Modal } from "react-bootstrap";
import { Link } from "react-router-dom";

export const NameCellRenderer = (props) => {
  if (props.value) {
    return (
      <Link to={`/admin/guest-information?studentId=${props.data._id}`}>
        {props.value}
      </Link>
    );
  } else return <p></p>;
};

export const wrapTextCellRenderer = (props) => {
  if(props.value) {
    return <div style={{ whiteSpace: "pre-line"}}>{props.value}</div>
  }
}

export const modalCellRenderer = (props) => {
  const [modalOpened, setModalOpened] = useState(false);
  const [modalBodyValue, setModalBodyValue] = useState();
  return (
    <>
      <Modal show={modalOpened} onHide={() => setModalOpened(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Add feedback/experience</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <textarea
            type="text"
            name="comments"
            value={modalBodyValue}
            rows={5}
            cols={60}
            onChange={(e) => {
              setModalBodyValue(e.target.value);
            }}
          />
        </Modal.Body>
        <Modal.Footer>
          <Button variant="primary">Submit</Button>
        </Modal.Footer>
      </Modal>
      <Anchor onClick={() => setModalOpened(true)}>Add</Anchor>
    </>
  );
};