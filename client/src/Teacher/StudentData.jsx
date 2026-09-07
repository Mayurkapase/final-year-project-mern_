// StudentData.jsx
import React, { useEffect, useState } from "react";
import axios from "axios";
import { useParams } from "react-router-dom";
import { Bar, Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import {
  CheckCircle,
  XCircle,
  Lock,
  Clock,
  Award,
  Copy,
  Eye,
} from "lucide-react";
import { motion } from "framer-motion";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

const API_URL = import.meta.env.VITE_URL || ""; // ensure VITE_URL set

const StatusBadge = ({ status }) => {
  const configs = {
    pending: { color: "bg-yellow-500", icon: <Clock size={16} />, text: "Pending" },
    submitted: { color: "bg-blue-600", icon: <CheckCircle size={16} />, text: "Submitted" },
    locked: { color: "bg-gray-600", icon: <Lock size={16} />, text: "Locked" },
  };
  const config = configs[status] || configs.pending;
  return (
    <span
      className={`inline-flex items-center gap-2 text-sm px-3 py-1 rounded-full text-white ${config.color} shadow-sm`}
    >
      {config.icon} <span className="font-medium">{config.text}</span>
    </span>
  );
};

const formatTime = (secs) => {
  const m = Math.floor(secs / 60);
  const s = secs % 60;
  return `${m}m ${s}s`;
};

const StudentData = () => {
  const { studentId } = useParams();
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedLabIndex, setSelectedLabIndex] = useState(0);

  // Modal state
  const [showCode, setShowCode] = useState(false);
  const [currentCode, setCurrentCode] = useState("");
  const [currentTitle, setCurrentTitle] = useState("");

  useEffect(() => {
    const fetchStudent = async () => {
      try {
        setLoading(true);
        const res = await axios.get(`${API_URL}/student/getData/${studentId}`);
        setStudent(res.data.student);
        // default lab index 0 is okay; if none, keep null handling
      } catch (err) {
        console.error(err);
        setError("Failed to load student data");
      } finally {
        setLoading(false);
      }
    };
    if (studentId) fetchStudent();
  }, [studentId]);

  // Loading / error UI
  if (loading)
    return (
      <div className="flex justify-center items-center h-56">
        <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );

  if (error) return <div className="text-center text-red-600 mt-6">{error}</div>;
  if (!student) return <div className="text-center text-gray-500 mt-6">No data found</div>;

  // Safety: if no labs exist
  const labs = Array.isArray(student.labs) ? student.labs : [];
  const selectedLab = labs[selectedLabIndex] || labs[0] || { assignments: [], analytics: {} };

  // Chart arrays (guarded)
  const assignmentTitles = (selectedLab.assignments || []).map((a) => a.title || "Untitled");
  const marksObtainedData = (selectedLab.assignments || []).map((a) => a.marksObtained || 0);
  const totalMarksData = (selectedLab.assignments || []).map((a) => a.totalMarks || 0);
  const testCasesPassedData = (selectedLab.assignments || []).map((a) => a.testCasesPassed || 0);
  const totalTestCasesData = (selectedLab.assignments || []).map((a) => a.totalTestCases || 0);

  const openCodeModal = (assignment) => {
    setCurrentTitle(assignment.title || "Untitled");
    setCurrentCode(assignment.code || "/* No code available */");
    setShowCode(true);
  };

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(currentCode);
      // quick visual feedback - could be improved with toast
      alert("Code copied to clipboard");
    } catch (err) {
      alert("Failed to copy");
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between gap-4 mb-4">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900">Student Dashboard</h1>
          <p className="text-sm text-gray-500 mt-1">Overview & assignments for <span className="font-medium">{student.name || "Student"}</span></p>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-right">
            <div className="text-xs text-gray-500">Selected Lab</div>
            <div className="text-sm font-semibold text-indigo-700">{selectedLab.labName || "—"}</div>
          </div>
        </div>
      </div>

      {/* Lab Selector */}
      <div className="flex flex-wrap gap-3 mb-6">
        {labs.length === 0 ? (
          <div className="text-gray-500">No labs available</div>
        ) : (
          labs.map((lab, idx) => (
            <motion.button
              key={lab.labId || lab._id || idx}
              onClick={() => setSelectedLabIndex(idx)}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.03 }}
              whileHover={{ scale: 1.03 }}
              className={`px-5 py-2 rounded-full font-semibold transition-all duration-200 shadow-sm ${
                selectedLabIndex === idx || (selectedLabIndex === 0 && idx === 0)
                  ? "bg-gradient-to-r from-indigo-600 to-indigo-500 text-white shadow-lg"
                  : "bg-white text-gray-700 border border-gray-200 hover:shadow-md"
              }`}
            >
              {lab.labName}
            </motion.button>
          ))
        )}
      </div>

      {/* Analytics Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6 mb-8">
              <div className="bg-indigo-50 shadow-md rounded-xl p-5 text-center hover:shadow-lg transition-shadow">
                <div className="text-gray-600 text-sm flex justify-center items-center gap-2 mb-2">
                  <Award size={20} /> Total Marks
                </div>
                <div className="text-3xl font-bold text-indigo-700">{selectedLab.analytics?.totalMarks || 0}</div>
              </div>
              <div className="bg-green-50 shadow-md rounded-xl p-5 text-center hover:shadow-lg transition-shadow">
                <div className="text-gray-600 text-sm flex justify-center items-center gap-2 mb-2">
                  <CheckCircle size={25} /> Completed Assignments
                </div>
                <div className="text-3xl font-bold text-green-700">{selectedLab.analytics?.completedAssignments || 0}</div>
              </div>
              <div className="bg-yellow-50 shadow-md rounded-xl p-5 text-center hover:shadow-lg transition-shadow">
                <div className="text-gray-600 text-sm flex justify-center items-center gap-2 mb-2">
                  <Clock size={16} /> Avg Time
                </div>
                <div className="text-3xl font-bold text-yellow-700">{formatTime(selectedLab.analytics?.avgTimeTaken || 0)}</div>
              </div>
              <div className="bg-purple-50 shadow-md rounded-xl p-5 text-center hover:shadow-lg transition-shadow">
                <div className="text-gray-600 text-sm flex justify-center items-center gap-2 mb-2">
                  <CheckCircle size={16} /> Coding Score
                </div>
                <div className="text-3xl font-bold text-purple-700">{selectedLab.analytics?.codingScore || 0}</div>
              </div>
            </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="bg-white rounded-xl shadow p-5">
          <h4 className="text-gray-800 font-semibold mb-4 text-center">Marks per Assignment</h4>
          <Bar
            data={{
              labels: assignmentTitles,
              datasets: [
                { label: "Marks Obtained", data: marksObtainedData, backgroundColor: "#4f46e5" },
                { label: "Total Marks", data: totalMarksData, backgroundColor: "#10b981" },
              ],
            }}
            options={{ responsive: true, plugins: { legend: { position: "top" } }, scales: { y: { beginAtZero: true } } }}
          />
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="bg-white rounded-xl shadow p-5">
          <h4 className="text-gray-800 font-semibold mb-4 text-center">Test Cases per Assignment</h4>
          <Line
            data={{
              labels: assignmentTitles,
              datasets: [
                {
                  label: "Passed Test Cases",
                  data: testCasesPassedData,
                  borderColor: "#4f46e5",
                  backgroundColor: "#4f46e520",
                  tension: 0.4,
                  fill: true,
                },
                {
                  label: "Total Test Cases",
                  data: totalTestCasesData,
                  borderColor: "#10b981",
                  backgroundColor: "#10b98120",
                  tension: 0.4,
                  fill: true,
                },
              ],
            }}
            options={{ responsive: true, plugins: { legend: { position: "top" } }, scales: { y: { beginAtZero: true } } }}
          />
        </motion.div>
      </div>

      {/* Assignment Cards */}
