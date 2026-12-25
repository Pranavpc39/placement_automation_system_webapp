import React from "react";
import FormField from "./FormField";
import {
  AFTER_TENTH,
  BRANCHES,
  examsNeeded,
  getPath,
  yearsShown,
} from "../Pages/MainLayout/studentForm";

const ADDRESS_FIELDS = [
  ["flatNumber", "Flat or house number"],
  ["street", "Street"],
  ["area", "Area"],
  ["city", "City"],
  ["district", "District"],
  ["state", "State"],
  ["pincode", "PIN code"],
];

// All the fields of a student's details, shared by the new-student form and
// the admin's edit page. `forAdmin` words the hints for the placement office.
export default function StudentDetailsFields({ form, errors, change, forAdmin = false }) {
  // One text input bound to a path in the form
  const input = (path, label, { hint, type = "text", inputMode, autoComplete, readOnly, wide } = {}) => (
    <FormField name={path} label={label} hint={hint} error={errors[path]} wide={wide}>
      <input
        type={type}
        inputMode={inputMode}
        autoComplete={autoComplete || "off"}
        readOnly={readOnly}
        value={getPath(form, path)}
        onChange={({ target }) => change(path, target.value)}
      />
    </FormField>
  );
  const select = (path, label, options) => (
    <FormField name={path} label={label} error={errors[path]}>
      <select value={getPath(form, path)} onChange={({ target }) => change(path, target.value)}>
        <option value="">Choose…</option>
        {options.map(([value, text]) => (
          <option key={value} value={value}>
            {text}
          </option>
        ))}
      </select>
    </FormField>
  );

  const address = (key) => (
    <div className="form-grid is-thirds">
      {ADDRESS_FIELDS.map(([field, label]) =>
        input(`${key}.${field}`, label, {
          inputMode: field === "pincode" ? "numeric" : undefined,
          wide: field === "street",
        })
      )}
    </div>
  );

  return (
    <>
        <section className="form-card">
        <h2>About you</h2>
        <div className="form-grid is-thirds">
          {input("firstName", "First name", { autoComplete: "given-name" })}
          {input("middleName", "Middle name", { autoComplete: "additional-name" })}
          {input("lastName", "Last name", { autoComplete: "family-name" })}
          {input("dateOfBirth", "Date of birth", { type: "date", autoComplete: "bday" })}
          <fieldset className={"form-field" + (errors.gender ? " has-error" : "")}>
            <legend>Gender</legend>
            <div className="form-choices">
              {[
                ["MALE", "Male"],
                ["FEMALE", "Female"],
              ].map(([value, text], index) => (
                <label key={value}>
                  <input
                    type="radio"
                    name="gender"
                    id={index === 0 ? "gender" : undefined}
                    checked={form.gender === value}
                    onChange={() => change("gender", value)}
                  />
                  {text}
                </label>
              ))}
            </div>
            {errors.gender && <p className="form-error">{errors.gender}</p>}
          </fieldset>
          {input("mobileNumber", "Mobile number", { type: "tel", inputMode: "numeric", autoComplete: "tel-national", hint: forAdmin ? "10 digits" : "10 digits, used on WhatsApp" })}
          {input("email", "Account email", { readOnly: true, hint: forAdmin ? "Can't be changed here" : "From your sign-up" })}
          {input("alternateEmail", "Another email", { type: "email", autoComplete: "email", hint: forAdmin ? "A second way to reach the student" : "In case we can't reach the first one" })}
        </div>
      </section>

      <section className="form-card">
        <h2>College</h2>
        <div className="form-grid is-thirds">
          {input("collegeRegistrationNumber", "College registration number", { readOnly: true, hint: forAdmin ? "Can't be changed here" : "From your sign-up" })}
          {input("prnNumber", "PRN")}
          {select("branch", "Branch", BRANCHES.map((b) => [b, b]))}
          {select("currentYear", "Current year", [
            ["3", "Third year"],
            ["4", "Fourth year"],
          ])}
          {input("division", "Division", { inputMode: "numeric" })}
          {input("rollNumber", "Roll number", { inputMode: "numeric" })}
          {input("aadharNumber", "Aadhaar number", { inputMode: "numeric", hint: "12 digits" })}
          {input("panNumber", "PAN", { hint: "Like ABCDE1234F" })}
        </div>
      </section>

      <section className="form-card">
        <h2>Address</h2>
        <h3>Permanent address</h3>
        {address("permanentAddress")}
        <label className="form-toggle info-same">
          <input
            type="checkbox"
            checked={form.sameAddress}
            onChange={({ target }) => change("sameAddress", target.checked)}
          />
          {forAdmin ? "Lives at the permanent address" : "I live at my permanent address"}
        </label>
        {!form.sameAddress && (
          <>
            <h3>{forAdmin ? "Current address" : "Where you live now"}</h3>
            {address("temporaryAddress")}
          </>
        )}
      </section>

      <section className="form-card">
        <h2>School results</h2>
        <fieldset className="form-field info-after">
          <legend>{forAdmin ? "After 10th, the student did" : "After 10th, you did"}</legend>
          <div className="form-choices">
            {AFTER_TENTH.map(({ value, label }) => (
              <label key={value}>
                <input
                  type="radio"
                  name="higherSecondayEducation"
                  checked={form.higherSecondayEducation === value}
                  onChange={() => change("higherSecondayEducation", value)}
                />
                {label}
              </label>
            ))}
          </div>
        </fieldset>
        {examsNeeded(form).map(({ key, label }) => {
          const cgpa = form[key].markingScheme === "CGPA";
          return (
            <fieldset key={key} className="info-group">
              <legend>{label}</legend>
              <div className="form-grid info-six">
                {input(`${key}.board`, "Board or university", { wide: true })}
                {input(`${key}.startYear`, "Start year", { inputMode: "numeric" })}
                {input(`${key}.passingYear`, "Passing year", { inputMode: "numeric" })}
                {select(`${key}.markingScheme`, "Result as", [
                  ["PERCENTAGE", "Marks"],
                  ["CGPA", "CGPA"],
                ])}
                {input(`${key}.scoredMarks`, cgpa ? "Your CGPA" : "Marks scored", { inputMode: "decimal" })}
                {input(`${key}.totalMarks`, cgpa ? "Out of" : "Total marks", { inputMode: "decimal" })}
              </div>
            </fieldset>
          );
        })}
      </section>

      <section className="form-card">
        <h2>Engineering results</h2>
        <p className="info-hint">
          {form.currentYear
            ? "Enter the SGPA of each semester you have finished. Leave out semesters you haven't finished yet."
            : "Choose your current year above to see the years to fill in."}
        </p>
        {form.currentYear &&
          yearsShown(form).map(({ key, label }) => (
            <fieldset key={key} className="info-group">
              <legend>{label}</legend>
              <div className="form-grid info-six">
                {input(`${key}.startYear`, "Start year", { inputMode: "numeric" })}
                {input(`${key}.endYear`, "End year", { inputMode: "numeric" })}
                {input(`${key}.cgpaSem1`, "Semester 1 SGPA", { inputMode: "decimal" })}
                {input(`${key}.cgpaSem2`, "Semester 2 SGPA", { inputMode: "decimal" })}
                {input(`${key}.activeBacklog`, "Active backlogs", { inputMode: "numeric" })}
                {input(`${key}.passiveBacklog`, "Passive backlogs", { inputMode: "numeric" })}
              </div>
            </fieldset>
          ))}
      </section>

    </>
  );
}
