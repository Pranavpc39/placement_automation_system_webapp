import React, { useState } from "react";
import Button from "react-bootstrap/Button";
import Modal from "react-bootstrap/Modal";
import Form from "react-bootstrap/Form";


const RevertGuestModal = ({showModal, revertComments: comments, handleClose, handleSubmit, handleChange}) => {
  return (
    <>
      <Button variant="primary" onClick={() => setShowModal(true)}>
        Open Modal
      </Button>

      <Modal show={showModal} onHide={handleClose}>
        <Modal.Header closeButton>
          <Modal.Title>My Modal</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group controlId="comment">
              <Form.Label>Suggest changes to guest</Form.Label>
              <Form.Control
                type="text"
                name="comments"
                value={comments}
                onChange={handleChange}
              />
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={handleClose}>
            Close
          </Button>
          <Button variant="primary" onClick={handleSubmit}>
            Revert
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
};

export default RevertGuestModal;
