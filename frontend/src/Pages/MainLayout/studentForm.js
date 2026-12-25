// Fields of the new-student details form, and the checks it runs before saving.
// The shape matches the Guest model on the server (backend/models/guestModel.js).

export const BRANCHES = ["COMP", "IT", "ENTC", "MECH", "ELE", "CIVIL"];
export const YEARS = [
  { key: "firstYear", label: "First year" },
  { key: "secondYear", label: "Second year" },
  { key: "thirdYear", label: "Third year" },
  { key: "fourthYear", label: "Fourth year" },
];
export const AFTER_TENTH = [
  { value: "TWELTH", label: "12th" },
  { value: "DIPLOMA", label: "Diploma" },
  { value: "TWELTH_AND_DIPLOMA", label: "Both" },
];

const address = () => ({ flatNumber: "", street: "", area: "", city: "", district: "", state: "", pincode: "" });
const exam = () => ({ board: "", startYear: "", passingYear: "", markingScheme: "PERCENTAGE", scoredMarks: "", totalMarks: "" });
const year = () => ({ cgpaSem1: "", cgpaSem2: "", activeBacklog: "0", passiveBacklog: "0", startYear: "", endYear: "" });

export const emptyForm = () => ({
  firstName: "",
  middleName: "",
  lastName: "",
  dateOfBirth: "",
  gender: "",
  mobileNumber: "",
  email: "",
  alternateEmail: "",
  collegeRegistrationNumber: "",
  prnNumber: "",
  branch: "",
  currentYear: "",
  division: "",
  rollNumber: "",
  aadharNumber: "",
  panNumber: "",
  permanentAddress: address(),
  sameAddress: true,
  temporaryAddress: address(),
  higherSecondayEducation: "TWELTH",
  tenth: exam(),
  twelth: exam(),
  diploma: exam(),
  firstYear: year(),
  secondYear: year(),
  thirdYear: year(),
  fourthYear: year(),
});

const text = (value) => (value === undefined || value === null ? "" : String(value));
const fill = (empty, saved = {}) =>
  Object.fromEntries(Object.keys(empty).map((key) => [key, text(saved[key]) || empty[key]]));

// A saved date as YYYY-MM-DD on this computer's calendar: a birth date saved
// at midnight India time is still the right day
const localDate = (value) => {
  if (!value) return "";
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const pad = (n) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
};

// The saved record (GET /api/guests/:id) as form values
export function fromGuest(guest) {
  const form = emptyForm();
  const sameAddress =
    !guest.temporaryAddress?.city ||
    JSON.stringify(guest.temporaryAddress) === JSON.stringify(guest.permanentAddress);
  return {
    ...form,
    ...fill(
      {
        firstName: "",
        middleName: "",
        lastName: "",
      },
      guest.name
    ),
    dateOfBirth: localDate(guest.dateOfBirth),
    gender: text(guest.gender),
    mobileNumber: text(guest.mobileNumber),
    email: text(guest.email),
    alternateEmail: text(guest.alternateEmail),
    collegeRegistrationNumber: text(guest.collegeRegistrationNumber),
    prnNumber: text(guest.prnNumber),
    branch: text(guest.branch),
    currentYear: guest.currentYear >= 3 ? String(guest.currentYear) : "",
    division: text(guest.division),
    rollNumber: text(guest.rollNumber),
    aadharNumber: text(guest.aadharNumber),
    panNumber: text(guest.panNumber),
    permanentAddress: fill(form.permanentAddress, guest.permanentAddress),
    sameAddress,
    temporaryAddress: sameAddress ? address() : fill(form.temporaryAddress, guest.temporaryAddress),
    higherSecondayEducation: guest.higherSecondayEducation || "TWELTH",
    tenth: fill(form.tenth, guest.tenth),
    twelth: fill(form.twelth, guest.twelth),
    diploma: fill(form.diploma, guest.diploma),
    ...Object.fromEntries(
      YEARS.map(({ key }) => {
        const values = fill(form[key], guest[key]);
        // A semester not done yet is saved as 0; show it empty
        ["cgpaSem1", "cgpaSem2"].forEach((sem) => values[sem] === "0" && (values[sem] = ""));
        return [key, values];
      })
    ),
  };
}

