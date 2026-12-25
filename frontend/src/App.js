import React, { lazy, Suspense } from "react";
import { Routes, Route } from "react-router-dom";
import { Provider } from "react-redux";
import "bootstrap/dist/css/bootstrap.min.css";
import "./App.css";
import store from "./store/store";
import Loader from "./Components/Loader";
import HomeLayout from "./Pages/MainLayout/HomeLayout";
import Landing from "./Pages/MainLayout/Landing";

// Each page is downloaded the first time it is opened, so the login page does
// not have to load every chart, grid and calendar in the app.
const Signup = lazy(() => import("./Pages/MainLayout/Signup"));
const Login = lazy(() => import("./Pages/MainLayout/Login"));
const StudentInformationForm = lazy(() => import("./Pages/MainLayout/StudentInformationForm"));
const Companies = lazy(() => import("./Pages/StudentLayout/Companies"));
const UnderContruction = lazy(() => import("./Pages/UnderContruction"));
const StudentController = lazy(() => import("./Pages/StudentLayout/StudentController"));
const StudentProfile = lazy(() => import("./Pages/StudentLayout/StudentProfile"));
const LoginAdmin = lazy(() => import("./Pages/MainLayout/LoginAdmin"));
const SignupAdmin = lazy(() => import("./Pages/MainLayout/SignupAdmin"));
const AdminController = lazy(() => import("./Pages/AdminLayout/AdminController"));
const ProfileAdmin = lazy(() => import("./Pages/AdminLayout/ProfileAdmin"));
const JobPostingAdmin = lazy(() => import("./Pages/AdminLayout/JobPostingAdmin"));
const Calendar = lazy(() => import("./Pages/AdminLayout/Calendar"));
const StatisticsAdmin = lazy(() => import("./Pages/AdminLayout/StatisticsAdmin"));
const StudentDetails = lazy(() => import("./Pages/AdminLayout/StudentDetails"));
const GuestInformation = lazy(() => import("./Pages/AdminLayout/GuestInformation"));
const StudentMyApplications = lazy(() => import("./Pages/StudentLayout/StudentMyApplications"));
const JobDetailsEdit = lazy(() => import("./Pages/AdminLayout/JobDetailsEdit"));
const StudentRecord = lazy(() => import("./Pages/AdminLayout/StudentRecord"));
const StudentEdit = lazy(() => import("./Pages/AdminLayout/StudentEdit"));
const Admins = lazy(() => import("./Pages/AdminLayout/Admins"));
const CompaniesAdmin = lazy(() => import("./Pages/AdminLayout/CompaniesAdmin"));
const JobPageForRole = lazy(() => import("./Pages/AdminLayout/JobPageForRole"));

function App() {
  return (
    <div>
      <Provider store={store}>
        <Suspense fallback={<Loader />}>
        <Routes>
          <Route path="/" element={<HomeLayout />}>
            <Route index element={<Landing />} />
            <Route path="/student-login" element={<Login />} />
            <Route path="/student-signup" element={<Signup />} />
            <Route
              path="/student-information-form"
              element={<StudentInformationForm />}
            />
            <Route path="/admin-login" element={<LoginAdmin />} />
            <Route path="/admin-signup" element={<SignupAdmin />} />
          </Route>
          <Route path="student/" element={<StudentController />}>
            <Route index element={<StudentProfile />} />
            <Route path="Companies" element={<Companies />} />
            <Route path="statistics" element={<StatisticsAdmin forStudents />} />
            <Route path="under-construction" element={<UnderContruction />} />
            <Route path="schedule" element={<Calendar canAdd={false} />} />
            <Route path="myapplications" element={< StudentMyApplications />} />
            

          </Route>
          <Route path="admin/" element={<AdminController />}>
            <Route index element={<ProfileAdmin />} />
            <Route path="job-posting" element={<JobPostingAdmin />} />
            <Route path="statistics" element={<StatisticsAdmin />} />
            <Route path="studentdetails" element={<StudentDetails />} />
            <Route path="studentdetails/:studentId" element={<StudentRecord />} />
            <Route path="studentdetails/:studentId/edit" element={<StudentEdit />} />
            <Route path="jobdetailsedit" element={<JobDetailsEdit />} />
            <Route path="jobapplications/:jobId" element={<JobPageForRole />} />
            <Route path="guest-information" element={<GuestInformation />} />
            <Route path="schedule" element={<Calendar />} />
            <Route path="companies" element={<CompaniesAdmin />} />
            <Route path="admins" element={<Admins />} />

          </Route>
        </Routes>
        </Suspense>
      </Provider>
    </div>
  );
}

export default App;
