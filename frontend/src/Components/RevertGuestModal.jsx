import React from "react";
import Button from "react-bootstrap/Button";
import Modal from "react-bootstrap/Modal";
import Form from "react-bootstrap/Form";

const RevertGuestModal = ({
  showModal,
  revertComments: comments,
  handleClose,
  handleSubmit,
  handleChange,
  submitting,
}) => (
  <Modal show={showModal} onHide={handleClose} centered>
    <Modal.Header closeButton>
      <Modal.Title>Send back for changes</Modal.Title>
    </Modal.Header>
    <Modal.Body>
      <Form.Group controlId="comment">
        <Form.Label>What should the guest change?</Form.Label>
        <Form.Control
          as="textarea"
          rows={4}
          name="comments"
          value={comments}
          onChange={handleChange}
          autoFocus
        />
      </Form.Group>
    </Modal.Body>
    <Modal.Footer>
      <Button variant="light" onClick={handleClose}>
        Cancel
      </Button>
      <Button
        variant="danger"
        onClick={handleSubmit}
        disabled={submitting || !comments.trim()}
      >
        {submitting ? "Sending…" : "Send back"}
      </Button>
    </Modal.Footer>
  </Modal>
);

export default RevertGuestModal;
