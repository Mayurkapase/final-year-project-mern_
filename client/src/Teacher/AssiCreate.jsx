import React, { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import Editor from "@monaco-editor/react";
import { ArrowLeft } from "lucide-react";
import SidePopup from "../components/SidePopup";
import { AnimatePresence } from "framer-motion";

const API_URL = import.meta.env.VITE_URL;

const AssiCreate = () => {
  const { id, labId } = useParams();
  const navigate = useNavigate();
  const [showPopup, setShowPopup] = useState(false);
    const [msg, setMsg] = useState("");
    const [success, setSuccess] = useState(false);

  const [formData, setFormData] = useState({
  title: "",
  description: "",
  difficulty: "",
  videoUrl: "",
  codeTemplate: "// Write your code here",
  templateCode: "",
  marks: null,
  deadline: "",
  isActive: true,
});


  const [showEditor, setShowEditor] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
  e.preventDefault();

  if (!formData.title || !formData.description || !formData.marks || !formData.deadline) {
    setErrorMessage("All fields are required.");
    return;
  }

  try {
    // Split codeTemplate into parts
    const headerMatch = formData.codeTemplate.match(/\/\/header([\s\S]*?)\/\/function/);
    const functionMatch = formData.codeTemplate.match(/\/\/function([\s\S]*?)\/\/mainFunction/);
    const mainFunctionMatch = formData.codeTemplate.match(/\/\/mainFunction([\s\S]*)/);

    const header = headerMatch ? headerMatch[1].trim() : "";
    const functionCode = functionMatch ? functionMatch[1].trim() : "";
    const mainFunction = mainFunctionMatch ? mainFunctionMatch[1].trim() : "";

    const payload = {
  title: formData.title,
  description: formData.description,
  teacherId: id,
  labId: labId,
  difficulty: formData.difficulty,
  videoUrl: formData.videoUrl,
  header: header,
  function: functionCode,
  mainFunction: mainFunction,
  templateCode: formData.templateCode,  
  marks: formData.marks,
  deadline: formData.deadline,
};


    await axios.post(`${API_URL}/assignment/create/${id}`, payload);
     setMsg("Assignment Created Successfully!");
setSuccess(true);
setShowPopup(true);

setTimeout(() => {
  setShowPopup(false);
  navigate(-1);  
}, 2000);
  } catch (err) {
    console.error("Error creating assignment:", err);
     setMsg(err.message);
      setSuccess(false);
      setShowPopup(true);
      setTimeout(() => setShowPopup(false), 3500);
  }
};


  return (
    <div className="min-h-screen text-gray-800 p-4 bg-gray-100">
      <div className="max-w-3xl mx-auto bg-white rounded-xl shadow-md p-6 border border-gray-200">
        <div className="flex justify-between items-center mb-4">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center text-xl text-blue-600 hover:text-blue-800"
          >
            <ArrowLeft className="mr-1" size={25} />
            Back
          </button>
          <h2 className="text-2xl font-bold text-blue-500">Create Assignment</h2>
          <button
            type="button"
            onClick={() => setShowEditor(!showEditor)}
            className="text-sm bg-blue-600 text-white px-3 py-1 rounded hover:bg-blue-700"
          >
            {showEditor ? "Show Form" : "Show Code"}
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {errorMessage && <p className="text-red-600 text-center">{errorMessage}</p>}

          {!showEditor ? (
            <>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                placeholder="Assignment Title"
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-md bg-white text-gray-800"
              />

              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Description"
                rows="2"
                className="w-full px-4 py-2 border border-gray-300 rounded-md bg-white text-gray-800"
              />

              <input
                type="text"
                name="videoUrl"
                value={formData.videoUrl}
                onChange={handleChange}
                placeholder="Video URL (optional)"
                className="w-full px-4 py-2 border border-gray-300 rounded-md bg-white text-gray-800"
              />

              <div className="flex flex-col md:flex-row gap-4">
                <select
                  name="difficulty"
                  value={formData.difficulty}
                  onChange={handleChange}
                  className="w-full md:w-1/2 px-4 py-2 border border-gray-300 rounded-md bg-white text-gray-800"
                >
                  <option value="">Select Difficulty</option>
                  <option value="easy">Easy</option>
                  <option value="medium">Medium</option>
                  <option value="hard">Hard</option>
                </select>

                <input
                  type="number"
                  name="marks"
                  value={formData.marks}
                  onChange={handleChange}
                  placeholder="Marks"
                  className="w-full md:w-1/2 px-4 py-2 border border-gray-300 rounded-md bg-white text-gray-800"
                />
              </div>

              <div className="flex flex-col md:flex-row items-center gap-2">
                <label htmlFor="deadline" className="text-sm font-semibold text-gray-700">Deadline:</label>
                <input
                  type="date"
                  name="deadline"
                  id="deadline"
                  value={formData.deadline}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-md bg-white text-gray-800"
                />
              </div>
              <textarea
  name="templateCode"
  value={formData.templateCode}
  onChange={handleChange}
  placeholder="Function template, e.g., int sum(int a, int b) { //... }"
  rows="3"
  className="w-full px-4 py-2 border border-gray-300 rounded-md bg-white text-gray-800"
/>

            </>
          ) : (
            <div>
              <label className="block text-sm font-semibold mb-1 text-gray-700">Code :</label>
              <Editor
                height="500px"
                defaultLanguage="cpp"
                value={formData.codeTemplate}
                onChange={(value) => setFormData({ ...formData, codeTemplate: value })}
                theme="light"
                options={{
                  fontSize: 14,
                  minimap: { enabled: false },
                }}
              />
            </div>
          )}

          <div className="text-center pt-2">
            <button
              type="submit"
              className="bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700 transition"
            >
              Create Assignment
            </button>
          </div>
        </form>
      </div>
        <AnimatePresence>
  {showPopup && <SidePopup message={msg} isGood={success} />}
</AnimatePresence>
    </div>
  );
};

export default AssiCreate;
