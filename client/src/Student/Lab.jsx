import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  CheckCircle,
  XCircle,
  BookOpen,
  ArrowLeft,
  BugPlay,
  MessageSquare,
} from "lucide-react";
import { useParams, useNavigate } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import SidePopup from "../components/SidePopup";

const API_URL = import.meta.env.VITE_URL;
const CLICK_THRESHOLD = 5; // after this warning popup will show

const Lab = () => {
  const { id, labId } = useParams(); // id = studentId
  const navigate = useNavigate();

  const [lab, setLab] = useState(null);
  const [assignments, setAssignments] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showPopup, setShowPopup] = useState(false);
  const [msg, setMsg] = useState("");
  const [success, setSuccess] = useState(false);

  const handlePopup = (isSuccess, message) => {
    setMsg(message);
    setSuccess(isSuccess);
    setShowPopup(true);
    setTimeout(() => setShowPopup(false), 3000);
  };

  useEffect(() => {
    const fetchLabDetails = async () => {
      try {
        const response = await axios.post(`${API_URL}/lab/get`, { id: labId });
        setLab(response.data.lab);
        setAssignments(response.data.assignments);
      } catch (error) {
        console.error("Error fetching lab:", error);
      } finally {
        setLoading(false);
      }
    };

    if (labId) fetchLabDetails();
  }, [labId]);

  const getDifficultyStyle = (difficulty) => {
    switch (difficulty) {
      case "easy":
        return "bg-green-100 text-green-700 border-green-400";
      case "medium":
        return "bg-yellow-100 text-yellow-700 border-yellow-400";
      case "hard":
        return "bg-red-100 text-red-700 border-red-400";
      default:
        return "bg-gray-100 text-gray-600 border-gray-300";
    }
  };

 const handleStartClick = async (assignmentId) => {
  try {
   const res = await axios.get(
  `${API_URL}/assignment/check-permission/${id}/${assignmentId}`
);

console.log("Backend response:", res.data);

let permission = null;

if (res.data.data && res.data.success) {
  permission = res.data.data;
}
if (res.data.message === "request sent successfully") {
  handlePopup(true, "Request sent successfully!");
      return;
}
    else if (permission === "no") {
      handlePopup(false, "Your request was rejected by teacher!");
      return;
    }
    else if (permission === "pending") {
      handlePopup(false, "Your request is still pending!");
      return;
    }

    if (permission === "yes") {
     const response = await axios.post(`${API_URL}/assignment/check`, {
      userId: id,
      assignmentId,
    });

    if (response.data.submitted) {
      handlePopup(false, "You already submitted this assignment!");
    } else if (
      !response.data.assignment.isOpen ||
      response.data.assignment.testCases.length === 0
    ) {
      handlePopup(false, "Assignment is not open yet!");
    } else {
      handlePopup(true, "Permission granted, starting assignment…");
      setTimeout(() => navigate(`solve/${assignmentId}`), 800);
    }
    }
   

  } catch (error) {
    console.error("Start error:", error);
    handlePopup(false, "Something went wrong.");
  }
};


  if (loading) {
    return (
      <div className="p-8 text-gray-800 text-center animate-pulse">
        Loading Lab Details...
      </div>
    );
  }

  if (!lab) {
    return <div className="p-8 text-center text-red-500">Lab not found.</div>;
  }

  return (
    <div className="p-6 lg:p-10 min-h-screen border-2 rounded-2xl border-gray-200 bg-gray-50">
      {/* Back Button */}
      <button
        onClick={() => navigate(-1)}
        className="flex items-center text-xl text-indigo-600 hover:text-indigo-800 mb-6 transition"
      >
        <ArrowLeft className="mr-1" size={25} />
        Back
      </button>

      {/* Lab Header */}
      <div className="mb-8 border-b pb-4">
        <h2 className="text-3xl font-bold text-slate-800 flex items-center gap-2">
          {lab.labName}
          {lab.active ? (
            <CheckCircle size={20} className="text-green-500" title="Active" />
          ) : (
            <XCircle size={20} className="text-red-500" title="Inactive" />
          )}
        </h2>
        <p className="text-sm text-gray-500 mt-1">
          Assignments available: {assignments?.length || 0}
        </p>
      </div>

      {/* Assignments Section */}
      <div>
        <h3 className="text-2xl text-slate-700 font-semibold flex items-center gap-2 mb-5">
          <BookOpen size={22} className="text-indigo-600" />
          Your Assignments
        </h3>

        {assignments && assignments.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {assignments.map((assignment, index) => {
              const difficultyBorder =
                assignment.difficulty === "easy"
                  ? "border-green-500"
                  : assignment.difficulty === "medium"
                  ? "border-yellow-500"
                  : "border-red-500";

              return (
                <div
                  key={assignment._id || index}
                  className={`bg-white relative rounded-xl shadow-lg p-5 border-2 ${difficultyBorder} transition hover:shadow-xl duration-300`}
                >
                  {/* Difficulty badge */}
                  <div
                    className={`absolute top-4 right-4 px-3 py-1 text-xs font-medium rounded-full border ${getDifficultyStyle(
                      assignment.difficulty
                    )}`}
                  >
                    {assignment.difficulty.toUpperCase()}
                  </div>

                  {/* Assignment Info */}
                  <p className="text-sm font-semibold text-gray-500 mb-1">
                    Assignment #{index + 1}
                  </p>
                  <h4 className="text-lg font-bold text-indigo-700 mb-2">
                    {assignment.title}
                  </h4>
                  <p className="text-sm text-gray-600 mb-1">
                    Deadline:{" "}
                    {new Date(assignment.deadline).toLocaleDateString()}
                  </p>
                  <p className="text-sm text-gray-600 mb-1">
                    Marks: {assignment.marks}
                  </p>

                  {/* Action Buttons */}
                  <div className="flex justify-end gap-3 mt-4 flex-wrap">
                    <button
                      onClick={() => handleStartClick(assignment._id)}
                      className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-md text-sm font-medium shadow transition"
                    >
                      <BugPlay size={18} />
                      Start
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="text-gray-700 italic mt-4">
            No assignments available yet.
          </p>
        )}
      </div>

      {/* Popup Message */}
      <AnimatePresence>
        {showPopup && <SidePopup message={msg} isGood={success} />}
      </AnimatePresence>
    </div>
  );
};

export default Lab;
