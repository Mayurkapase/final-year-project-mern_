import React, { useState } from "react";
import {
  Home,
  BarChart,
  BookOpen,
  BadgeCheck,
  Settings,
  LogOut,
  Users,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import SidePopup from "../../components/SidePopup";
import { AnimatePresence } from "framer-motion";

const API_URL = import.meta.env.VITE_URL;

const Sidebar = ({ userId }) => {
  const navigate = useNavigate();
  const [confirming, setConfirming] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [joinId, setJoinId] = useState("");
  const [showPopup, setShowPopup] = useState(false);
  const [msg, setMsg] = useState("");
  const [success, setSuccess] = useState(false);

  const handleLogout = () => {
    localStorage.removeItem("loginTimestamp");
    handlePopup(true, "Logged out successfully");
    navigate("/");
  };

  const handlePopup = (isSuccess, message) => {
    setMsg(message);
    setSuccess(isSuccess);
    setShowPopup(true);
    setTimeout(() => setShowPopup(false), 3000);
  };

  const handleJoinClass = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post(`${API_URL}/lab/join/${userId}`, {
        joinId,
      });

      handlePopup(true, res.data.message);
      setJoinId("");
      setShowForm(false);
    } catch (err) {
      const errorMsg = err.response?.data?.error || "Failed to join class";
      handlePopup(false, errorMsg);
    }
  };

  const menu = [
    { icon: <Home size={18} />, label: "Dashboard", path: `/user/s/${userId}/` },
    { icon: <BarChart size={18} />, label: "Track Progress", path: `/user/s/${userId}/trackProgress` },
    { icon: <BookOpen size={18} />, label: "Notes", path: `/user/s/${userId}/notes` },
    { icon: <Users size={18} />, label: "Profile", path: `/user/s/${userId}/profile` },
  ];

  return (
    <>
      <aside className="h-screen w-64 bg-white border-r shadow-sm flex flex-col justify-between p-4">
        <div>
          <h1 className="text-2xl font-bold text-indigo-600 mb-8">
            Smart AutoLab
          </h1>
          <nav className="space-y-4">
            {menu.map((item) => (
              <button
                key={item.label}
                onClick={() => navigate(item.path)}
                className="flex w-full items-center mx-4 gap-3 text-gray-700 hover:text-white hover:bg-indigo-500 px-2 py-2 rounded-lg transition font-medium"
              >
                {item.icon}
                {item.label}
              </button>
            ))}
          </nav>
        </div>

        <div className="space-y-3">
          <button
            onClick={() => setShowForm(true)}
            className="w-full py-2 px-4 bg-indigo-600 text-white rounded-xl font-semibold shadow hover:bg-indigo-700 transition flex items-center justify-center gap-2"
          >
            <Users size={16} />
            Join Class
          </button>

          <button
            onClick={() => setConfirming(true)}
            className="flex items-center justify-center gap-2 w-full py-2 px-4 border border-red-500 text-red-500 rounded-xl font-medium hover:bg-red-500 hover:text-white transition"
          >
            <LogOut size={16} />
            Logout
          </button>
        </div>
      </aside>

      {confirming && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-11/12 max-w-md text-center shadow-lg">
            <h3 className="text-lg font-bold mb-4">Confirm Logout</h3>
            <p className="mb-6 text-gray-600">
              Are you sure you want to logout?
            </p>
            <div className="flex justify-center gap-4">
              <button
                onClick={handleLogout}
                className="bg-red-600 hover:bg-red-700 text-white px-5 py-2 rounded-lg font-semibold transition"
              >
                Yes, Logout
              </button>
              <button
                onClick={() => setConfirming(false)}
                className="bg-gray-200 hover:bg-gray-300 text-gray-800 px-5 py-2 rounded-lg font-medium transition"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Join Class Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-11/12 max-w-md shadow-xl">
            <h3 className="text-xl font-bold mb-4 text-indigo-700">
              Join Class
            </h3>
            <form onSubmit={handleJoinClass} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Join ID
                </label>
                <input
                  type="text"
                  value={joinId}
                  onChange={(e) => setJoinId(e.target.value)}
                  placeholder="e.g. phy101-24"
                  className="w-full mt-1 px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-indigo-400 outline-none text-gray-800"
                  required
                />
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-100 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 transition"
                >
                  Join Class
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <AnimatePresence>
        {showPopup && <SidePopup message={msg} isGood={success} />}
      </AnimatePresence>
    </>
  );
};

export default Sidebar;
