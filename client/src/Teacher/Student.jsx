import React, { useEffect, useState } from "react";
import { Eye, Search, CheckCircle, XCircle, ClipboardList } from "lucide-react";
import { useParams, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import Avatar from "react-avatar";
import axios from "axios";

const API_URL = import.meta.env.VITE_URL;

const Student = () => {
  const { id: userId } = useParams();
  const [labs, setLabs] = useState([]);
  const [selectedLabId, setSelectedLabId] = useState(null);
  const [search, setSearch] = useState("");

  const navigate = useNavigate();

  useEffect(() => {
    const fetchLabs = async () => {
      try {
        const res = await axios.get(`${API_URL}/lab/get/${userId}`);
        const data = res.data;

        setLabs(data.labs || []);

        if (data.labs?.length > 0) {
          setSelectedLabId(data.labs[0]._id);
        }
      } catch (err) {
        console.log("Fetch error:", err);
      }
    };

    fetchLabs();
  }, []);

  const selectedLab = labs.find((lab) => lab._id === selectedLabId);

  const filteredStudents = selectedLab
    ? selectedLab.students.filter((s) =>
        s.studentName.toLowerCase().includes(search.toLowerCase())
      )
    : [];

  return (
    <div className="p-6 min-h-screen bg-gradient-to-br from-gray-100 to-white text-gray-900">
      <div className="flex items-center gap-3 mb-4">
        <ClipboardList className="text-indigo-600 w-7 h-7" />
        <h2 className="text-3xl font-bold text-indigo-700">Lab Students</h2>
      </div>

      {/* LABS LIST */}
      <div className="sticky top-0 z-10 bg-white shadow-sm p-3 rounded-lg mb-6 flex items-center justify-between">
        <div className="flex flex-wrap gap-3 items-center">
          {labs.map((lab) => (
            <button
              key={lab._id}
              onClick={() => setSelectedLabId(lab._id)}
              className={`px-5 py-2 rounded-full text-sm font-semibold transition ${
                selectedLabId === lab._id
                  ? "bg-indigo-600 text-white"
                  : "bg-white border border-gray-300 text-gray-700 hover:bg-gray-100"
              }`}
            >
              {lab.labName}
            </button>
          ))}
        </div>
      </div>

      {/* Search */}
      <div className="relative mb-6">
        <Search className="absolute left-3 top-2.5 text-gray-400 w-5 h-5" />
        <input
          type="text"
          placeholder="Search by student name..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg shadow-sm bg-white"
        />
      </div>

      {/* Student Cards */}
      <div className="space-y-4">
        {filteredStudents.length === 0 ? (
          <p className="text-gray-500 text-sm italic">No students found.</p>
        ) : (
          filteredStudents.map((s) => (
            <motion.div
              key={s.studentId}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className="bg-white/40 backdrop-blur-lg border border-gray-200 rounded-xl p-4 shadow-md flex items-center justify-between"
            >
              <div className="flex items-center gap-4">
                <Avatar name={s.studentName} size="40" round />
                <div>
                  <p className="font-semibold text-lg">{s.studentName}</p>
                </div>
              </div>

              <button
                className="px-3 py-1.5 bg-blue-500 hover:bg-blue-600 text-white text-sm rounded-lg flex items-center gap-1"
                onClick={() =>
                  navigate(`student-details/${s.studentId}`)
                }
              >
                <Eye className="w-4 h-4" />
                View
              </button>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
};

export default Student;