// An approved student (GET /api/students/:id) as form values. Their details
// are kept in four records, and two fields have other names there
export function fromStudent(student) {
  const academic = student.academicDetails?.[0] || {};
  const personal = student.personalDetails?.[0] || {};
  const address = student.addressDetails?.[0] || {};
  const renameFlat = (place = {}) => {
    const { flatNo, ...rest } = place;
    return { ...rest, flatNumber: flatNo };
  };
  return fromGuest({
    ...academic,
    ...personal,
    panNumber: personal.pancardNumber,
    permanentAddress: renameFlat(address.permanentAddress),
    temporaryAddress: renameFlat(address.temporaryAddress),
    name: student.name,
    email: student.email,
    collegeRegistrationNumber: student.collegeRegistrationNumber,
    mobileNumber: student.mobileNumber,
    currentYear: student.currentYear,
    division: student.division,
    rollNumber: student.rollNumber,
    gender: student.gender,
  });
}

// Which school results the student has to give
export const examsNeeded = (form) => [
  { key: "tenth", label: "10th" },
  ...(form.higherSecondayEducation !== "DIPLOMA" ? [{ key: "twelth", label: "12th" }] : []),
  ...(form.higherSecondayEducation !== "TWELTH" ? [{ key: "diploma", label: "Diploma" }] : []),
];

// Years shown: every finished year plus the one the student is in now
export const yearsShown = (form) => YEARS.slice(0, Number(form.currentYear) || 3);

const num = (value) => (value === "" ? undefined : Number(value));
const nums = (group) =>
  Object.fromEntries(Object.entries(group).map(([key, value]) => [key, key === "board" || key === "markingScheme" ? value.trim() : num(value)]));
const trimmed = (group) => Object.fromEntries(Object.entries(group).map(([key, value]) => [key, value.trim()]));

// Form values as the record the server saves
export function toGuest(form) {
  const years = Object.fromEntries(
    YEARS.map(({ key }) => [
      key,
      Object.fromEntries(
        Object.entries(form[key]).map(([field, value]) => [
          field,
          // Semesters not done yet count as 0, as the server expects
          value === "" ? (field.endsWith("Year") ? undefined : 0) : Number(value),
        ])
      ),
    ])
  );
  const exams = Object.fromEntries(examsNeeded(form).map(({ key }) => [key, nums(form[key])]));
  return {
    name: {
      firstName: form.firstName.trim(),
      middleName: form.middleName.trim(),
      lastName: form.lastName.trim(),
    },
    dateOfBirth: form.dateOfBirth,
    gender: form.gender,
    mobileNumber: form.mobileNumber.trim(),
    alternateEmail: form.alternateEmail.trim(),
    prnNumber: form.prnNumber.trim().toUpperCase(),
    branch: form.branch,
    currentYear: Number(form.currentYear),
    division: Number(form.division),
    rollNumber: Number(form.rollNumber),
    aadharNumber: Number(form.aadharNumber.replace(/\s/g, "")),
    panNumber: form.panNumber.trim().toUpperCase(),
    permanentAddress: trimmed(form.permanentAddress),
    temporaryAddress: trimmed(form.sameAddress ? form.permanentAddress : form.temporaryAddress),
    higherSecondayEducation: form.higherSecondayEducation,
    // Fourth-year students have finished their third year
    thirdYearCompleted: Number(form.currentYear) === 4,
    ...exams,
    ...years,
  };
}

const thisYear = new Date().getFullYear();
const isYear = (value) => /^\d{4}$/.test(value) && value >= 1990 && value <= thisYear + 1;
const isWhole = (value) => /^\d+$/.test(String(value).trim());

// { "path.to.field": message } in the order the fields appear
// `optional` lists fields that may be left empty (a format is still checked
// when they are filled in)
export function validate(form, { optional = [] } = {}) {
  const errors = validateAll(form);
  optional.forEach((path) => {
    if (!String(getPath(form, path) ?? "").trim()) delete errors[path];
  });
  return errors;
}

