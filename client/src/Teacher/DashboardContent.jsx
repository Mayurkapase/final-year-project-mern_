import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { CheckCircle, XCircle, Search } from "lucide-react";

const API_URL = import.meta.env.VITE_URL;

const DashboardContent = ({ userId }) => {
  const [user, setUser] = useState(null);
  const [isLab, setIsLab] = useState(false);
  const [labs, setLabs] = useState([]);
  const [labData, setLabData] = useState([]);
  const [search, setSearch] = useState("");
  const [showRejected, setShowRejected] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    fetchUser();
    fetchLabs();
    fetchRequests();
  }, [userId]);

  const fetchUser = async () => {
    try {
      const res = await axios.get(`${API_URL}/api/user/get/${userId}`);
      setUser(res.data.user);
    } catch (error) {
      console.log(error);
    }
  };

  const fetchLabs = async () => {
    try {
      const res = await axios.get(`${API_URL}/lab/get/${userId}`);
      setLabs(res.data.labs || []);
      setIsLab(res.data.islabs);
    } catch (error) {
      console.log(error);
    }
  };

  const fetchRequests = async () => {
    try {
      const res = await axios.get(
        `${API_URL}/lab/getAllAssignmentRequests/${userId}`
      );
      setLabData(res.data.labs || []);
    } catch (error) {
      console.log(error);
    }
  };

  const filterItems = (items) => {
    if (!search.trim()) return items;
    return items.filter((r) =>
      r.studentName.toLowerCase().includes(search.toLowerCase())
    );
  };

  const openLab = (id) => navigate(`lab/${id}`);

  const handleAction = async (assignmentId, studentId, status) => {
    try {
      await axios.post(`${API_URL}/lab/updatePermission`, {
        assignmentId,
        studentId,
        permission: status,
      });
      fetchRequests();
    } catch (error) {
      console.log(error);
    }
  };

  const getAllPending = () => {
    let pending = [];
    labData.forEach((lab) =>
      lab.assignments.forEach((a) =>
        a.pending.forEach((req) =>
          pending.push({
            ...req,
            assignmentId: a.assignmentId,
            assignmentName: a.title || a.assignmentName || a.assignmentTitle || "",
          })
        )
      )
    );
    return pending;
  };

  const getAllRejected = () => {
    let rejected = [];
    labData.forEach((lab) =>
      lab.assignments.forEach((a) =>
        a.rejected.forEach((req) =>
          rejected.push({
            ...req,
            assignmentId: a.assignmentId,      
          studentId: req.studentId, 
            assignmentName: a.title || a.assignmentName || a.assignmentTitle || "",
          })
        )
      )
    );
    return rejected;
  };

  const pendingList = filterItems(getAllPending());
  const rejectedList = filterItems(getAllRejected());

  return (
    <div className="flex-1 py-6 px-4 bg-[#f5f6fa] min-h-screen">

      {/* HEADER */}
      <h2 className="text-3xl font-semibold text-gray-800 mb-8">
        Welcome back, {user?.name} 👋
      </h2>

      {/* LAB CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 mb-10">
        {isLab ? (
          labs.map((lab, idx) => (
            <div
              key={idx}
              className="flex flex-col justify-between text-white rounded-xl shadow-lg px-6 py-5 h-40 bg-gradient-to-r from-purple-500 to-indigo-600 hover:scale-[1.02] transition-all duration-200"
            >
              <h3 className="text-xl font-bold text-white">{lab.labName}</h3>
              <p className="text-sm text-gray-200 mt-1">
                {lab.studentsCount} Students Enrolled
              </p>

              <button
                onClick={() => openLab(lab._id)}
                className="mt-4 self-start flex items-center gap-2 bg-white hover:bg-amber-200 text-green-800 border border-gray-300 px-4 py-2 rounded-lg font-medium shadow-sm hover:shadow-md transition"
              >
                Open <CheckCircle size={18} />
              </button>
            </div>
          ))
        ) : (
          <div className="col-span-3 bg-white border border-gray-200 p-6 rounded-xl shadow-sm text-center">
            <h2 className="text-lg font-semibold text-gray-800">
              No Labs Yet
            </h2>
            <p className="text-gray-500 mt-1">Create your first class to begin.</p>
          </div>
        )}
      </div>

      {/* SEARCH BAR */}
      <div className="flex items-center mb-8 gap-4">
        <div className="flex items-center gap-3 bg-gray-100 text-gray-800 p-3 rounded-xl shadow-sm border w-full">
          <Search size={20} className="text-gray-800" />
          <input
            type="text"
            className="w-full outline-none"
            placeholder="Search student name…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <button
          onClick={() => setShowRejected(!showRejected)}
          className="px-4 py-2 bg-gray-100 text-gray-700 border rounded-lg hover:bg-gray-200 transition"
        >
          {showRejected ? "Hide Rejected" : "Show Rejected"}
        </button>
      </div>

      {/* PENDING REQUESTS */}
      <div className="rounded-xl border border-indigo-200 bg-indigo-50 p-4 mb-6">
        <h3 className="text-lg font-semibold text-indigo-700 mb-3">
          Pending Requests
        </h3>

        {pendingList.length === 0 ? (
          <p className="text-gray-500 text-sm">No pending requests</p>
        ) : (
          pendingList.map((req, i) => (
            <div
              key={i}
              className="p-4 bg-white border border-gray-200 rounded-lg mb-3 shadow-sm flex justify-between items-center"
            >
              <div>
                <p className="font-medium text-gray-800">{req.studentName}</p>
                <p className="text-xs text-gray-500">
                  {new Date(req.requestedAt).toLocaleString()}
                </p>
                <p className="text-sm text-gray-700 mt-1">
                  Requesting for assignment:{" "}
                  <span className="font-semibold text-indigo-700">
                    {req.assignmentName}
                  </span>
                </p>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() =>
                    handleAction(req.assignmentId, req.studentId, "yes")
                  }
                  className="px-4 py-1.5 rounded-lg bg-green-600 text-white hover:bg-green-700 transition flex items-center gap-1"
                >
                  <CheckCircle size={18} /> Accept
                </button>
                <button
                  onClick={() =>
                    handleAction(req.assignmentId, req.studentId, "no")
                  }
                  className="px-4 py-1.5 rounded-lg bg-red-600 text-white hover:bg-red-700 transition flex items-center gap-1"
                >
                  <XCircle size={18} /> Reject
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* REJECTED REQUESTS */}
      {showRejected && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4">
          <h3 className="text-lg font-semibold text-red-700 mb-3">
            Rejected Requests
          </h3>

          {rejectedList.length === 0 ? (
            <p className="text-gray-500 text-sm">No rejected requests</p>
          ) : (
            rejectedList.map((req, i) => (
              <div
                key={i}
                className="p-4 bg-white border border-gray-200 rounded-lg mb-3 shadow-sm flex justify-between"
              >
                <div>
                  <p className="font-medium text-gray-800">{req.studentName}</p>
                  <p className="text-xs text-gray-500">
                    {new Date(req.requestedAt).toLocaleString()}
                  </p>
                  <p className="text-sm text-gray-700 mt-1">
                    Requesting for assignment:{" "}
                    <span className="font-semibold text-red-700">
                      {req.assignmentName}
                    </span>
                  </p>
                </div>

                <button
                  onClick={() =>
                    handleAction(req.assignmentId, req.studentId, "yes")
                  }
                  className="px-4 py-1.5 rounded-lg bg-green-600 text-white hover:bg-green-700 transition flex items-center gap-1"
                >
                  <CheckCircle size={18} /> Accept
                </button>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};

export default DashboardContent;
