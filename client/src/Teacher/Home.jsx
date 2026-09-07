import React from "react";
import { Routes, Route, useLocation } from "react-router-dom";
import Sidebar from "./components/Sidebar";
import DashboardContent from "./DashboardContent";
import Lab from "./Lab";
import Calendar from "./components/CalendarPanel";
import AssiCreate from "./AssiCreate";
import AssiShow from "./AssiShow";
import Test from "./components/Test";
import AssiUpdate from "./AssiUpdate";
import Profile from "./components/Profile";
import Monitoring from "./components/Monitoring";
import Student from "./Student";
import Report from "./Report";
import StudentData from "./StudentData";

const Dashboard = ({ userId }) => {
  const location = useLocation();

  const isTestPage = location.pathname.includes("/test/");
  const isLabPage = location.pathname.includes("/lab/");
  const studentDataPage = location.pathname.includes("/student-details/");
  return (
    <div className="flex h-screen overflow-hidden">
      {/* Sidebar */}
      <Sidebar userId={userId} />

      {/* Main Content */}
      <div className="flex-1 bg-gray-50">
        <div
          className={`h-full p-6 lg:p-8 ${
            isTestPage || isLabPage || studentDataPage ? "overflow-y-auto hide-scrollbar" : ""
          }`}
        >
          <Routes>
            <Route path="/" element={<DashboardContent userId={userId} />} />

            {/* Lab routes */}
            <Route path="/lab/:labId" element={<Lab />} />
            <Route
              path="/lab/:labId/assignment/create"
              element={<AssiCreate />}
            />
            <Route
              path="/lab/:labId/assignment/show/:assid"
              element={<AssiShow />}
            />
            <Route path="/lab/:labId/test/:assid" element={<Test />} />
            <Route
              path="/lab/:labId/update/:assid"
              element={<AssiUpdate />}
            />

            {/* Profile */}
            <Route path="/profile" element={<Profile />} />
            <Route path="/monitoring" element={<Monitoring />} />
            <Route path="/students" element={<Student />} />
            <Route path="/students/student-details/:studentId" element={<StudentData/>}/>
            <Route path="/reports" element={<Report/>} />
          </Routes>
        </div>
      </div>

      {/* Right Calendar Panel */}
      <div className="lg:w-[30%] bg-gray-50 p-6 border-l border-gray-200 hidden lg:block">
        <Calendar userId={userId} />
      </div>
    </div>
  );
};

export default Dashboard;
