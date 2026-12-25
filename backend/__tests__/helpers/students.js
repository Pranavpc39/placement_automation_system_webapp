// Makes a student the way the site does: sign up, fill in the details form,
// then an admin approves it
import { api, idOf } from "./testApp.js";

const year = (startYear, endYear, cgpaSem1, cgpaSem2, activeBacklog = 0, passiveBacklog = 0) => ({
  startYear, endYear, cgpaSem1, cgpaSem2, activeBacklog, passiveBacklog,
});
const exam = (board, startYear, passingYear, scoredMarks, totalMarks) => ({
  board, startYear, passingYear, markingScheme: "PERCENTAGE", scoredMarks, totalMarks,
});
const address = {
  flatNumber: "B-204", street: "Karve Road", area: "Erandwane",
  city: "Pune", district: "Pune", state: "Maharashtra", pincode: "411004",
};

let next = 1;

export const details = (n, { branch = "COMP", sgpa = 8.5, tenth = 450, twelth = 425 } = {}) => ({
  name: { firstName: "Test", middleName: "Student", lastName: `Number${n}` },
  dateOfBirth: "2003-02-11",
  gender: "FEMALE",
  mobileNumber: String(9800000000 + n),
  alternateEmail: `alt${n}@example.com`,
  prnNumber: `PRN${n}`,
  branch,
  currentYear: 4,
  division: 1,
  rollNumber: n,
  aadharNumber: 400000000000 + n,
  panNumber: `ABCDE${String(n).padStart(4, "0")}F`,
  permanentAddress: address,
  temporaryAddress: address,
  higherSecondayEducation: "TWELTH",
  thirdYearCompleted: true,
  tenth: exam("SSC", 2017, 2018, tenth, 500),
  twelth: exam("HSC", 2019, 2020, twelth, 500),
  firstYear: year(2020, 2021, sgpa, sgpa),
  secondYear: year(2021, 2022, sgpa, sgpa),
  thirdYear: year(2022, 2023, sgpa, sgpa),
  fourthYear: year(2023, undefined, sgpa, 0),
});

export async function signUp(options = {}) {
  const n = next++;
  const email = `student${n}@example.com`;
  const password = "student-pass";
  const { data } = await api("POST", "/api/guests", {
    body: { collegeRegistrationNumber: `REG${n}`, email, password },
  });
  const guestToken = data.token;
  const guestId = idOf(guestToken);
  await api("PATCH", `/api/guests/${guestId}`, { token: guestToken, body: details(n, options) });
  return { n, email, password, guestId, guestToken };
}

export async function makeStudent(adminToken, options) {
  const guest = await signUp(options);
  const approved = await api("POST", `/api/admin/guestsDetails/${guest.guestId}`, { token: adminToken });
  if (approved.status >= 300) throw new Error(`Approval failed: ${approved.status} ${JSON.stringify(approved.data)}`);
  const { data } = await api("POST", "/api/students/login", { body: { email: guest.email, password: guest.password } });
  return { ...guest, token: data.token, id: idOf(data.token) };
}
