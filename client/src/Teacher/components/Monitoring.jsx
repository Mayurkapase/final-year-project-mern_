import React, { useEffect, useState } from "react";
import io from "socket.io-client";
import Editor from "@monaco-editor/react";
import { Eye, Search, RefreshCw, X, ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";

const API_URL = import.meta.env.VITE_URL;
const socket = io(API_URL);

const Monitor = () => {
  const navigate = useNavigate();

  const [students, setStudents] = useState([]);
  const [selectedStudentId, setSelectedStudentId] = useState(null);
  const [selectedStudentName, setSelectedStudentName] = useState("");
  const [studentCode, setStudentCode] = useState("");
  const [search, setSearch] = useState("");
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [spinning, setSpinning] = useState(false);


  const refreshStudents = () => {
  setSpinning(true); 

  socket.emit("teacher-watch-all");

  setTimeout(() => setSpinning(false), 1000);
};


  useEffect(() => {
    refreshStudents();

    socket.on("all-students", (data) => {
      setStudents(data);
      const selected = data.find((s) => s.studentId === selectedStudentId);
      if (selected?.code) setStudentCode(selected.code);
    });

    socket.on("code-update", ({ studentId, code }) => {
      if (selectedStudentId === studentId) setStudentCode(code);
      setStudents((prev) =>
        prev.map((s) => (s.studentId === studentId ? { ...s, code } : s))
      );
    });

    return () => {
      socket.off("all-students");
      socket.off("code-update");
    };
  }, [selectedStudentId]);

  const handleStudentClick = (studentId, name) => {
    setSelectedStudentId(studentId);
    setSelectedStudentName(name);
    const selected = students.find((s) => s.studentId === studentId);
    setStudentCode(selected?.code || "");
    setIsEditorOpen(true);
  };

  const filteredStudents = students.filter(({ studentId, name }) =>
    studentId.toLowerCase().includes(search.toLowerCase()) ||
    name?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-white to-gray-100 px-6 py-8 text-gray-800 relative">
      <button
        onClick={() => navigate(-1)}
        className="absolute top-6 left-6 flex items-center gap-2 px-3 py-2 bg-blue-600 hover:bg-blue-800 text-white rounded-lg shadow"
      >
        <ArrowLeft className="w-4 h-4" />
        Back
      </button>

      <div className="flex flex-col md:flex-row items-center justify-between mb-8 gap-4 mt-12">
        <div>
          <h1 className="text-3xl font-bold text-blue-600 flex items-center gap-2">
            <Eye className="w-7 h-7" />
            Live Code Monitoring
          </h1>

          <div className="flex items-center gap-2 mt-1">
            <span
              className={`h-2.5 w-2.5 rounded-full ${
                students.length > 0 ? "bg-green-600 animate-pulse" : "bg-red-500"
              }`}
            ></span>
            <p
              className={`text-sm font-medium ${
                students.length > 0 ? "text-green-600" : "text-red-500"
              }`}
            >
              {students.length > 0 ? "Online" : "Offline"} ({students.length} Student
              {students.length !== 1 && "s"})
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <button
            onClick={refreshStudents}
            className="flex items-center gap-2 px-3 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white shadow"
          >
      <RefreshCw
  className={`w-5 h-5 transition-all duration-500 ease-in-out
    ${spinning ? "animate-spin text-yellow-500 scale-110 drop-shadow-md" : "text-white"}
  `}
/>
            Refresh
          </button>
        </div>
      </div>

      {/* Search */}
      <div className="relative mb-6">
        <Search className="absolute left-3 top-2.5 text-gray-500 w-5 h-5" />
        <input
          type="text"
          placeholder="Search by name or ID..."
          className="w-full pl-10 pr-4 py-2 rounded-lg bg-white text-gray-800 border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:outline-none"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* Student Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredStudents.map(({ studentId, name, photo, title }) => (
          <div
            key={studentId}
            className="bg-white border border-gray-300 rounded-xl shadow-sm hover:shadow-md transition p-5 flex items-center justify-between"
          >
            <div className="flex items-center gap-4">
              <img
                src={photo || "/default-avatar.png"}
                className="w-12 h-12 rounded-full border border-gray-400 object-cover"
                alt="student"
              />
              <div>
                <p className="text-base font-semibold">{name}</p>
                <p className="text-xs text-gray-500">{title}</p>
              </div>
            </div>
            <button
              onClick={() => handleStudentClick(studentId, name)}
              className="flex items-center gap-1 px-3 py-1 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700"
            >
              <Eye className="w-4 h-4" />
              View
            </button>
          </div>
        ))}
      </div>

      {/* Editor Modal */}
      {isEditorOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center px-4">
          <div className="bg-white rounded-xl overflow-hidden shadow-2xl w-full max-w-5xl relative">
            <div className="flex justify-between items-center px-5 py-3 border-b border-gray-300 bg-gray-100">
              <p className="font-semibold text-lg">
                Viewing: {selectedStudentName}
              </p>
              <button
                onClick={() => setIsEditorOpen(false)}
                className="flex items-center gap-2 px-3 py-1 bg-red-600 text-white rounded-lg hover:bg-red-700 transition"
              >
                <X className="w-4 h-4" />
                Close
              </button>
            </div>
            <div className="my-7 rounded-b-xl">
              <Editor
                height="500px"
                theme="vs-dark"
                defaultLanguage="cpp"
                value={studentCode || "// Waiting for student to type..."}
                options={{
                  readOnly: true,
                  fontSize: 14,
                  minimap: { enabled: false },
                  lineNumbers: "on",
                  scrollBeyondLastLine: false,
                }}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Monitor;
