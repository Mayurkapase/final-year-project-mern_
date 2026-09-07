import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { CheckCircle, XCircle, MoreVertical, Laptop, Laptop2 } from "lucide-react";

const API_URL = import.meta.env.VITE_URL;

const DashboardContent = ({ userId }) => {
  const [user, setUser] = useState(null);
  const [labs, setLabs] = useState([]);
  const [isLab, setIsLab] = useState(false);
  const [notes, setNotes] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const response = await axios.get(`${API_URL}/api/user/get/${userId}`);
        setUser(response.data.user);
      } catch (error) {
        console.error("Error fetching user:", error);
      }
    };

    const fetchLabs = async () => {
      try {
        const response = await axios.get(`${API_URL}/lab/getLab/${userId}`);
        setLabs(response.data.labs || []);
        setIsLab(response.data.islabs);
      } catch (error) {
        console.error("Error fetching labs:", error);
      }
    };

    const fetchNotes = async () => {
      try {
        const response = await axios.get(`${API_URL}/notes/${userId}`);
        const sortedNotes = response.data.notes.sort(
          (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
        );
        setNotes(sortedNotes);
      } catch (error) {
        console.error("Error fetching notes:", error);
      }
    };

    fetchUser();
    fetchLabs();
    fetchNotes();
  }, [userId]);

  const openLab = (labId) => {
    navigate(`lab/${labId}`);
  };

  return (
    <div className="flex-1 py-6 lg:py-2 px-4 bg-gray-50 min-h-screen">
      <h2 className="text-2xl text-slate-900 font-semibold mb-6">
        Welcome back, {user?.name} 👋
      </h2>

      {/* Joined Labs Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-8">
        {isLab ? (
          labs.map((lab, idx) => (
            <div
              key={lab._id || idx}
              className="flex flex-col justify-between text-white rounded-xl shadow-lg px-6 py-5 h-40 bg-gradient-to-r from-purple-500 to-indigo-600 hover:scale-[1.02] transition-all duration-200"
            >
              <div>
                <h3 className="text-xl font-bold flex items-center gap-2">
                  {lab.labName}
                </h3>
                <p className="text-sm text-white/90">
                  {lab.studentsCount || 0} Students Enrolled
                </p>
              </div>
              <button
                onClick={() => openLab(lab._id)}
                disabled={!lab.active}
                className={`mt-4 self-start flex items-center gap-2 px-4 py-2 rounded-lg font-medium shadow-sm transition
                  ${lab.active
                    ? "bg-white text-gray-800 border border-gray-300 hover:bg-gray-100 hover:shadow-md"
                    : "bg-gray-200 text-gray-400 border border-gray-300 cursor-not-allowed"
                  }`}
              >
                Open
                {lab.active ? (
                  <CheckCircle size={18} className="text-green-500" title="Active" />
                ) : (
                  <XCircle size={18} className="text-red-500" title="Inactive" />
                )}
              </button>
            </div>
          ))
        ) : (
          <div className="col-span-3 bg-gradient-to-br from-white to-gray-50 border-2 border-dashed border-indigo-300 rounded-2xl shadow-sm p-6 h-44 flex flex-col justify-center gap-4 md:flex-row md:items-center md:justify-between transition-all duration-300">
            <div className="flex items-start md:items-center gap-4">
              <div className="bg-indigo-100 p-3 rounded-full shadow-inner">
                <Laptop2 className="text-indigo-600" size={28} />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-gray-800">
                  No Classes Joined Yet
                </h2>
                <p className="text-sm text-gray-600 max-w-md">
                  Ask your teacher for a class code and join to start learning.
                </p>
              </div>
            </div>
            <div className="text-xs text-gray-400 hidden md:block">
              Tip: Use the sidebar to join a class with code.
            </div>
          </div>
        )}
      </div>

      {/* Notes Panel */}
      <div className="rounded-2xl shadow-xl overflow-hidden bg-white border border-slate-200 animate-slide-up">
        <div className="bg-gradient-to-r from-purple-600 via-indigo-600 to-purple-600 px-6 py-4 flex items-center justify-between">
          <h3 className="text-lg font-semibold text-white flex items-center gap-2">
            <Laptop className="w-5 h-5" /> My Notes
          </h3>
          <MoreVertical
            size={20}
            className="text-white opacity-90 hover:opacity-100 transition"
          />
        </div>

        <ul className="divide-y divide-slate-200 max-h-[400px] overflow-y-auto">
          {notes.length > 0 ? (
            notes.map((note) => (
              <li
                key={note._id}
                className="px-6 py-4 hover:bg-slate-50 flex flex-col md:flex-row justify-between items-start md:items-center gap-2"
              >
                <div className="flex-1">
                  <p className="font-medium text-slate-900 break-words">{note.title}</p>
                  <p className="text-sm text-slate-500 mt-1 whitespace-pre-wrap break-words">
                    {note.content}
                  </p>
                </div>
                <span className="text-xs text-gray-400 mt-1 md:mt-0">
                  {new Date(note.createdAt).toLocaleString()}
                </span>
              </li>
            ))
          ) : (
            <p className="text-center text-gray-500 p-4 col-span-3">
              No notes found. Add your first note!
            </p>
          )}
        </ul>
      </div>
    </div>
  );
};

export default DashboardContent;
