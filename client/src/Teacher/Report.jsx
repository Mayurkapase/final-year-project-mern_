import React, { useEffect, useState } from "react";
import axios from "axios";
import { Search, Download, FileText, Loader2, BarChart3 } from "lucide-react";
import { useParams, useNavigate } from "react-router-dom";
import SidePopup from "../components/SidePopup";
import { AnimatePresence } from "framer-motion";
const API_URL = import.meta.env.VITE_URL;

const Report = () => {
  const { id: userId } = useParams();
  const [activeTab, setActiveTab] = useState("recent");
  const [reports, setReports] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [showPopup, setShowPopup] = useState(false);
  const [msg, setMsg] = useState("");
  const [success, setSuccess] = useState(false);

  // Fetch Reports
  useEffect(() => {
    if (activeTab === "recent") {
      const fetchReports = async () => {
        setLoading(true);
        setErrorMsg("");
        try {
          const res = await axios.get(`${API_URL}/route/getReports/${userId}`);
          const data = Array.isArray(res.data)
            ? res.data
            : res.data?.reports || [];
          setReports(data);
          console.log(data);
        } catch (err) {
          console.error("Error fetching reports:", err);
          setErrorMsg("Failed to fetch reports.");
          setReports([]);
        } finally {
          setLoading(false);
        }
      };
      fetchReports();
    }
  }, [activeTab]);

  // Fetch Assignments
  useEffect(() => {
    if (activeTab === "generate") {
      const fetchAssignments = async () => {
        setLoading(true);
        setErrorMsg("");
        try {
          const res = await axios.get(
            `${API_URL}/route/getAllAssignments/${userId}`
          );
          const data = Array.isArray(res.data.assignments)
            ? res.data.assignments
            : [];
          setAssignments(data);
        } catch (err) {
          console.error("Error fetching assignments:", err);
          setErrorMsg("Failed to fetch assignments.");
          setAssignments([]);
        } finally {
          setLoading(false);
        }
      };
      fetchAssignments();
    }
  }, [activeTab]);

  // Filters
  const filteredReports = Array.isArray(reports)
    ? reports.filter((r) =>
        r.reportName?.toLowerCase().includes(searchTerm.toLowerCase())
      )
    : [];

  const filteredAssignments = Array.isArray(assignments)
    ? assignments.filter((a) =>
        a.assignmentName?.toLowerCase().includes(searchTerm.toLowerCase())
      )
    : [];

  // Actions
  const handleDownload = async (reportId, reportName) => {
    try {
      const res = await axios.get(
        `${API_URL}/route/reports/download/${reportId}`,
        {
          responseType: "blob", // important for PDF
        }
      );

      // Create a blob from response
      const blob = new Blob([res.data], { type: "application/pdf" });
      const url = window.URL.createObjectURL(blob);

      // Create a temporary link to download
      const link = document.createElement("a");
      link.href = url;
      link.download = `${reportName}.pdf`; // set file name
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      handlePopup(true, "Downloaded Successfully!");
    } catch (err) {
      handlePopup(false, "Error downloading report");
      console.error("Error downloading report:", err);
      alert("Error downloading report.");
    }
  };

  const handleGenerate = async (assignmentId) => {
    try {
      setLoading(true);
      const res = await axios.post(
        `${API_URL}/route/generateReport/${userId}/${assignmentId}`
      );
      handlePopup(true, "Report generated successfully!");
      setActiveTab("recent");
    } catch (err) {
      console.error("Error generating report:", err);
      handlePopup(false, "Error generating report");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 bg-gray-100 text-gray-900 min-h-screen">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <button
          onClick={() => setActiveTab("recent")}
          className={`px-4 py-2 rounded-lg font-semibold transition-all ${
            activeTab === "recent"
              ? "bg-blue-500 text-white"
              : "bg-white border border-gray-300 hover:bg-gray-200"
          }`}
        >
          Recent Reports
        </button>

        <div className="flex flex-col items-center">
          <BarChart3 size={28} className="text-yellow-500 animate-pulse mb-1" />
          <h1 className="text-2xl font-bold tracking-wide text-gray-900">
            Reports Dashboard
          </h1>
        </div>

        <button
          onClick={() => setActiveTab("generate")}
          className={`px-4 py-2 rounded-lg font-semibold transition-all ${
            activeTab === "generate"
              ? "bg-green-500 text-white"
              : "bg-white border border-gray-300 hover:bg-gray-200"
          }`}
        >
          Generate Report
        </button>
      </div>

      {/* Search Bar */}
      <div className="flex items-center gap-2 mb-4 bg-white border border-gray-300 p-2 rounded-lg">
        <Search className="text-gray-500" size={20} />
        <input
          type="text"
          placeholder={`Search ${
            activeTab === "recent" ? "reports" : "assignments"
          }...`}
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="bg-transparent outline-none w-full text-gray-900"
        />
      </div>

      {errorMsg && <p className="text-red-500 mb-4">{errorMsg}</p>}

      {loading && (
        <div className="flex justify-center items-center mt-10">
          <Loader2 className="animate-spin text-gray-700" size={40} />
        </div>
      )}

      {/* Recent Reports Section */}
      {activeTab === "recent" && !loading && (
        <div>
          {filteredReports.length > 0 ? (
            filteredReports.reverse().map((report) => (
              <div
                key={report._id}
                className="flex justify-between items-center bg-white p-4 mb-3 rounded-lg shadow-sm hover:shadow-md transition-all"
              >
                <div className="flex items-center gap-3">
                  <FileText className="text-blue-500" />
                  <div>
                    <p className="font-semibold text-lg text-gray-900">
                      {report.reportName}
                    </p>
                    <p className="text-sm text-gray-500">
                      {report.createdAt
                        ? new Date(report.createdAt).toLocaleString()
                        : "No date"}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => handleDownload(report._id, report.reportName)}
                  className="flex items-center gap-2 px-3 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-all"
                >
                  <Download size={18} /> Download
                </button>
              </div>
            ))
          ) : (
            <p className="text-gray-500 mt-4">No reports found.</p>
          )}
        </div>
      )}

      {/* Generate Reports Section */}
      {activeTab === "generate" && !loading && (
        <div>
          {filteredAssignments.length > 0 ? (
            filteredAssignments.map((assignment) => (
              <div
                key={assignment.assignmentId}
                className="flex justify-between items-center bg-white p-4 mb-3 rounded-lg shadow-sm hover:shadow-md transition-all"
              >
                <div className="flex items-center gap-3">
                  <FileText className="text-yellow-500" />
                  <div>
                    <p className="font-semibold text-lg text-gray-900">
                      {assignment.assignmentName}
                    </p>
                    <p className="text-sm text-gray-500">
                      Lab: {assignment.labName || "Unknown"}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => handleGenerate(assignment.assignmentId)}
                  className="flex items-center gap-2 px-3 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg transition-all"
                >
                  <FileText size={18} /> Generate
                </button>
              </div>
            ))
          ) : (
            <p className="text-gray-500 mt-4">No assignments found.</p>
          )}
        </div>
      )}
      <AnimatePresence>
        {showPopup && <SidePopup message={msg} isGood={success} />}
      </AnimatePresence>
    </div>
  );
};

export default Report;
