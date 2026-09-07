import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  CheckCircle,
  XCircle,
  BookOpen,
  ArrowLeft,
  PlusCircle,
  BugPlay,
  BarChart2,
  Edit,
  Trash2,
} from "lucide-react";
import { useParams, useNavigate } from "react-router-dom";

const API_URL = import.meta.env.VITE_URL;

const Lab = () => {
  const { id, labId } = useParams();
  const navigate = useNavigate();

  const [lab, setLab] = useState(null);
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLabDetails = async () => {
      try {
        const response = await axios.post(`${API_URL}/lab/get`, { id: labId });
        setLab(response.data.lab);
        setAssignments(response.data.assignments || []);
      } catch (error) {
        console.error("Error fetching lab:", error);
      } finally {
        setLoading(false);
      }
    };
    if (labId) fetchLabDetails();
  }, [labId]);

  if (loading) return <div className="p-8 text-gray-800 text-center animate-pulse">Loading Lab Details...</div>;
  if (!lab) return <div className="p-8 text-center text-red-500">Lab not found.</div>;

  // --------- Functions for separate actions ---------
  const deleteLab = async () => {
    const confirmName = prompt(`Enter lab name "${lab.labName}" to confirm deletion:`);
    if (confirmName !== lab.labName) return alert("Lab name mismatch!");

    try {
      await axios.delete(`${API_URL}/lab/deleteLab/${lab._id}`, { data: { confirmName } });
      alert("Lab deleted successfully");
      navigate(-1);
    } catch (err) {
      console.error(err);
      alert("Failed to delete lab");
    }
  };

  const toggleLabStatus = async () => {
    try {
      const res = await axios.put(`${API_URL}/lab/toggleStatus/${lab._id}`);
      setLab(res.data.lab);
    } catch (err) {
      console.error(err);
      alert("Failed to toggle lab status");
    }
  };

  const deleteAssignment = async (assignmentId) => {
    if (!window.confirm("Are you sure you want to delete this assignment?")) return;
    try {
      await axios.delete(`${API_URL}/lab/deleteAssignment/${assignmentId}`);
      setAssignments((prev) => prev.filter((a) => a._id !== assignmentId));
    } catch (err) {
      console.error(err);
      alert("Failed to delete assignment");
    }
  };

  const getDifficultyStyle = (difficulty) => {
    switch (difficulty) {
      case "easy": return "bg-green-100 text-green-700 border-green-400";
      case "medium": return "bg-yellow-100 text-yellow-700 border-yellow-400";
      case "hard": return "bg-red-100 text-red-700 border-red-400";
      default: return "bg-gray-100 text-gray-600 border-gray-300";
    }
  };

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
      <div className="mb-8 border-b pb-4 flex justify-between items-start">
        <div>
          <h2 className="text-3xl font-bold text-slate-800 flex items-center gap-2">
            {lab.labName}
            {lab.active ? (
              <CheckCircle size={20} className="text-green-500" title="Active" />
            ) : (
              <XCircle size={20} className="text-red-500" title="Inactive" />
            )}
          </h2>
          <p className="text-sm text-gray-500 mt-1">{lab.studentsCount} student(s) enrolled</p>
          <p className="text-sm text-gray-500 mt-1">Join ID : {lab.joinId}</p>
        </div>

        {/* Corner buttons for lab */}
        <div className="flex gap-3 mt-2">
          <button
            onClick={toggleLabStatus}
            className={`px-4 py-2 rounded-xl text-white ${lab.active ? "bg-red-500 hover:bg-red-600" : "bg-green-500 hover:bg-green-600"} shadow transition`}
          >
            {lab.active ? "Close Lab" : "Open Lab"}
          </button>
          <button
            onClick={deleteLab}
            className="px-4 py-2 rounded-xl bg-gray-700 hover:bg-gray-800 text-white shadow transition"
          >
            Delete Lab
          </button>
        </div>
      </div>

      {/* Assignments Section */}
      <div>
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-2xl text-slate-700 font-semibold flex items-center gap-2">
            <BookOpen size={22} className="text-indigo-600" />
            Assignments
          </h3>
          <button
            onClick={() => navigate(`assignment/create`)}
            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm px-4 py-2 rounded-xl shadow-sm transition"
          >
            <PlusCircle size={18} />
            Create
          </button>
        </div>

        {assignments.length > 0 ? (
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
                  <p className="text-sm font-semibold text-gray-500 mb-1">Sr No: {index + 1}</p>
                  <h4 className="text-lg font-bold text-indigo-700 mb-2">{assignment.title}</h4>
                  <p className="text-sm text-gray-600 mb-1">
                    Deadline: {new Date(assignment.deadline).toLocaleDateString()}
                  </p>
                  <p className="text-sm text-gray-600 mb-1">Marks: {assignment.marks}</p>
                  <p className="text-sm text-gray-600 mb-1">
                    Attempted by: {assignment.attempts?.length || 0} student(s)
                  </p>

                  {/* Action Buttons */}
                  <div className="flex justify-end gap-3 mt-4">
                    <button
                      onClick={() => navigate(`test/${assignment._id}`)}
                      className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-md text-sm font-medium shadow transition"
                    >
                      <BugPlay size={18} />
                      Test
                    </button>

                    <button
                      onClick={() => navigate(`update/${assignment._id}`)}
                      className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-md text-sm font-medium shadow transition"
                    >
                      <Edit size={18} />
                      Update
                    </button>

                    <button
                      onClick={() => deleteAssignment(assignment._id)}
                      className="flex items-center gap-2 bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-md text-sm font-medium shadow transition"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="text-gray-700 italic mt-4">No assignments available for this lab.</p>
        )}
      </div>
    </div>
  );
};

export default Lab;
