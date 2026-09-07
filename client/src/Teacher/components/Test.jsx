import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import SidePopup from "../../components/SidePopup";
import { AnimatePresence, motion } from "framer-motion";
import {
  RefreshCcw,
  ArrowLeft,
  Sparkles,
  PlusCircle,
  Trash2,
  Loader2,
} from "lucide-react";

const API_URL = import.meta.env.VITE_URL || "http://localhost:5000";

const Test = () => {
  const { assid } = useParams();
  const navigate = useNavigate();

  const [input, setInput] = useState("");
  const [expectedOutput, setExpectedOutput] = useState("");
  const [testCases, setTestCases] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showPopup, setShowPopup] = useState(false);
  const [msg, setMsg] = useState("");
  const [success, setSuccess] = useState(false);

  // For generated cases
  const [showGenerate, setShowGenerate] = useState(false);
  const [generatedCases, setGeneratedCases] = useState([]);
  const [loadingGenerate, setLoadingGenerate] = useState(false);

  // Track which Add button is loading
  const [addingIndex, setAddingIndex] = useState(null);

  useEffect(() => {
    fetchTestCases();
  }, []);

  const fetchTestCases = async () => {
    try {
      const res = await axios.get(`${API_URL}/assignment/testcases/${assid}`);
      setTestCases(res.data.testCases || []);
    } catch (error) {
      handlePopup(false, "Failed to fetch test cases");
      console.error("Failed to fetch test cases", error);
    }
  };

  const handlePopup = (isSuccess, message) => {
    setMsg(message);
    setSuccess(isSuccess);
    setShowPopup(true);
    setTimeout(() => setShowPopup(false), 3000);
  };

  const formatInput = (rawInput) => rawInput.trimEnd();

  const createTestCase = async () => {
    if (!input.trim() || !expectedOutput.trim()) {
      alert("Both Input and Expected Output are required.");
      return;
    }
    try {
      setLoading(true);
      const formattedInput = formatInput(input);
      const res = await axios.post(`${API_URL}/assignment/createTest/${assid}`, {
        input: formattedInput,
        expectedOutput,
      });
      console.log(res.data);
      setInput("");
      setExpectedOutput("");
      if(res.data.status){
        handlePopup(true,res.data.message);
      }
      else{
        handlePopup(false,res.data.message);
      }
      fetchTestCases();
    } catch (error) {
      console.error("Failed to create test case", error);
      handlePopup(false, "Failed to create test case");
    } finally {
      setLoading(false);
    }
  };

  const deleteTestCase = async (id) => {
    try {
      setLoading(true);
      await axios.delete(`${API_URL}/assignment/testcases/${assid}/${id}`);
      handlePopup(true, "Test Case Deleted Successfully!");
      fetchTestCases();
    } catch (error) {
      console.error("Delete error", error);
      handlePopup(false, "Failed to delete test case");
    } finally {
      setLoading(false);
    }
  };

  const openGenerateModal = async () => {
    setShowGenerate(true);
    setLoadingGenerate(true);
    try {
      const res = await axios.get(`${API_URL}/assignment/generateTestCases/${assid}`);
      setGeneratedCases(res.data.testCases || []);
    } catch (error) {
      console.error("Failed to generate test cases", error);
      handlePopup(false, "Failed to generate test cases");
    } finally {
      setLoadingGenerate(false);
    }
  };

  // Add a generated test case
  const addGeneratedCase = async (testCase, index) => {
    setAddingIndex(index);
    try {
      await axios.post(`${API_URL}/assignment/createTest/${assid}`, {
        input: testCase.input,
        expectedOutput: testCase.expectedOutput,
      });
      handlePopup(true, "Test case added successfully!");
      fetchTestCases();

      // remove from generated list
      setGeneratedCases((prev) => prev.filter((_, i) => i !== index));
    } catch (error) {
      console.error("Failed to add generated test case", error);
      handlePopup(false, "Failed to add test case");
    } finally {
      setAddingIndex(null);
    }
  };

  return (
    <div className="max-w-3xl mx-auto  min-h-screen  relative">
      {/* Header */}
      <section className="bg-white rounded-lg  p-8 shadow relative">
        <div className="flex justify-between items-center mb-6 relative">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center text-blue-600 hover:text-blue-800 font-mono font-semibold text-lg transition cursor-pointer"
          >
            <ArrowLeft className="mr-2" size={22} />
            Back
          </button>

          <button
            type="button"
            onClick={openGenerateModal}
            className="bg-indigo-600 hover:bg-indigo-700 text-white font-mono font-semibold px-4 py-2 rounded-md transition shadow-sm flex items-center gap-2 cursor-pointer"
          >
            <Sparkles size={20} className="text-white" />
            Generate
          </button>
        </div>

        <h2 className="text-3xl font-mono font-bold mb-6 text-gray-800">
          Create Test Case
        </h2>

        {/* Form */}
        <div className="flex flex-col gap-6">
          <label className="flex flex-col text-gray-700 font-medium">
            Input
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              rows={4}
              placeholder="Enter test case input"
              className="mt-2 border border-gray-300 rounded-md p-3 resize-y focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono whitespace-pre-wrap"
            />
          </label>

          <label className="flex flex-col text-gray-700 font-medium">
            Expected Output
            <textarea
              value={expectedOutput}
              onChange={(e) => setExpectedOutput(e.target.value)}
              rows={2}
              placeholder="Enter expected output"
              className="mt-2 border border-gray-300 rounded-md p-3 resize-y focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono whitespace-pre-wrap"
            />
          </label>

          <div className="flex gap-4">
            <button
              onClick={createTestCase}
              disabled={loading}
              className="flex items-center gap-2 bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white font-semibold px-6 py-3 rounded-md transition cursor-pointer"
            >
              <PlusCircle size={18} className="text-white" />
              {loading ? (
                <>
                  <Loader2 className="animate-spin" size={18} />
                  Creating...
                </>
              ) : (
                "Create"
              )}
            </button>

            <button
              onClick={fetchTestCases}
              disabled={loading}
              className="flex items-center gap-2 bg-yellow-500 hover:bg-yellow-600 disabled:opacity-50 text-white font-semibold px-6 py-3 rounded-md transition cursor-pointer"
            >
              <RefreshCcw size={18} className="text-white" />
              Refresh
            </button>
          </div>
        </div>
      </section>

      {/* Test Cases List */}
      <section className="bg-white rounded-lg p-8 shadow">
        <h2 className="text-3xl font-mono font-bold mb-8 text-gray-800">
          Test Cases
        </h2>

        {testCases.length === 0 ? (
          <p className="text-gray-500 italic">No test cases available.</p>
        ) : (
          <ul className="space-y-6">
            {[...testCases].reverse().map((testCase) => (
              <li
                key={testCase._id}
                className="relative border border-gray-300 rounded-md p-5 bg-gray-200"
              >
                {/* Trash icon in corner */}
                <button
                  onClick={() => deleteTestCase(testCase._id)}
                  disabled={loading}
                  className="absolute top-3 right-3 text-red-600 hover:text-red-800 transition cursor-pointer"
                >
                  <Trash2 size={20} />
                </button>

                <div>
                  <p className="text-gray-700 font-semibold mb-1">Input:</p>
                  <pre className="bg-white p-3 rounded-md border border-gray-200 whitespace-pre-wrap break-words text-gray-800 font-mono max-h-32 overflow-y-auto overflow-x-hidden">
                    {testCase.input}
                  </pre>

                  <p className="text-gray-700 font-semibold mt-4 mb-1">
                    Expected Output:
                  </p>
                  <pre className="bg-white p-3 rounded-md border border-gray-200 whitespace-pre-wrap text-gray-800 font-mono max-h-32 overflow-auto">
                    {testCase.expectedOutput}
                  </pre>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Generate Modal */}
      <AnimatePresence>
        {showGenerate && (
          <motion.div
            className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="bg-white rounded-xl p-6 shadow-lg w-full h-full max-w-none overflow-y-auto"
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              transition={{ duration: 0.3 }}
            >
              <h3 className="text-2xl font-semibold text-gray-800 mb-4 text-center">
                Generated Test Cases
              </h3>

              {loadingGenerate ? (
                <div className="flex items-center justify-center py-12 text-gray-500">
                  <Loader2 className="animate-spin mr-2" size={22} />
                  Generating...
                </div>
              ) : generatedCases.length === 0 ? (
                <p className="text-gray-500 text-center">No generated test cases.</p>
              ) : (
                <ul className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {generatedCases.map((testCase, index) => (
                    <motion.li
                      key={index}
                      className="border border-gray-300 rounded-md p-4 bg-gray-100 relative"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                    >
                      <p className="text-gray-900 font-semibold mb-1">Input:</p>
                      <pre className="bg-white p-2 rounded-md border border-gray-200 whitespace-pre-wrap break-words text-gray-800 font-mono max-h-24 overflow-y-auto overflow-x-hidden">
                        {testCase.input}
                      </pre>

                      <p className="text-gray-700 font-semibold mt-3 mb-1">
                        Expected Output:
                      </p>
                      <pre className="bg-white p-2 rounded-md border border-gray-200 whitespace-pre-wrap break-words text-gray-800 font-mono max-h-24 overflow-y-auto overflow-x-hidden">
                        {testCase.expectedOutput}
                      </pre>

                      <motion.button
                        onClick={() => addGeneratedCase(testCase, index)}
                        disabled={addingIndex === index}
                        whileTap={{ scale: 0.9 }}
                        className="absolute top-3 right-3 bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white px-3 py-1 rounded-md text-sm font-semibold cursor-pointer flex items-center gap-2"
                      >
                        {addingIndex === index ? (
                          <>
                            <Loader2 className="animate-spin" size={16} />
                            Adding...
                          </>
                        ) : (
                          "Add"
                        )}
                      </motion.button>
                    </motion.li>
                  ))}
                </ul>
              )}

              <div className="flex justify-center mt-6 gap-4">
                <button
                  onClick={() => setShowGenerate(false)}
                  className="bg-gray-300 hover:bg-gray-400 text-gray-800 font-semibold px-6 py-2 rounded-md cursor-pointer"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Popup */}
      <AnimatePresence>
        {showPopup && <SidePopup message={msg} isGood={success} />}
      </AnimatePresence>
    </div>
  );
};

export default Test;
