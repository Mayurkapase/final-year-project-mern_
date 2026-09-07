import { React, useState, useEffect } from "react";
import Calendar from "react-calendar";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { Pencil } from "lucide-react";

const API_URL = import.meta.env.VITE_URL;

const RightSidebar = ({ userId }) => {
  const [user, setUser] = useState(null);
  const [photo, setPhoto] = useState("");
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [requests, setRequests] = useState([]);
  const navigate = useNavigate();

  // Fetch user data
  useEffect(() => {
    const fetchUser = async () => {
      try {
        const response = await axios.get(`${API_URL}/api/user/get/${userId}`);
        setPhoto(response.data.user.photo);
        setUser(response.data.user);
      } catch (error) {
        console.error("Error fetching user:", error);
      }
    };
    fetchUser();
  }, [userId]);

  // Handle online/offline status
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  // Fetch lab join requests for teacher
  useEffect(() => {
    const fetchRequests = async () => {
      try {
        const res = await axios.get(`${API_URL}/lab/getRequest/${userId}`);
        console.log(res.data);
        setRequests(Array.isArray(res.data.pendingRequests) ? res.data.pendingRequests : []);
      } catch (err) {
        console.error("Error fetching requests:", err);
        setRequests([]);
      }
    };
    fetchRequests();
  }, [userId]);

  // Handle Accept / Reject
  const handleRequest = async (labId, studentId, action) => {
    try {
      await axios.post(`${API_URL}/lab/handleRequest/${userId}`, {
        labId,
        studentId,
        action, // "accept" or "reject"
      });

      setRequests((prev) =>
        prev.filter((r) => !(r.labId === labId && r.studentId === studentId))
      );
    } catch (err) {
      console.error(`Error ${action}ing request:`, err);
      alert(`Failed to ${action} request.`);
    }
  };

  return (
    <div className="p-6 flex flex-col gap-4 bg-gray-100 text-gray-900 min-h-screen">
      {/* Profile */}
      <div className="flex items-center gap-4 p-3 bg-white rounded-xl shadow-sm hover:shadow-md transition">
        <img
          src={photo || "https://via.placeholder.com/48"}
          alt="Profile"
          referrerPolicy="no-referrer"
          className="w-12 h-12 rounded-full border-2 border-indigo-500 shadow-sm"
        />

        <div className="flex items-start justify-between gap-2 mt-2 w-full">
          <div>
            <h4 className="text-base font-semibold text-slate-800">{user?.name}</h4>
            <p className="text-sm text-gray-500 capitalize">{user?.role}</p>
            <div className="flex items-center gap-1 mt-1">
              <span
                className={`h-2.5 w-2.5 rounded-full ${
                  isOnline ? "bg-green-700 animate-pulse" : "bg-red-500"
                }`}
              ></span>
              <p
                className={`text-xs font-medium ${
                  isOnline ? "text-green-600" : "text-red-600"
                }`}
              >
                {isOnline ? "Online" : "Offline"}
              </p>
            </div>
          </div>

          <button
            onClick={() => navigate(`/user/t/${userId}/profile`)}
            className="flex items-center gap-1 text-indigo-600 hover:text-indigo-800 text-sm font-medium px-2 py-1 rounded-md hover:bg-indigo-50 transition"
          >
            <Pencil size={14} /> Edit
          </button>
        </div>
      </div>

      {/* Calendar */}
      <Calendar className="rounded-lg border border-gray-300 p-2 text-sm" />

      {/* Lab Join Requests */}
      <div className="border-t pt-4">
        <h4 className="font-semibold text-sm text-slate-800 mb-3">Lab Join Requests</h4>

        {requests.length === 0 ? (
          <p className="text-gray-500 text-sm">No pending requests at the moment.</p>
        ) : (
          <ul className="space-y-2 text-sm">
            {requests.map((req, index) => (
              <li
                key={`${req.labId}-${req.studentId}-${index}`}
                className="flex justify-between items-center bg-gray-100 hover:bg-gray-200 px-3 py-2 rounded-lg transition"
              >
                <div>
                  <p className="text-slate-700 font-medium">{req.studentName || "Not Set"}</p>
                  <p className="text-xs text-gray-500">{req.labName || "Not Set"}</p>
                  <p className="text-xs text-gray-400">
  Requested at: {new Date(req.requestedAt).toLocaleDateString()}
</p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleRequest(req.labId, req.studentId, "accept")}
                    className="px-2 py-1 bg-green-500 hover:bg-green-600 text-white text-xs rounded-md transition"
                  >
                    Accept
                  </button>
                  <button
                    onClick={() => handleRequest(req.labId, req.studentId, "reject")}
                    className="px-2 py-1 bg-red-500 hover:bg-red-600 text-white text-xs rounded-md transition"
                  >
                    Reject
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

export default RightSidebar;
