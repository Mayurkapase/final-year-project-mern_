import React from "react";

const Dashboard = () => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-r from-blue-500 to-purple-600">
      <div className="bg-white shadow-lg rounded-lg p-8 w-96 text-center">
        <h1 className="text-3xl font-bold text-gray-800 mb-4">Welcome to Dashboard</h1>
        <p className="text-gray-600">Manage your tasks and track progress efficiently.</p>
      </div>
    </div>
  );
};

export default Dashboard;
