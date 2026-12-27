# Placement Automation System 🎓  
Full-Stack Web Application for Automating College Placements

The Placement Automation System is a full-stack web application designed to digitize and streamline the end-to-end college placement process. It provides role-based access for administrators and students, enabling efficient student management, company scheduling, eligibility checks, schedules and placement analytics.

---

## 🚀 Key Features

### Accounts and roles
- Three roles: **Student**, **Guest** (a new student waiting for approval) and **Admin** (the placement office)
- Logins use JWT and last 7 days; passwords are stored hashed
- Every request is checked on the server: students and guests can only read and change their own records, and admin pages need an admin login
- Resumes and profile photos are private: only the student and admins can open them
- Admins add and remove other admins from the **Admins** page; the first admin is created from the command line

### Sign-up and approval
- A student creates an account with their college registration number, then fills in one details form: personal details, college details, address, school results and every engineering semester
- The form checks each field as it is filled in and works on phones
- The placement office reviews the details, then approves the student or sends the form back with a note saying what to fix
- Approved students get their student dashboard; CGPA, percentages, backlogs and year down are worked out from the marks

### Student pages (blue)
- **Dashboard**: CGPA, 10th and 12th results, backlogs, resume upload, profile photo, applications and questions to the placement office, with their replies
- **Company List**: every job, with filters for jobs they can apply for and jobs they applied to. Each job shows which rules the student meets
- Students can only apply when they meet a job's rules (branch, CGPA, 10th, 12th, backlogs, year down)
- Applications close after the company's visit day, and a student can withdraw before then
- A placed student can still apply to dream jobs (20 LPA or more); a student placed in a dream job can't apply again
- **My Applications**, **Schedule** (company visits and events) and **Placement Statistics**

### Admin pages (orange)
- **Dashboard**: new students to review, and a drag-and-drop board of student questions (Open, In progress, Closed) where admins reply
- **Job Posting**: post a job for an existing or new company with its eligibility rules, with a live preview of what students will see
- **Edit Job Details**: all jobs with search; each job has its applicants, placed students and an edit tab. Lists can be downloaded
- **Edit Student Details**: every student with search and filters; a student's page shows their results, applications and resume, and admins can edit their details and marks
- **Placement Statistics**: charts by month and branch and the top companies by salary
- **Schedule**: month, week and day calendar. Add events, drag them to another day, or click to edit or delete. Company visits appear automatically
- **Companies**: every company with its jobs count; edit details and upload a logo
- **Admins**: who has admin access, add or remove admins

> The placement statistics use sample figures for now. They are not yet worked out from the students and jobs in the database.

---

## 🏗️ Tech Stack

### Frontend
- React 18 with React Router and Redux Toolkit
- React Bootstrap and Material UI icons
- AG Grid for student and applicant tables
- FullCalendar for the schedule, react-beautiful-dnd for the question board
- Recharts for charts, pdfmake for downloads

### Backend
- Node.js and Express REST API
- MongoDB with Mongoose
- JWT authentication and bcrypt password hashing
- Multer for resume, photo and logo uploads
- Jest tests against the real API

---

## 📸 Screenshots

### Home, login and sign-up
![Home page](screenshots/home.png)
![Student login](screenshots/login.png)
![Create a student account](screenshots/signup.png)
![Student details form](screenshots/student_details_form.png)
![Admin login](screenshots/admin_login.png)

### Student pages
![Student dashboard](screenshots/student_dashboard.png)
![Company list](screenshots/student_companies.png)
![Job details and eligibility](screenshots/student_job.png)
![My applications](screenshots/student_applications.png)
![Student schedule](screenshots/student_schedule.png)
![Student placement statistics](screenshots/student_statistics.png)

### Admin dashboard and approvals
![Admin dashboard](screenshots/admin_dashboard.png)
![Replying to a student question](screenshots/admin_query.png)
![Reviewing a new student](screenshots/admin_guest_review.png)

### Jobs
![Job posting](screenshots/admin_job_posting.png)
![All jobs](screenshots/admin_jobs.png)
![Applicants for a job](screenshots/admin_job_applicants.png)

### Students
![All students](screenshots/admin_students.png)
![A student's record](screenshots/admin_student_record.png)
![Editing a student](screenshots/admin_student_edit.png)

### Statistics and schedule
![Placement statistics](screenshots/admin_statistics.png)
![Schedule](screenshots/admin_schedule.png)
![Adding an event](screenshots/admin_add_event.png)

### Companies and admins
![Companies](screenshots/admin_companies.png)
![Editing a company](screenshots/admin_company_edit.png)
![Admins](screenshots/admin_admins.png)

---

## ⚙️ Application Workflow

1. A student creates an account and fills in their details form
2. An admin reviews it and approves the student, or sends it back with a note
3. The approved student logs in to their dashboard and uploads a resume
4. Admins add companies and post jobs with eligibility rules
5. Students see every job and apply to the ones they qualify for, before the visit day
6. Admins see the applicants for each job, download lists and mark students as placed
7. Company visits and events show on both schedules
8. Students ask questions; admins move them across the board and reply

---

## 🛠️ Setup & Run Locally

You need Node.js 18 or later and MongoDB (local or Atlas).

### 1. Get the code
```bash
git clone https://github.com/Pranavpc39/placement_automation_system_webapp.git
cd placement_automation_system_webapp
```

### 2. Backend
Create `backend/.env`:
```
MONGO_URI=mongodb://localhost:27017/pas
JWT_SECRET=<any long random text>
PORT=5001
NODE_ENV=development
# Optional: the addresses allowed to call the API, separated by commas
CORS_ORIGINS=http://localhost:3000
```
The frontend calls the API on port 5001, so keep `PORT=5001` when running locally. `CORS_ORIGINS` defaults to `http://localhost:3000,http://localhost:3001`.

```bash
cd backend
npm install
npm run admin:create -- admin@college.edu <password, 8+ characters> "Placement Officer"
npm start
```

Optional sample data (each command replaces that collection):
```bash
npm run data:import -- jobs        # companies and their jobs
npm run data:import -- guests
npm run data:import -- queries
```

### 3. Frontend
```bash
cd frontend
npm install
npm start
```
The site opens on http://localhost:3000. If that port is busy, start it with `PORT=3001 npm start`.

---

## 🧪 Running the tests

The backend tests call the real API, so MongoDB must be running. From `backend/`:

```bash
npm test
```

The tests use their own database: the name in `MONGO_URI` with `_test` added (for example `pas_test`), or `MONGO_URI_TEST` if it is set. That database is emptied before and after the run, and the tests refuse any database without "test" in its name. `npm run test:coverage` also shows how much of the code the tests reach.