<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
  {(selectedLab.assignments || []).map((a, idx) => {
    const isPass = String(a.resultStatus).toLowerCase() === "pass";
    const isFail = String(a.resultStatus).toLowerCase() === "fail";

    return (
      <motion.div
        key={a.assignmentId || a._id || idx}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: idx * 0.05 }}
        whileHover={{ scale: 1.02 }}
        className={`rounded-2xl p-6 shadow-lg border 
          ${isPass ? "bg-green-50 border-green-300" : ""}
          ${isFail ? "bg-red-50 border-red-300" : ""}
          ${!isPass && !isFail ? "bg-white border-gray-200" : ""}
        `}
      >
        {/* Top Row */}
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            <h3 className="text-lg font-bold text-gray-800">
              {a.title || "Untitled Assignment"}
            </h3>

            {/* Labels */}
            <div className="flex flex-wrap gap-3 mt-4">
  <span className="text-sm bg-indigo-100 text-indigo-700 px-3 py-2 rounded-lg">
    Marks: {a.marksObtained}/{a.totalMarks}
  </span>

  <span className="text-sm bg-green-100 text-green-700 px-3 py-2 rounded-lg">
    Testcases: {a.testCasesPassed}/{a.totalTestCases}
  </span>

  <span className="text-sm bg-yellow-100 text-yellow-700 px-3 py-2 rounded-lg">
    Time: {formatTime(a.timeTaken || 0)}
  </span>

  <span className="text-sm bg-purple-100 text-purple-700 px-3 py-2 rounded-lg">
    Quality: {a.codeQuality ?? "N/A"}
  </span>
</div>

          </div>

          {/* Status & Result */}
          <div className="flex flex-col items-end gap-2">
            <StatusBadge status={a.status} />
            <div
              className={`text-sm font-semibold ${
                isPass ? "text-green-700" : isFail ? "text-red-700" : "text-gray-700"
              }`}
            >
              Result: <span className="uppercase">{a.resultStatus || "N/A"}</span>
            </div>
          </div>
        </div>

        {/* Bottom Row */}
        <div className="mt-5 flex items-center justify-between gap-3">
          {/* Plagiarism */}
          <div className="flex items-center gap-2 text-sm">
            {a.plagiarismStatus !== "Not Copied" ? (
              <span className="flex items-center gap-1 text-red-500 font-medium">
                <XCircle size={16} /> Plagiarism
              </span>
            ) : (
              <span className="flex items-center gap-1 text-green-600 font-medium">
                <CheckCircle size={16} /> No Plagiarism
              </span>
            )}
          </div>

          {/* Button */}
          <button
            onClick={() => openCodeModal(a)}
            className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r 
            from-blue-600 to-indigo-600 text-white rounded-lg shadow hover:scale-105 
            transition-all"
          >
            <Eye size={16} /> Show Code
          </button>
        </div>
      </motion.div>
    );
  })}
