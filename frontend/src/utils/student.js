import moment from "moment";

export const studentName = ({ name }) =>
  `${name?.firstName || ""} ${name?.lastName || ""}`.trim() || "(no name)";

export const initials = ({ name }) =>
  [name?.firstName, name?.lastName].map((part) => part?.[0] || "").join("").toUpperCase();

// "Placed at X", or "" for a student who is not placed
export const placementText = ({ isPlaced, companyPlaced }) =>
  isPlaced ? `Placed${companyPlaced ? ` at ${companyPlaced}` : ""}` : "";

export const formatDate = (date) => date && moment(date).format("D MMMM YYYY");
