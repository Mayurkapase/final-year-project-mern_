import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import Editor from "@monaco-editor/react";
import { ArrowLeft } from "lucide-react";
import SidePopup from "../components/SidePopup";
import { AnimatePresence } from "framer-motion";

const API_URL = import.meta.env.VITE_URL;

const AssiUpdate = () => {
  const { id, labId, assid } = useParams();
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

  // ✅ Fetch assignment data by assiId
  useEffect(() => {
    const fetchAssignment = async () => {
      try {
        const res = await axios.get(`${API_URL}/assignment/get/${assid}`);
        const assignment = res.data;

        const fullCodeTemplate = `//header\n${assignment.header || ""}\n//function\n${assignment.function || ""}\n//mainFunction\n${assignment.mainFunction || ""}`;

        setFormData({
          title: assignment.title || "",
          description: assignment.description || "",
          difficulty: assignment.difficulty || "",
          videoUrl: assignment.videoUrl || "",
          codeTemplate: fullCodeTemplate,
          templateCode: assignment.templateCode || "",
          marks: assignment.marks || "",
          deadline: assignment.deadline?.split("T")[0] || "", // trimming time part
          isActive: assignment.isActive !== false,
        });
      } catch (err) {
        console.error("Failed to fetch assignment:", err);
        setErrorMessage("Error loading assignment data.");
      }
    };

    fetchAssignment();
  }, [assid]);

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
        header,
        function: functionCode,
        mainFunction,
        templateCode: formData.templateCode,
        marks: formData.marks,
        deadline: formData.deadline,
        isActive: formData.isActive,
      };

      await axios.put(`${API_URL}/assignment/update/${assid}`, payload);
       setMsg("Assignment Updated Successfully!");
setSuccess(true);
setShowPopup(true);

setTimeout(() => {
  setShowPopup(false);
  navigate(-1);  
}, 2000);

    } catch (err) {
      console.error("Error updating assignment:", err);
      setMsg(err.message);
      setSuccess(false);
      setShowPopup(true);
      setTimeout(() => setShowPopup(false), 3500);
      setErrorMessage("Failed to update assignment.");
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
          <h2 className="text-2xl font-bold text-blue-500">Update Assignment</h2>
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
                className="w-full px-4 py-2 border border-gray-300 rounded-md"
              />

              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Description"
                rows="2"
                className="w-full px-4 py-2 border border-gray-300 rounded-md"
              />

              <input
                type="text"
                name="videoUrl"
                value={formData.videoUrl}
                onChange={handleChange}
                placeholder="Video URL"
                className="w-full px-4 py-2 border border-gray-300 rounded-md"
              />

              <div className="flex flex-col md:flex-row gap-4">
                <select
                  name="difficulty"
                  value={formData.difficulty}
                  onChange={handleChange}
                  className="w-full md:w-1/2 px-4 py-2 border border-gray-300 rounded-md"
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
                  className="w-full md:w-1/2 px-4 py-2 border border-gray-300 rounded-md"
                />
              </div>

              <div className="flex items-center gap-2">
                <label htmlFor="deadline" className="text-sm font-semibold text-gray-700">Deadline:</label>
                <input
                  type="date"
                  name="deadline"
                  id="deadline"
                  value={formData.deadline}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-md"
                />
              </div>

              <textarea
                name="templateCode"
                value={formData.templateCode}
                onChange={handleChange}
                placeholder="Function template"
                rows="3"
                className="w-full px-4 py-2 border border-gray-300 rounded-md"
              />
            </>
          ) : (
            <div>
              <label className="block text-sm font-semibold mb-1 text-gray-700">Code Template:</label>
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
              Update Assignment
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

export default AssiUpdate;