</div>


      {/* CODE POPUP MODAL */}
      {showCode && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        >
          <motion.div
            initial={{ scale: 0.95, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            transition={{ duration: 0.18 }}
            className="bg-white max-w-3xl w-full rounded-xl shadow-2xl overflow-hidden"
          >
            <div className="flex items-center justify-between p-4 border-b">
              <div>
                <h3 className="text-lg font-semibold text-gray-800">{currentTitle}</h3>
                <p className="text-xs text-gray-500">Assignment code</p>
              </div>

              <div className="flex items-center gap-3">
                <button
                  onClick={copyToClipboard}
                  className="inline-flex items-center gap-2 px-3 py-1.5 bg-yellow-500 hover:bg-amber-700 rounded-md text-sm text-white"
                >
                  <Copy size={14} /> Copy
                </button>

                <button
                  onClick={() => setShowCode(false)}
                  className="px-3 py-1.5 rounded-md text-gray-500 hover:bg-gray-100"
                >
                  ✕
                </button>
              </div>
            </div>

            <div className="p-5 bg-gray-900 text-sm text-green-200 max-h-[60vh] overflow-auto">
              <pre className="whitespace-pre-wrap break-words select-text">{currentCode}</pre>
            </div>
          </motion.div>
        </motion.div>
      )}
    </div>
  );
};

export default StudentData;
