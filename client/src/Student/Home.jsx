import React from "react";
import { Routes, Route, useLocation } from "react-router-dom";
import Sidebar from "./components/Sidebar";
import DashboardContent from "./DashboardContent";
import Leaderboard from "./components/Leaderboard";
import Profile from "./Profile";
import Lab from "./Lab";
import Notes from "./Notes";
import SolveAssignment from "./SolveAssignment";
import StudentAnalytics from "./StudentAnalytics";

const Dashboard = ({ userId }) => {
  const location = useLocation();
  const isSolvePage = location.pathname.includes("/solve/");
  const isTrackProgress = location.pathname.includes("/trackProgress");

  return (
    <div className="flex h-screen overflow-hidden">
      {/* Sidebar */}
      <Sidebar userId={userId} />

      {/* Main Content */}
      <div
        className={`flex-1 bg-gray-50 h-full ${
          isTrackProgress || isSolvePage
            ? "overflow-y-auto custom-scrollbar"
            : "overflow-hidden"
        }`}
      >
        <div className="min-h-full p-6 lg:p-8">
          <Routes>
            <Route path="/" element={<DashboardContent userId={userId} />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/notes" element={<Notes />} />
            <Route path="/lab/:labId" element={<Lab />} />
            <Route
              path="/lab/:labId/solve/:assid"
              element={<SolveAssignment />}
            />
            <Route path="/trackProgress" element={<StudentAnalytics />} />
          </Routes>
        </div>
      </div>

      {/* Leaderboard Panel */}
      <div className="lg:w-[30%] bg-gray-50 text-gray-600 p-6 border-l border-gray-200 hidden lg:block">
        <Leaderboard userId={userId} />
      </div>
    </div>
  );
};

export default Dashboard;
