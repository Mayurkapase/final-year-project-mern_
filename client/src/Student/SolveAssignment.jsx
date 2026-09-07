import React, { useEffect,useRef, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import CodeMirror from "@uiw/react-codemirror";
import { EditorView } from "@codemirror/view";
import { cpp } from "@codemirror/lang-cpp";
import { oneDark } from "@codemirror/theme-one-dark";
import axios from "axios";
import {
  Play,
  Youtube,
  FileText,
  ListChecks,
  Send,
  Code2,
  Star,
  ClipboardCheck,
} from "lucide-react";
import { motion } from "framer-motion";
import SidePopup from "../components/SidePopup";
import { AnimatePresence } from "framer-motion";
import io from "socket.io-client";

const SolveAssignment = () => {
  const { id,assid } = useParams();
  const navigate = useNavigate();
  const API_URL = import.meta.env.VITE_URL;

  const [assignment, setAssignment] = useState(null);
  const [header, setHeader] = useState("");
  const [templateCode, setTemplateCode] = useState("");
  const [mainFunction, setMainFunction] = useState("");
  const [results, setResults] = useState(null);
  const [runLoading, setRunLoading] = useState(false);
const [submitLoading, setSubmitLoading] = useState(false);
  const [error, setError] = useState("");
  const [compilationError, setCompilationError] = useState(null); // optional
  const [showDetails, setShowDetails] = useState(true);
  const [showPopup, setShowPopup] = useState(false);
  const [msg, setMsg] = useState("");
  const [success, setSuccess] = useState(false);
  const [code, setCode] = useState("");
  const socketRef = useRef(null); // ✅ Correct way to store socket instance
  const [name, setName] = useState("");
  const [photo, setPhoto] = useState("");
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [passedCount, setPassedCount] = useState(-1);
  const [startTime, setStartTime] = useState(null);
const [timeTaken, setTimeTaken] = useState(null);
const [elapsed, setElapsed] = useState(0);
const [show, setShow] = useState(false);

const editorRef = useRef(null);
 const handlePopup = (isSuccess, message) => {
    setMsg(message);
    setSuccess(isSuccess);
    setShowPopup(true);
    setTimeout(() => setShowPopup(false), 3000);
  };



useEffect(() => {
  // Run only if all values are ready
  if (!id || !assid || !name || !photo || !templateCode) return;

  // Prevent multiple socket connections
  if (socketRef.current) return;

  const socket = io(API_URL, {
    transports: ["websocket"],
    reconnection: true,
    reconnectionAttempts: 5,
  });

  socketRef.current = socket;

  socket.on("connect", () => {
    console.log("✅ Connected to server");

    socket.emit("student-join", {
      studentId: id,
      name,
      photo,
      assid,
      title: assignment.title,
    });

    socket.emit("code-update", {
      studentId: id,
      name,
      photo,
      assid,
      code: templateCode,
      title: assignment.title,
    });
  });

  socket.on("connect_error", (err) => {
    console.error("❌ Socket connection error:", err);
  });

  return () => {
    socket.disconnect();
    socketRef.current = null;
    console.log("🔌 Disconnected from server");
  };
}, [id, assid, name, photo, templateCode]);



const handleCodeChange = (newCode) => {
  setTemplateCode(newCode);
  setCode(newCode);

  socketRef.current?.emit("code-update", {
    studentId: id,
    assid,
    name,
    photo,
    code: newCode,
    title: assignment.title,
  });
};



useEffect(() => {
  const preventKeys = (e) => {
    if (
      (e.ctrlKey || e.metaKey) &&
      ["c", "v", "x", "u", "s", "i"].includes(e.key.toLowerCase())
    ) {
      e.preventDefault();
    }
  };
  window.addEventListener("keydown", preventKeys);
  return () => window.removeEventListener("keydown", preventKeys);
}, []);



useEffect(() => {
  const fetchAssignment = async () => {
    try {
      const response = await axios.get(`${API_URL}/api/user/get/${id}`);
      setPhoto(response.data.user.photo);
      setName(response.data.user.name);

      const res = await axios.get(`${API_URL}/assignment/get/${assid}`);
      const data = res.data;

      const saved = localStorage.getItem(`assignment_code_${assid}`);
      setAssignment(data);
      setHeader(data.header || "");
      setMainFunction(data.mainFunction || "");
      setTemplateCode(saved || data.templateCode || "");

      // ✅ Set start time when assignment loads
      const now = new Date();
      setStartTime(now);
      localStorage.setItem(`assignment_startTime_${assid}`, now.toISOString());
    } catch (err) {
      console.error("Error fetching assignment:", err);
      setError("Failed to load assignment.");
    }
  };

  fetchAssignment();
}, [assid]);

useEffect(() => {
  if (!startTime) return;
  const interval = setInterval(() => {
    setElapsed(Math.floor((Date.now() - new Date(startTime)) / 1000));
  }, 1000);
  return () => clearInterval(interval);
}, [startTime]);



const runCode = async () => {
  if (!assignment || runLoading) return;

  setRunLoading(true);
  setResults(null);
  setError("");
  setCompilationError(null);
  localStorage.setItem(`assignment_code_${assid}`, templateCode);

  try {
    const res = await axios.post(`${API_URL}/assignment/run/${assid}`, {
      userCode: templateCode,
      assignmentId: assid,
    });

    if (res.data.success === false && res.data.error) {
      const { message, line, fullMessage } = res.data.error;
      setError(`Compilation Error: ${message}${line ? ` (Line ${line})` : ""}`);
      setCompilationError(fullMessage);
    } else {
      setPassedCount(res.data.passed);
      setResults(res.data);
    }
  } catch (err) {
    console.error("Code execution failed:", err);
    if (err.response?.data?.error) {
      const { message, line, fullMessage } = err.response.data.error;
      setError(`Compilation Error: ${message}${line ? ` (Line ${line})` : ""}`);
      setCompilationError(fullMessage);
    } else {
      setError("Error executing code. Please try again.");
    }
  } finally {
    setRunLoading(false);
  }
};

const submitCode = async () => {
  if (!templateCode || submitLoading) return;
  setSubmitLoading(true);

  try {
    const saved = localStorage.getItem(`assignment_code_${assid}`);
    const start = localStorage.getItem(`assignment_startTime_${assid}`);

    let duration = 0;
    if (start) {
      const startTime = new Date(start);
      const endTime = new Date();
      duration = Math.floor((endTime - startTime) / 1000); // in seconds
    }
    setTimeTaken(duration);

    // send timeTaken to backend
    const res = await axios.post(`${API_URL}/assignment/submit/${id}`, {
      userCode: saved || templateCode,
      assignmentId: assid,
      passedCount,
      timeTaken: duration,
    });

    // Show success message from backend
    handlePopup(true, res.data.message);

    setTimeout(() => {
      navigate(-1);
    }, 3000);
  } catch (error) {
    console.error(error); // log full error
    const errorMessage =
      error.response?.data?.message || "Something went wrong!";
    handlePopup(false, errorMessage);
  } finally {
    setSubmitLoading(false);
  }
};


  if (!assignment) {
    return (
      <motion.div
        className="p-8 text-center text-gray-600"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      >
        Loading assignment...
      </motion.div>
    );
  }

  return (
    <>
      <div className="max-w-5xl mx-auto mt-4 px-4 flex items-center justify-between">
       <button
  onClick={() => navigate(-1)}
  className="px-4 py-2 rounded-md bg-indigo-100 text-indigo-700 hover:bg-indigo-200 hover:text-indigo-900 flex items-center gap-2 text-sm font-semibold shadow-sm transition-all"
>
  ← Back
</button>
<p className="text-gray-600 text-sm mt-2">
  ⏱️ Time Spent: {Math.floor(elapsed / 3600)}h{" "}
  {Math.floor((elapsed % 3600) / 60)}m{" "}
  {elapsed % 60}s
</p>



        <div className="flex gap-2">
          <button
            onClick={() => setShowDetails((prev) => !prev)}
            className="px-3 py-1 rounded bg-indigo-100 hover:bg-indigo-200 text-indigo-800 text-sm font-semibold"
          >
            {showDetails ? "Show Code" : "Show Details"}
          </button>
        </div>
      </div>

      <div className="flex items-center justify-between mt-3 flex-wrap bg-white p-4 rounded-md shadow-md mb-4">
  <h2 className="text-2xl md:text-3xl font-bold text-slate-700 flex items-center gap-2">
    <FileText size={28} className="text-indigo-600" />
    {assignment.title}
  </h2>
</div>

      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="max-w-5xl mx-auto mt-4 p-6 bg-gradient-to-br from-white to-blue-50 rounded-xl shadow-2xl border border-slate-200 space-y-8"
      >
        {showDetails ? (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-indigo-700 flex items-center gap-2">
              <FileText size={20} /> Assignment Details
            </h3>
            <div className="text-gray-700 whitespace-pre-wrap border-l-4 border-indigo-500 pl-4 bg-white/70 p-4 rounded shadow-sm">
              {assignment.description}
            </div>
            {assignment.videoUrl && (
              <a
                href={assignment.videoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-800 text-sm underline"
              >
                <Youtube size={18} /> Watch Tutorial
              </a>
            )}
            <div className="space-y-4 text-gray-900">
              <h3 className="text-lg font-semibold text-indigo-700 flex items-center gap-2">
                <ListChecks size={18} /> Sample Test Cases
              </h3>
              {assignment.testCases.slice(0, 2).map((test, idx) => (
                <div
                  key={idx}
                  className="bg-slate-50 border-l-4 border-indigo-500 p-3 rounded shadow-sm"
                >
                  <p className="text-sm">
                    <strong>Input:</strong>
                    <pre className="bg-gray-100 rounded p-2 mt-1 text-gray-800 whitespace-pre-wrap">
                      {test.input}
                    </pre>
                  </p>
                  <p className="text-sm">
                    <strong>Expected:</strong>
                    <pre className="bg-gray-100 rounded p-2 mt-1 text-gray-800 whitespace-pre-wrap">
                      {test.expectedOutput}
                    </pre>
                  </p>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-6">

            <div>
              <h3 className="text-lg font-semibold text-indigo-700 mb-3 flex items-center gap-2">
                <Code2 size={18} /> Code Editor
              </h3>

             <CodeMirror
  value={templateCode}
  theme={oneDark}
  extensions={[
    cpp(),
    EditorView.domEventHandlers({
      copy: (event) => {
        event.preventDefault();
        return true;
      },
      paste: (event) => {
        event.preventDefault();
        return true;
      },
      cut: (event) => {
        event.preventDefault();
        return true;
      },
      contextmenu: (event) => {
        event.preventDefault();
        return true;
      }
    })
  ]}
  height={`${Math.min(600, Math.max(200, templateCode.split("\n").length * 20))}px`}
  onChange={(val) => handleCodeChange(val)}
/>


                <div>
      <span
        onClick={() => setShow(!show)}
        className="cursor-pointer bg-slate-700 rounded-2xl px-2 text-blue-400 font-bold"
        title={show ? "Hide Code" : "Show Code"}
      >
        ...
      </span>

      {show && (
        <div className="bg-slate-700 text-white text-sm p-4 font-mono rounded-b-md whitespace-pre-wrap mt-1">
          {mainFunction}
        </div>
      )}
    </div>
            </div>
            <div className="flex gap-4 mt-4">
         <motion.button
  onClick={runCode}
  disabled={runLoading || submitLoading} // disable if any action running
  className={`flex items-center gap-2 px-6 py-2 rounded shadow font-medium transition-all
  ${
    runLoading
      ? "bg-blue-300 text-white cursor-not-allowed"
      : "bg-gradient-to-r from-indigo-600 to-blue-500 text-white hover:shadow-lg"
  }`}
  whileHover={!runLoading ? { scale: 1.05 } : {}}
>
  <Play size={18} /> {runLoading ? "Running..." : "Run"}
</motion.button>

<motion.button
  onClick={() => setShowConfirmModal(true)}
  disabled={submitLoading || runLoading}
  className={`flex items-center gap-2 px-6 py-2 rounded shadow font-medium transition-all
  ${
    submitLoading
      ? "bg-blue-300 text-white cursor-not-allowed"
      : "bg-gradient-to-r from-green-600 to-green-400 text-white hover:shadow-lg"
  }`}
  whileHover={!submitLoading ? { scale: 1.05 } : {}}
>
  <Send size={18} /> {submitLoading ? "Submitting..." : "Submit"}
</motion.button>
        </div>
          </div>
        )}

        {error && (
  <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-2 rounded mt-4 whitespace-pre-wrap">
    {error}
    {compilationError && (
      <details className="mt-2 text-sm">
        <summary className="cursor-pointer text-red-600">Show full compilation output</summary>
        <pre className="mt-1">{compilationError}</pre>
      </details>
    )}
  </div>
)}


        {results && (
          <motion.div
            className="space-y-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <h3 className="text-lg font-semibold text-indigo-700 flex items-center gap-2">
              <ClipboardCheck size={18} /> Result Summary
            </h3>

            <div className="bg-white border rounded-xl p-6 shadow space-y-4 text-gray-800">
              <div className="flex items-center justify-between flex-wrap gap-4">
                <div className="space-y-1">
                  <p>
                    <strong>Total Test Cases:</strong> {results.total}
                  </p>
                  <p>
                    <strong>Passed:</strong>{" "}
                    <span
                      className={`font-semibold ${
                        results.passed === results.total
                          ? "text-green-600"
                          : "text-yellow-600"
                      }`}
                    >
                      {results.passed}
                    </span>
                  </p>
                  <p>
                    <strong>Failed:</strong>{" "}
                    <span
                      className={`font-semibold ${
                        results.total - results.passed === 0
                          ? "text-green-600"
                          : "text-red-600"
                      }`}
                    >
                      {results.total - results.passed}
                    </span>
                  </p>
                </div>
                <div
                  className={`px-3 py-1 text-sm rounded-full font-medium shadow-md ${
                    results.passed === results.total
                      ? "bg-green-100 text-green-800"
                      : "bg-red-100 text-red-700"
                  }`}
                >
                  {results.passed === results.total
                    ? "✅ All Test Cases Passed"
                    : "❌ Some Test Cases Failed"}
                </div>
              </div>

              <div className="w-full bg-gray-200 rounded-full h-4 overflow-hidden">
                <div
                  className={`h-full ${
                    results.passed === results.total
                      ? "bg-green-500"
                      : "bg-yellow-500"
                  }`}
                  style={{
                    width: `${(results.passed / results.total) * 100}%`,
                  }}
                />
              </div>
              <div className="text-sm text-right text-gray-600 font-medium">
                {Math.round((results.passed / results.total) * 100)}% Passed
              </div>
            </div>

            {results.failedCase && (
              <div className="bg-red-50 text-gray-800 border-l-4 border-red-500 p-4 rounded-lg shadow space-y-3">
                <h4 className="font-semibold text-red-700">
                  ❌ First Failed Test Case:
                </h4>
                <p className="text-sm">
                  <strong>Input:</strong>
                  <pre className="bg-gray-100 rounded p-2 mt-1 text-gray-800 whitespace-pre-wrap">
                    {results.failedCase.input}
                  </pre>
                </p>
                <p className="text-sm">
                  <strong>Expected:</strong>
                  <pre className="bg-gray-100 rounded p-2 mt-1 text-gray-800 whitespace-pre-wrap">
                    {results.failedCase.expectedOutput}
                  </pre>
                </p>
                <p>
                  <strong>Your Output:</strong>{" "}
                  <code className="bg-gray-100 text-red-600 px-2 py-1 rounded">
                    {results.failedCase.userOutput}
                  </code>
                </p>
              </div>
            )}
          </motion.div>
        )}
      </motion.div>

<AnimatePresence>
  {showConfirmModal && (
    <motion.div
      className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <motion.div
        className="bg-white rounded-xl shadow-lg p-6 max-w-md text-center space-y-4"
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.8, opacity: 0 }}
      >
        <h2 className="text-xl font-semibold text-gray-800">
          Are you sure you want to submit?
        </h2>
        <p className="text-gray-600 text-sm">
          ⚠️ Once submitted, the assignment will close for you and you won’t be able to make changes.
        </p>
        <div className="flex justify-center gap-4 mt-4">
          <button
            onClick={() => setShowConfirmModal(false)}
            className="px-4 py-2 rounded-lg border border-gray-300 bg-gray-100 hover:bg-gray-200 text-gray-700"
          >
            Cancel
          </button>
          <button
            onClick={() => {
              setShowConfirmModal(false);
              submitCode();
            }}
            className="px-4 py-2 rounded-lg bg-green-600 hover:bg-green-700 text-white font-medium shadow"
          >
            Confirm
          </button>
        </div>
      </motion.div>
    </motion.div>
  )}
</AnimatePresence>

            <AnimatePresence>
              {showPopup && <SidePopup message={msg} isGood={success} />}
            </AnimatePresence>
    </>
  );
};

export default SolveAssignment;
