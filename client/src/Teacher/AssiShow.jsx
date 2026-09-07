import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import CodeMirror from "@uiw/react-codemirror";
import { cpp } from "@codemirror/lang-cpp";
import axios from "axios";
import { oneDark } from "@codemirror/theme-one-dark";

const ShowAssignment = () => {
  const { assid } = useParams();
  const [assignment, setAssignment] = useState(null);
  const [code, setCode] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const API_URL = import.meta.env.VITE_URL;
  const [isRequestInProgress, setIsRequestInProgress] = useState(false); // Flag to track request status

  useEffect(() => {
    const fetchAssignment = async () => {
      try {
        const res = await axios.get(`${API_URL}/assignment/get/${assid}`);
        setAssignment(res.data);
        setCode(res.data.codeTemplate || "");
      } catch (err) {
        console.error("Error fetching assignment", err);
      }
    };
    fetchAssignment();
  }, [assid]);

  const runCode = async () => {
    if (!assignment || isRequestInProgress) return; // Prevent execution if request is in progress
    setLoading(true);
    setIsRequestInProgress(true); // Set the flag to true when the request starts

    const testResults = [];
    try {
      for (let test of assignment.testCases) {
        const res = await axios.post(`${API_URL}/assignment/run/${assid}`, {
          userCode: code,
          assignmentId: assid,
        });

        const passed = res.data.output.trim() === test.expectedOutput.trim();
        testResults.push({
          input: test.input,
          expected: test.expectedOutput,
          output: res.data.output,
          passed,
        });
      }
    } catch (err) {
      testResults.push({
        input: "N/A",
        expected: "N/A",
        output: "Error running code",
        passed: false,
      });
    }

    setResults(testResults);
    setLoading(false);
    setIsRequestInProgress(false); // Reset the flag when the request is done
  };

  if (!assignment) return <div>Loading...</div>;

  return (
    <div className="max-w-4xl mx-auto mt-6 p-4 bg-white rounded shadow">
      <h2 className="text-2xl font-bold text-indigo-700 mb-2">
        {assignment.title}
      </h2>
      <p className="text-gray-600 mb-4">{assignment.description}</p>

      <CodeMirror
        value={code}
        height="300px"
        theme={oneDark}
        extensions={[cpp()]}
        onChange={(value) => setCode(value)}
      />

      <button
        onClick={runCode}
        disabled={loading || isRequestInProgress} // Disable button if loading or request is in progress
        className="mt-4 bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-700"
      >
        {loading ? "Running..." : "Run Code"}
      </button>

      {results.length > 0 && (
        <div className="mt-6">
          <h3 className="text-lg font-semibold mb-2">Test Results</h3>
          {results.map((res, idx) => (
            <div
              key={idx}
              className={`p-3 mb-2 rounded border ${
                res.passed ? "border-green-400" : "border-red-400"
              }`}
            >
              <p><strong>Input:</strong> {res.input}</p>
              <p><strong>Expected:</strong> {res.expected}</p>
              <p><strong>Output:</strong> {res.output}</p>
              <p className={res.passed ? "text-green-600" : "text-red-600"}>
                {res.passed ? "✅ Passed" : "❌ Failed"}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ShowAssignment;
