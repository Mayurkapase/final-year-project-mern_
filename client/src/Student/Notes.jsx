import React, { useState, useEffect } from "react";
import axios from "axios";
import { Trash2, Edit } from "lucide-react";
import { useParams } from "react-router-dom";

const API_URL = import.meta.env.VITE_URL;

const Notes = () => {
  const { id: userId } = useParams();
  const [notes, setNotes] = useState([]);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [editingNote, setEditingNote] = useState(null);

  const fetchNotes = async () => {
    try {
      const res = await axios.get(`${API_URL}/notes/${userId}`);
      setNotes(res.data.notes);
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddNote = async () => {
    if (!title || !content) return;
    try {
      if (editingNote) {
        await axios.put(`${API_URL}/notes/${editingNote._id}`, { title, content });
        setEditingNote(null);
      } else {
        await axios.post(`${API_URL}/notes`, { userId, title, content });
      }
      setTitle("");
      setContent("");
      fetchNotes();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteNote = async (id) => {
    try {
      await axios.delete(`${API_URL}/notes/${id}`);
      fetchNotes();
    } catch (err) {
      console.error(err);
    }
  };

  const handleEditNote = (note) => {
    setEditingNote(note);
    setTitle(note.title);
    setContent(note.content);
  };

  useEffect(() => {
    if (userId) fetchNotes();
  }, [userId]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-indigo-50 to-purple-50 p-6">
      <div className="max-w-4xl mx-auto bg-white p-8 rounded-2xl shadow-lg">
        <h2 className="text-3xl font-bold mb-6 text-indigo-700 text-center">
          My Notes
        </h2>

        {/* Add / Edit Note Section */}
        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <input
            type="text"
            placeholder="Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="flex-1 border-2 border-indigo-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-indigo-900 placeholder-indigo-400"
          />
          <textarea
            placeholder="Content"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="flex-2 border-2 border-indigo-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-indigo-900 placeholder-indigo-400"
          />
          <button
            onClick={handleAddNote}
            className="bg-indigo-600 text-white px-6 py-2 rounded-lg hover:bg-indigo-700 transition-shadow shadow-md self-start"
          >
            {editingNote ? "Update" : "Add"}
          </button>
        </div>

        {/* Notes Display */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {notes.length > 0 ? (
            notes.map((note) => (
              <div
                key={note._id}
                className="relative bg-gradient-to-tr from-purple-200 via-pink-200 to-indigo-200 rounded-xl p-5 shadow-md hover:shadow-xl transition duration-300 break-words"
              >
                <h3 className="text-lg font-bold text-indigo-900 mb-2 break-words">{note.title}</h3>
                <p className="text-indigo-900 mb-4 whitespace-pre-wrap break-words">{note.content}</p>

                {/* Action Buttons */}
                <div className="absolute top-3 right-3 flex gap-2">
                  <button
                    onClick={() => handleDeleteNote(note._id)}
                    className="bg-red-500 hover:bg-red-600 text-white p-1 rounded-full"
                  >
                    <Trash2 size={16} />
                  </button>
                  <button
                    onClick={() => handleEditNote(note)}
                    className="bg-yellow-400 hover:bg-yellow-500 text-white p-1 rounded-full"
                  >
                    <Edit size={16} />
                  </button>
                </div>
              </div>
            ))
          ) : (
            <p className="text-center text-gray-500 col-span-2">
              No notes found. Add your first note!
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default Notes;