function validateAll(form) {
  const errors = {};
  const need = (path, value, message) => {
    if (!String(value).trim()) errors[path] = message;
  };

  need("firstName", form.firstName, "Enter your first name.");
  need("middleName", form.middleName, "Enter your middle name, as on your college records.");
  need("lastName", form.lastName, "Enter your last name.");
  if (!form.dateOfBirth) errors.dateOfBirth = "Enter your date of birth.";
  else if (new Date(form.dateOfBirth).getFullYear() > thisYear - 15) errors.dateOfBirth = "Check the year of your date of birth.";
  if (!form.gender) errors.gender = "Choose one.";
  if (!/^[6-9]\d{9}$/.test(form.mobileNumber.trim())) errors.mobileNumber = "Enter a 10-digit mobile number.";
  if (!/^\S+@\S+\.\S+$/.test(form.alternateEmail.trim())) errors.alternateEmail = "Enter another email address, like name@example.com.";
  else if (form.alternateEmail.trim().toLowerCase() === form.email.toLowerCase()) errors.alternateEmail = "Use a different email from your account email.";

  need("prnNumber", form.prnNumber, "Enter your PRN.");
  if (!form.branch) errors.branch = "Choose your branch.";
  if (!form.currentYear) errors.currentYear = "Choose your year.";
  if (!isWhole(form.division)) errors.division = "Enter your division as a number.";
  if (!isWhole(form.rollNumber)) errors.rollNumber = "Enter your roll number.";
  if (!/^\d{12}$/.test(form.aadharNumber.replace(/\s/g, ""))) errors.aadharNumber = "Enter the 12 digits of your Aadhaar number.";
  if (!/^[A-Z]{5}\d{4}[A-Z]$/i.test(form.panNumber.trim())) errors.panNumber = "Enter a PAN like ABCDE1234F.";

  const checkAddress = (key) => {
    const a = form[key];
    need(`${key}.flatNumber`, a.flatNumber, "Enter the flat or house number.");
    need(`${key}.street`, a.street, "Enter the street.");
    need(`${key}.area`, a.area, "Enter the area.");
    need(`${key}.city`, a.city, "Enter the city.");
    need(`${key}.district`, a.district, "Enter the district.");
    need(`${key}.state`, a.state, "Enter the state.");
    if (!/^\d{6}$/.test(a.pincode.trim())) errors[`${key}.pincode`] = "Enter the 6-digit PIN code.";
  };
  checkAddress("permanentAddress");
  if (!form.sameAddress) checkAddress("temporaryAddress");

  examsNeeded(form).forEach(({ key }) => {
    const e = form[key];
    need(`${key}.board`, e.board, "Enter the board or university.");
    if (!isYear(e.startYear)) errors[`${key}.startYear`] = "Enter a year, like 2018.";
    if (!isYear(e.passingYear)) errors[`${key}.passingYear`] = "Enter a year, like 2019.";
    else if (isYear(e.startYear) && Number(e.passingYear) < Number(e.startYear)) errors[`${key}.passingYear`] = "It must be after the start year.";
    const scored = Number(e.scoredMarks);
    const total = Number(e.totalMarks);
    if (!(total > 0)) errors[`${key}.totalMarks`] = e.markingScheme === "CGPA" ? "Enter the top CGPA, like 10." : "Enter the total marks.";
    if (e.scoredMarks === "" || !(scored >= 0)) errors[`${key}.scoredMarks`] = e.markingScheme === "CGPA" ? "Enter your CGPA." : "Enter the marks you scored.";
    else if (total > 0 && scored > total) errors[`${key}.scoredMarks`] = "It can't be more than the total.";
  });

  // The years only show once the current year is chosen
  const current = Number(form.currentYear);
  if (!current) return errors;
  yearsShown(form).forEach(({ key }, index) => {
    const y = form[key];
    const finished = index + 1 < current;
    ["cgpaSem1", "cgpaSem2"].forEach((sem, semIndex) => {
      // Third-year students have finished semester 5, which counts towards their CGPA
      const needed = finished || (current === 3 && index === 2 && semIndex === 0);
      if (y[sem] === "") {
        if (needed) errors[`${key}.${sem}`] = "Enter the SGPA.";
      } else if (!(Number(y[sem]) >= 0 && Number(y[sem]) <= 10)) {
        errors[`${key}.${sem}`] = "Use 0 to 10.";
      }
    });
    ["activeBacklog", "passiveBacklog"].forEach((field) => {
      if (!isWhole(y[field])) errors[`${key}.${field}`] = "Enter a number, 0 if none.";
    });
    if (!isYear(y.startYear)) errors[`${key}.startYear`] = "Enter a year.";
    if (finished && !isYear(y.endYear)) errors[`${key}.endYear`] = "Enter a year.";
  });

  return errors;
}

// A copy of the form with one value changed; path like "tenth.board"
export function setPath(form, path, value) {
  const [group, field] = path.split(".");
  return field ? { ...form, [group]: { ...form[group], [field]: value } } : { ...form, [group]: value };
}
export const getPath = (form, path) => path.split(".").reduce((value, key) => value?.[key], form);
