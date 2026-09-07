import React from "react";
import { Routes, Route, useParams } from "react-router-dom";
import Home from '../Teacher/Home';
import Profile from "../Teacher/components/Profile";

const Tdashboard = () => {
  const { id } = useParams(); 
  const isMobile = window.innerWidth < 768;

  if (isMobile) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-slate-900 text-white p-6 text-center">
        <h2 className="text-2xl font-bold mb-4 text-indigo-400">🔒 Optimized for Desktop</h2>
        <p className="text-sm text-gray-300 max-w-xs">
          This dashboard is best viewed on a desktop or larger screen. Please switch to a larger device for the full experience.
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-700 text-white">
      <Routes>
        <Route path="/*" element={<Home userId={id} />} />
         //Profile route
        
      </Routes>
    </div>
  );
};

export default Tdashboard;
