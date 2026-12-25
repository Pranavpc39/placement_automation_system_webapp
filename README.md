# Placement Automation System 🎓  
Full-Stack Web Application for Automating College Placements

The Placement Automation System is a full-stack web application designed to digitize and streamline the end-to-end college placement process. It provides role-based access for administrators and students, enabling efficient student management, company scheduling, eligibility filtering, and real-time placement analytics.

---

## 🚀 Key Features

### Role-Based Access Control
- Secure authentication with distinct **Admin** , **Student** and **Gues** roles
- Access to dashboards and features based on user role

### Student Management & Approval
- Students register and submit their profile information as Guest
- Admin reviews and approves student profiles before granting dashboard access
- Only approved students can participate in placement activities

### Student Dashboard
- View and manage personal profile information
- Upload and update resumes
- View upcoming companies visiting the campus
- Apply only to companies for which eligibility criteria are met
- Access placement schedules and interview timelines

### Admin Dashboard
- Review and approve student registrations
- Schedule company interviews using a **calendar inspired by Microsoft Teams**
- Drag-and-drop interview events directly on the calendar
- View and manage student placement status
- Sort, filter, and export student placement reports
- Monitor placement progress across batches and companies

### Placement Analytics & Insights
- Visual dashboards with graphs and charts
- Statistics on:
  - Number of students placed
  - Top recruiting companies
  - Year-wise and batch-wise placement trends

### Query Management System
- Students can post placement-related queries
- Queries appear on the admin dashboard as a **Kanban board inspired by GitLab**
- Admin can pick, prioritize, and resolve queries efficiently

---

## 🏗️ Tech Stack

### Frontend
- ReactJS
- Redux (State Management)
- JavaScript
- HTML, CSS
- Data Visualization Libraries (Charts & Graphs)

### Backend
- Node.js
- Express.js
- RESTful APIs
- Role-Based Authorization

### Database
- MongoDB

### Other
- Git & GitHub
- JWT Authentication
- Drag-and-Drop Libraries
- Calendar & Kanban UI Components

---

## 🧪 Running the tests

The backend tests call the real API, so MongoDB must be running. From `backend/`:

```bash
npm test
```

The tests use their own database: the name in `MONGO_URI` with `_test` added (for example `pas_test`), or `MONGO_URI_TEST` if it is set. That database is emptied before and after the run, and the tests refuse any database without "test" in its name. `npm run test:coverage` also shows how much of the code the tests reach.

To create the first admin on a new database: `npm run admin:create -- <email> <password> "<name>"`.

## 📸 Screenshots

### Landing Page
![Landing page1](screenshots/landing1.png)
![Landing page2](screenshots/landing2.png)
![Landing page3](screenshots/landing3.png)


### Login Page
![Login page](screenshots/login.png)

### Student register
![Register page](screenshots/signup.png)
![Landing page](screenshots/student-information-form.png)
![Landing page](screenshots/student-information-form2.png)

### Student Dashboard
![Student Dashboard](screenshots/student_dashboard.png)
![Student Job Application](screenshots/student_job_application.png)
![Student Job Portal](screenshots/student_job_portal.png)
![Student Statistics](screenshots/student_statistics.png)
![Student Queries](screenshots/student_queries.png)


### Student Placement Calendar
![Calendar](screenshots/student_calendar.png)

### Admin Dashboard
![Admin Company List](screenshots/admin_company_list.png)
![Admin Job Post](screenshots/admin_job_post.png)
![Admin Statistics](screenshots/admin_statistics.png)
![Admin Student List](screenshots/admin_student_list.png)

### Kanban Board for Queries
![Kanban Board](screenshots/admin_board.png)
![Admin Query](screenshots/admin_query.png)


### Student Placement Calendar
![Admin Calendar](screenshots/admin_monthly_calendar.png)
![Admin Calendar Monthly](screenshots/admin_daily_calendar.png)
![Admin Calendar add event](screenshots/admin_add_event.png)



---

## ⚙️ Application Workflow

1. Student registers and submits profile details
2. Admin reviews and approves student profile
3. Approved student gains access to dashboard
4. Admin schedules company interviews via calendar
5. Students view schedules and eligible companies
6. Students apply only to eligible companies
7. Admin manages queries via Kanban board
8. Placement data is tracked and visualized via analytics dashboards

---

## 🛠️ Setup & Run Locally

### Backend
```bash
git clone https://github.com/username/placement-automation-system.git
cd backend
npm install
npm start
