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
import { CheckCircle, XCircle, Lock, Clock, Award } from "lucide-react";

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

const API_URL = import.meta.env.VITE_URL;

const StatusBadge = ({ status }) => {
  const configs = {
    pending: { color: "bg-yellow-500", icon: <Clock size={16} />, text: "Pending" },
    submitted: { color: "bg-blue-500", icon: <CheckCircle size={16} />, text: "Submitted" },
    locked: { color: "bg-gray-600", icon: <Lock size={16} />, text: "Locked" },
  };
  const config = configs[status] || configs.pending;
  return (
    <span className={`inline-flex items-center gap-1 text-sm px-3 py-1 rounded-full text-white ${config.color}`}>
      {config.icon} {config.text}
    </span>
  );
};

const formatTime = (secs) => {
  const m = Math.floor(secs / 60);
  const s = secs % 60;
  return `${m}m ${s}s`;
};

const StudentAnalytics = () => {
  const { id } = useParams();
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedLabIndex, setSelectedLabIndex] = useState(0);

  useEffect(() => {
    const fetchStudent = async () => {
      try {
        setLoading(true);
        const res = await axios.get(`${API_URL}/student/getData/${id}`);
        setStudent(res.data.student);
      } catch (err) {
        console.error(err);
        setError("Failed to load student data");
      } finally {
        setLoading(false);
      }
    };
    fetchStudent();
  }, [id]);

  if (loading)
    return (
      <div className="flex justify-center items-center h-40">
        <div className="w-6 h-6 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );

  if (error) return <div className="text-center text-red-600 mt-6">{error}</div>;
  if (!student) return <div className="text-center text-gray-500 mt-6">No student data available</div>;
  if (!student.labs || student.labs.length === 0) return <div className="text-center text-gray-500 mt-6">No data available</div>;

  const selectedLab = student.labs[selectedLabIndex];

  const hasAssignments = selectedLab.assignments && selectedLab.assignments.length > 0;

  const assignmentTitles = hasAssignments ? selectedLab.assignments.map((a) => a.title || "Untitled") : [];
  const marksObtainedData = hasAssignments ? selectedLab.assignments.map((a) => a.marksObtained || 0) : [];
  const totalMarksData = hasAssignments ? selectedLab.assignments.map((a) => a.totalMarks || 0) : [];
  const testCasesPassedData = hasAssignments ? selectedLab.assignments.map((a) => a.testCasesPassed || 0) : [];
  const totalTestCasesData = hasAssignments ? selectedLab.assignments.map((a) => a.totalTestCases || 0) : [];

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-8">
      {/* Lab Selector */}
      <div className="flex flex-wrap justify-center gap-4 mb-8">
        {student.labs.map((lab, idx) => (
          <button
            key={lab.labId || lab._id}
            onClick={() => setSelectedLabIndex(idx)}
            className={`px-5 py-2 rounded-full font-semibold transition-all duration-300 ${
              selectedLabIndex === idx
                ? "bg-indigo-600 text-white scale-105 shadow-lg"
                : "bg-gray-200 text-gray-700 hover:bg-gray-300"
            }`}
          >
            {lab.labName}
          </button>
        ))}
      </div>

      {/* Analytics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-indigo-50 shadow-md rounded-xl p-5 text-center hover:shadow-lg transition-shadow">
          <div className="text-gray-600 text-sm flex justify-center items-center gap-2 mb-2">
            <Award size={16} /> Total Marks
          </div>
          <div className="text-2xl font-bold text-indigo-700">{selectedLab.analytics?.totalMarks || 0}</div>
        </div>
        <div className="bg-green-50 shadow-md rounded-xl p-5 text-center hover:shadow-lg transition-shadow">
          <div className="text-gray-600 text-sm flex justify-center items-center gap-2 mb-2">
            <CheckCircle size={16} /> Completed Assignments
          </div>
          <div className="text-2xl font-bold text-green-700">{selectedLab.analytics?.completedAssignments || 0}</div>
        </div>
        <div className="bg-yellow-50 shadow-md rounded-xl p-5 text-center hover:shadow-lg transition-shadow">
          <div className="text-gray-600 text-sm flex justify-center items-center gap-2 mb-2">
            <Clock size={16} /> Avg Time
          </div>
          <div className="text-2xl font-bold text-yellow-700">{formatTime(selectedLab.analytics?.avgTimeTaken || 0)}</div>
        </div>
        <div className="bg-purple-50 shadow-md rounded-xl p-5 text-center hover:shadow-lg transition-shadow">
          <div className="text-gray-600 text-sm flex justify-center items-center gap-2 mb-2">
            <CheckCircle size={16} /> Coding Score
          </div>
          <div className="text-2xl font-bold text-purple-700">{selectedLab.analytics?.codingScore || 0}</div>
        </div>
      </div>

      {/* Charts */}
      {hasAssignments ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <div className="bg-white shadow-md rounded-xl p-5">
            <h4 className="text-gray-800 font-semibold mb-4 text-center">Marks per Assignment</h4>
            <Bar
              data={{
                labels: assignmentTitles,
                datasets: [
                  { label: "Marks Obtained", data: marksObtainedData, backgroundColor: "#4f46e5" },
                  { label: "Total Marks", data: totalMarksData, backgroundColor: "#10b981" },
                ],
              }}
              options={{
                responsive: true,
                plugins: { legend: { position: "top" } },
                scales: { y: { beginAtZero: true } },
              }}
            />
          </div>

          <div className="bg-white shadow-md rounded-xl p-5">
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
              options={{
                responsive: true,
                plugins: { legend: { position: "top" } },
                scales: { y: { beginAtZero: true } },
              }}
            />
          </div>
        </div>
      ) : (
        <div className="text-center text-gray-500 mb-8">No assignment data available</div>
      )}

      {/* Assignments Cards */}
      {hasAssignments ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {selectedLab.assignments.map((a) => (
            <div
              key={a.assignmentId || a._id}
              className="bg-white shadow-lg rounded-2xl p-5 flex flex-col justify-between hover:shadow-2xl transition-shadow duration-300"
            >
              <div className="flex justify-between items-center mb-3">
                <h4 className="text-lg font-semibold text-gray-800">{a.title || "Untitled"}</h4>
                <StatusBadge status={a.status} />
              </div>

              <div className="flex flex-wrap gap-3 text-sm text-gray-700 mb-3">
                <div className="bg-indigo-50 text-indigo-700 px-2 py-1 rounded-full">
                  Marks: {a.marksObtained}/{a.totalMarks}
                </div>
                <div className="bg-green-50 text-green-700 px-2 py-1 rounded-full">
                  Test Cases: {a.testCasesPassed}/{a.totalTestCases}
                </div>
                <div className="bg-yellow-50 text-yellow-700 px-2 py-1 rounded-full">
                  Time: {formatTime(a.timeTaken)}
                </div>
                <div className="bg-purple-50 text-purple-700 px-2 py-1 rounded-full">
                  Quality: {a.codeQuality}
                </div>
              </div>

              <div className="flex justify-between items-center mt-2">
                <div>
                  {a.plagiarismStatus !== "Not Copied" ? (
                    <div className="flex items-center text-red-500 gap-1">
                      <XCircle size={16} /> Plagiarism
                    </div>
                  ) : (
                    <div className="flex items-center text-green-500 gap-1">
                      <CheckCircle size={16} /> No Plagiarism
                    </div>
                  )}
                </div>
                <div className="font-semibold text-gray-800">
                  Result: {a.resultStatus.toUpperCase()}
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center text-gray-500">No assignments available</div>
      )}
    </div>
  );
};

export default StudentAnalytics;
