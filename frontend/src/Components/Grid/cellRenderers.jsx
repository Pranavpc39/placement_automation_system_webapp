import React from "react";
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
