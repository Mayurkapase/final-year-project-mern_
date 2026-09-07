const User = require("../models/userModel");
const Teacher = require("../models/teacherModel");
const Lab = require("../models/labModel");
const Assignment = require("../models/assignmentModel");
const Student = require("../models/studentModel");
const vm = require('vm');
const axios = require("axios");
const fs = require("fs");
const path = require("path");
const { exec } = require("child_process");
const { promisify } = require("util");
const {categorizePlagiarism,evaluateCodeQualityAI} = require("./codeSimilarityController");
// controllers/generateTestCase.js
const { GoogleGenAI } = require('@google/genai');
require('dotenv').config();

// Initialize Gemini client
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

/**
 * Controller to generate 10 edge test cases for a C++ assignment
 * Expects :assignmentId in request params
 */
const generateTestCase = async (req, res) => {
  try {
    const { assignmentId } = req.params;

    if (!assignmentId) {
      return res.status(400).json({ error: "assignmentId is required in params" });
    }

    const assignment = await Assignment.findById(assignmentId);
    if (!assignment) {
      return res.status(404).json({ error: "Assignment not found" });
    }

    const { code, title, description, testCases } = assignment;

    // Pick max 3 test cases from assignment to guide Gemini
    const baseCases = Array.isArray(testCases) ? testCases.slice(0, 3) : [];

    // Ask Gemini to generate edge test cases in YOUR format
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `
You are a C++ expert. Given the following function:

Title: ${title}
Description: ${description || ""}
Student's submitted code:
${code}

Here are some sample test cases for reference (always follow this format):
${JSON.stringify(baseCases, null, 2)}

⚠️ Important: Always return the test cases in this exact JSON format:
[
  {
    "input": "input as a string exactly like in C++ program stdin",
    "expectedOutput": "output as a string exactly like program stdout"
  }
]

Now, generate 10 **new edge test cases** for this function in the SAME format.
Do not invent object-style keys like { "arr": ..., "target": ... }.
Use ONLY the raw string input/output format as shown above.
      `,
      config: { thinkingConfig: { thinkingBudget: 0 } }
    });

    // Extract Gemini text properly
    let text = response.candidates?.[0]?.content?.parts?.[0]?.text || "";

    // Clean the response to remove unwanted wrapping text or ```json
    text = text
      .replace(/^```(json)?/i, "")
      .replace(/```$/i, "")
      .trim();

    // Try to extract JSON array even if extra words exist
    let generatedCases = [];
    try {
      // Match first valid JSON array
      const match = text.match(/\[.*\]/s);
      if (match) {
        generatedCases = JSON.parse(match[0]);
      } else {
        throw new Error("No JSON array found in response");
      }
    } catch (err) {
      console.error("Failed to parse test cases JSON:", err.message, "Raw text:", text);
      return res.status(500).json({ error: "Failed to generate valid test cases" });
    }

    // Merge assignment test cases (up to 3) + generated test cases
    const finalTestCases = [...generatedCases];

    // ✅ Send response back to frontend
    res.json({ testCases: finalTestCases });

  } catch (err) {
    console.error("Error in generateTestCase controller:", err.message);
    res.status(500).json({ error: "Internal Server Error" });
  }
};


const execAsync = promisify(exec);

const compileCode = async (req, res) => {
  try {
    const { userCode } = req.body;

    if (!userCode || typeof userCode !== "string") {
      return res.status(400).json({
        success: false,
        error: { message: "Invalid or missing userCode." },
      });
    }

    const timestamp = Date.now();
    const filename = `code_${timestamp}.cpp`;
    const outputBin = `code_${timestamp}.out`;
    const tempDir = path.join(process.cwd(), "temp");

    // Ensure temp directory exists
    if (!fs.existsSync(tempDir)) fs.mkdirSync(tempDir, { recursive: true });

    const filepath = path.join(tempDir, filename);
    const outputPath = path.join(tempDir, outputBin);

    // Write the user's code to a temp file
    fs.writeFileSync(filepath, userCode);

    try {
      // Compile the code
      await execAsync(`g++ "${filepath}" -o "${outputPath}"`);
    } catch (compileErr) {
      const stderr = compileErr.stderr || compileErr.message;
      const match = stderr.match(/:(\d+):/);
      const line = match ? parseInt(match[1]) : null;

      return res.json({
        success: false,
        error: {
          message: stderr.split("\n")[0],
          line: line,
        },
      });
    }

    try {
      // Run the compiled program
      const { stdout } = await execAsync(`"${outputPath}"`);

      return res.json({
        success: true,
        output: stdout,
        passed: true, // You can compare stdout here with expected output
      });
    } catch (runErr) {
      return res.json({
        success: false,
        error: {
          message: runErr.stderr || runErr.message || "Runtime error",
        },
      });
    } finally {
      // Clean up compiled binary
      if (fs.existsSync(outputPath)) fs.unlinkSync(outputPath);
    }
  } catch (err) {
    return res.status(500).json({
      success: false,
      error: { message: "Server error: " + err.message },
    });
  }
};

const runCode = async (req, res) => {
  const { id } = req.params;
  const { userCode, assignmentId } = req.body;

  if (!userCode || !assignmentId) {
    return res.status(400).json({ message: "Missing userCode or assignmentId" });
  }

  try {
    const assignment = await Assignment.findById(assignmentId);
    if (!assignment) return res.status(404).json({ message: "Assignment not found" });

    const testCases = assignment.testCases;
    if (!testCases || testCases.length === 0) {
      return res.status(400).json({ message: "No test cases available in assignment" });
    }

    let passedCount = 0;
    let failedCase = null;

    for (let i = 0; i < testCases.length; i++) {
      const input = testCases[i].input;
      const expectedOutput = testCases[i].expectedOutput;

      const finalCode = `${assignment.header}\n${userCode}\n${assignment.mainFunction}`;
      const encodedCode = Buffer.from(finalCode).toString('base64');
      const encodedInput = Buffer.from(input).toString('base64');

      const response = await axios.post(
        `${process.env.JUDGE0_URL}?base64_encoded=true&wait=true`,
        {
          source_code: encodedCode,
          language_id: 52,
          stdin: encodedInput,
        },
        {
          headers: {
            "content-type": "application/json",
            "X-RapidAPI-Host": process.env.RAPIDAPI_HOST,
            "X-RapidAPI-Key": process.env.RAPIDAPI_KEY1,
          },
        }
      );

      const statusId = response.data.status.id;

      // 🔴 If it's a compilation error
      if (statusId === 6) {
        const compileOutput = Buffer.from(response.data.compile_output || '', 'base64').toString('utf8');
        const match = compileOutput.match(/Main\.cpp:(\d+):/);
        const errorLine = match ? parseInt(match[1], 10) : null;

        return res.status(400).json({
          success: false,
          error: {
            message: compileOutput.split('\n')[0] || "Compilation error occurred",
            line: errorLine,
            fullMessage: compileOutput
          },
        });
      }

      // 🔴 If not "Accepted" (status 3)
      if (statusId !== 3) {
        return res.status(400).json({
          error: response.data.status.description || "Execution failed",
        });
      }

      // ✅ Compare output
      const userOutput = Buffer.from(response.data.stdout || '', 'base64').toString('utf8').trim();
      if (userOutput === expectedOutput.trim()) {
        passedCount++;
      } else if (!failedCase) {
        failedCase = {
          testCase: i + 1,
          input,
          expectedOutput,
          userOutput,
        };
      }
    }

    if (passedCount === testCases.length) {
      return res.status(200).json({
        message: "All test cases passed",
        passed: passedCount,
        total: testCases.length,
        status: "Success",
      });
    } else {
      return res.status(200).json({
        message: "Some test cases failed",
        passed: passedCount,
        total: testCases.length,
        failedCase,
        status: "Partial",
      });
    }

  } catch (err) {
    console.error("Error during runCode:", err.message);
    if (err.response) console.error("Judge0 API Error:", err.response.data);
    res.status(500).json({ error: "Something went wrong while executing code" });
  }
};

const submitCode = async (req, res) => {
  const { id } = req.params; // studentId
  const { userCode, assignmentId, passedCount, timeTaken } = req.body;

  if (!userCode || !assignmentId) {
    return res.status(400).json({ message: "Missing userCode or assignmentId" });
  }

  try {
    // Step 1: Find assignment
    const assignment = await Assignment.findById(assignmentId);
    if (!assignment) return res.status(404).json({ message: "Assignment not found" });

    if (!assignment.testCases || assignment.testCases.length === 0) {
      return res.status(400).json({ message: "No test cases available for this assignment" });
    }

    if (passedCount === -1) {
      return res.status(400).json({ message: "Run the code before submitting" });
    }

    // Step 2: Calculate marks and result
    const marksObtained = passedCount * (assignment.marks / assignment.testCases.length);
    const percentage = (passedCount / assignment.testCases.length) * 100;
    const resultStatus = percentage >= 35 ? "pass" : "fail";

    // Step 3: Check if already submitted
    const alreadySubmitted = assignment.attempts.some(
      (attempt) =>
        attempt.studentId &&
        attempt.studentId.toString() === id.toString()
    );
    if (alreadySubmitted) return res.status(400).json({ message: "Already submitted." });

    // Step 4: Plagiarism & code quality
    const allCodes = assignment.attempts.map((a) => a.code || "");
    const plagiarismStatus = categorizePlagiarism(userCode, allCodes);
    const codeQualityCategory = await evaluateCodeQualityAI(
      userCode,
      assignment.title,
      assignment.description
    );

let finalPlagiarismStatus = plagiarismStatus.status;
if (codeQualityCategory.category === "poor") {
  finalPlagiarismStatus = "Copied";
}

assignment.attempts.push({
  studentId: id,
  submittedAt: new Date(),
  marksObtained,
  testCasesPassed: passedCount,
  timeTaken,
  code: userCode,
  codeQuality: codeQualityCategory.category,
  resultStatus: resultStatus,
  plagiarismStatus: finalPlagiarismStatus, // updated
});
    await assignment.save();

    // Step 6: Update Student lab
    const student = await Student.findOne({ userId: id });
    if (!student) return res.status(404).json({ message: "Student not found" });

    // Find the lab containing this assignment
    let labFound = null;
    for (const lab of student.labs) {
      if (!lab.assignments) continue;
      const assignmentIndex = lab.assignments.findIndex(
        (a) => a.assignmentId && a.assignmentId.toString() === assignmentId.toString()
      );
      if (assignmentIndex !== -1) {
        labFound = lab;
        const labAssignment = lab.assignments[assignmentIndex];
        lab.assignments[assignmentIndex] = {
          ...labAssignment,
          code: userCode,
          testCasesPassed: passedCount,
          marksObtained,
          totalTestCases: assignment.testCases.length,
          totalMarks: assignment.marks,
          timeTaken,
          codeQuality: codeQualityCategory.category,
          plagiarismStatus: plagiarismStatus.status,
          status: "submitted",
          submittedAt: new Date(),
        };
        break;
      }
    }

    if (!labFound)
      return res.status(404).json({ message: "Lab containing assignment not found" });

    // Step 7: Update lab analytics
    const totalAssignments = labFound.assignments.length;
    const completedAssignments = labFound.assignments.filter((a) => a.status === "submitted").length;
    const totalMarks = labFound.assignments.reduce((acc, a) => acc + (a.marksObtained || 0), 0);
    const avgTimeTaken =
      labFound.assignments.reduce((acc, a) => acc + (a.timeTaken || 0), 0) / totalAssignments;
    const plagiarismCount = labFound.assignments.filter((a) => a.plagiarismStatus !== "Not Copied").length;

    labFound.analytics = {
      totalAssignments,
      completedAssignments,
      totalMarks,
      avgTimeTaken,
      plagiarismCount,
      streak: labFound.analytics?.streak || 0,
      avgCodeQuality: codeQualityCategory.category, // placeholder
    };

    await student.save();

    return res.status(200).json({
      message: "Code submitted successfully",
      plagiarismStatus,
      codeQuality: codeQualityCategory,
    });
  } catch (err) {
    console.error("Error during submitCode:", err);
    return res.status(500).json({ message: "Something went wrong while submitting code", error: err.message });
  }
};


const createAssignment = async (req, res) => {
  try {
    const {
      title,
      description,
      teacherId,
      labId,
      difficulty,
      videoUrl,
      header,
      templateCode,
      function: functionCode,
      mainFunction,
      marks,
      deadline
    } = req.body;

    // Validate required fields
    if (
      !title ||
      !teacherId ||
      !labId ||
      !header ||
      !templateCode ||
      !functionCode ||
      !mainFunction ||
      !marks ||
      !deadline
    ) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    // Convert labId to ObjectId
    const labObjectId = new mongoose.Types.ObjectId(labId);

    // Find the lab
    const lab = await Lab.findById(labObjectId);
    if (!lab) {
      return res.status(404).json({ message: "Lab not found" });
    }

    // Create assignment
    const newAssignment = new Assignment({
      title,
      description,
      teacherId,
      labId: labObjectId,
      difficulty,
      videoUrl,
      templateCode,
      header,
      function: functionCode,
      mainFunction,
      marks,
      deadline
    });

    await newAssignment.save();

    // Push assignment to Lab model
    lab.assignments.push(newAssignment._id);
    await lab.save();

    // Get all active student userIds
    const studentUserIds = lab.students
      .filter(s => !s.isBlocked)
      .map(s => new mongoose.Types.ObjectId(s.studentId));   // FIXED

    if (studentUserIds.length > 0) {
      const updateResult = await Student.updateMany(
        {
          userId: { $in: studentUserIds }
        },
        {
          $push: {
            "labs.$[lab].assignments": {
              assignmentId: newAssignment._id,
              title: newAssignment.title,
              status: "pending",
              submittedAt: null,
              code: "",
              testCasesPassed: 0,
              totalTestCases: 0,
              marksObtained: 0,
              totalMarks: marks,
              timeTaken: 0,
              codeQuality: "unrated",
              plagiarismStatus: "Not Copied",
              resultStatus: "fail"
            }
          }
        },
        {
          arrayFilters: [
            { "lab.labId": labObjectId }   // FIXED
          ]
        }
      );

      console.log("Student update result:", updateResult);
    }

    return res.status(201).json({
      message: "Assignment created and updated to all students",
      assignment: newAssignment,
    });

  } catch (error) {
    console.error("Error creating assignment:", error);
    return res.status(500).json({ message: "Server error", error });
  }
};

const updateAssignment = async (req, res) => {
  try {
    const { assignmentId } = req.params;
    const updateData = req.body;

    // Update the assignment itself
    const updated = await Assignment.findByIdAndUpdate(
      assignmentId,
      updateData,
      { new: true }
    );

    if (!updated) {
      return res.status(404).json({ message: "Assignment not found" });
    }

    // Update the title in all students who have this assignment
    if (updateData.title) {
      await Student.updateMany(
        { "labs.assignments.assignmentId": assignmentId },
        {
          $set: {
            "labs.$[lab].assignments.$[ass].title": updateData.title
          }
        },
        {
          arrayFilters: [
            { "lab.assignments.assignmentId": assignmentId },
            { "ass.assignmentId": assignmentId }
          ]
        }
      );
    }

    return res.status(200).json({
      message: "Assignment updated successfully",
      assignment: updated
    });
  } catch (error) {
    console.error("Update Error:", error);
    return res.status(500).json({ message: "Server error", error });
  }
};


  const deleteAssignment = async (req, res) => {
    try {
      const { assignmentId } = req.params;
  
      const deleted = await Assignment.findByIdAndDelete(assignmentId);
  
      if (!deleted) {
        return res.status(404).json({ message: "Assignment not found" });
      }
  
      return res.status(200).json({ message: "Assignment deleted successfully" });
    } catch (error) {
      console.error("Delete Error:", error);
      return res.status(500).json({ message: "Server error", error });
    }
  };

 const getAssignmentData = async (req, res) => {
  try {
    const { assignmentId } = req.params;

    const assignment = await Assignment.findById(assignmentId);

    if (!assignment) {
      return res.status(404).json({ message: "Assignment not found" });
    }

    res.status(200).json(assignment);
  } catch (error) {
    console.error("Error fetching assignment:", error);
    res.status(500).json({ message: "Server error" });
  }
};

  const createTestCase = async (req, res) => {
  const { assignmentId } = req.params;
  const { input, expectedOutput } = req.body;

  try {
    // Step 1: Find assignment
    const assignment = await Assignment.findById(assignmentId);
    if (!assignment) {
      return res.status(404).json({ message: "Assignment not found" });
    }

    // Step 2: Validate request
    if (!input || !expectedOutput) {
      return res.status(400).json({ message: "Wrong input: both input and expectedOutput are required" });
    }

    // Step 3: Prepare code for Judge0
    const finalCode = `${assignment.header}\n${assignment.function}\n${assignment.mainFunction}`;
    const encodedCode = Buffer.from(finalCode).toString("base64");
    const encodedInput = Buffer.from(input).toString("base64");

    const response = await axios.post(
      `${process.env.JUDGE0_URL}?base64_encoded=true&wait=true`,
      {
        source_code: encodedCode,
        language_id: 52,
        stdin: encodedInput,
      },
      {
        headers: {
          "content-type": "application/json",
          "X-RapidAPI-Host": process.env.RAPIDAPI_HOST,
          "X-RapidAPI-Key": process.env.RAPIDAPI_KEY,
        },
      }
    );

    // Step 4: Check Judge0 response
    if (!response.data || response.data.status.id !== 3) {
      return res.status(400).json({
        message: response.data?.status?.description || "Execution error or wrong input",
      });
    }

    const userOutput = Buffer.from(response.data.stdout, "base64")
      .toString("utf8")
      .trim();

    const isAccepted = normalize(userOutput) === normalize(expectedOutput);

    // Step 5: If correct, save test case
    if (isAccepted) {
      assignment.testCases.push({ input, expectedOutput });
      await assignment.save();
    }

    // Step 6: Respond
    return res.status(200).json({
      message: isAccepted
        ? "Test case added successfully"
        : "Output did not match, test case not saved",
      output: userOutput,
      expectedOutput,
      status: isAccepted,
      testcases: assignment.testCases,
    });
  } catch (err) {
    console.error("Error during createAndCheckTestCase:", err);
    if (err.response) {
      console.error("API Response Error:", err.response.data);
    }
    return res.status(500).json({ message: "Something went wrong!", error: err.message });
  }
};

  const getTestCases = async (req, res) => {
    try {
      const { assignmentId } = req.params;
  
      const assignment = await Assignment.findById(assignmentId);
  
      if (!assignment) {
        return res.status(404).json({ message: "Assignment not found" });
      }
  
      res.status(200).json(assignment);
    } catch (error) {
      console.error("Error fetching test cases:", error);
      res.status(500).json({ message: "Server error" });
    }
  }

  const normalize = (str) =>
  str.trim().replace(/\r\n/g, "\n").replace(/\s+$/, "");

// const checkTestCase = async (req, res) => {
//   const { assignmentId } = req.params;
//   const { input, expectedOutput } = req.body;

//   try {
//     const assignment = await Assignment.findById(assignmentId);
//     if (!assignment) {
//       return res.status(404).json({ message: "Assignment not found" });
//     }

//     const finalCode = `${assignment.header}\n${assignment.function}\n${assignment.mainFunction}`;
//     const encodedCode = Buffer.from(finalCode).toString("base64");
//     const encodedInput = Buffer.from(input).toString("base64");

//     const response = await axios.post(
//       `${process.env.JUDGE0_URL}?base64_encoded=true&wait=true`,
//       {
//         source_code: encodedCode,
//         language_id: 52,
//         stdin: encodedInput,
//       },
//       {
//         headers: {
//           "content-type": "application/json",
//           "X-RapidAPI-Host": process.env.RAPIDAPI_HOST,
//           "X-RapidAPI-Key": process.env.RAPIDAPI_KEY,
//         },
//       }
//     );

//     if (response.data.status.id !== 3) {
//       return res.status(400).json({
//         error: response.data.status.description || "Execution error",
//       });
//     }

//     const userOutput = Buffer.from(response.data.stdout, "base64")
//       .toString("utf8")
//       .trim();

//     const isAccepted =
//       normalize(userOutput) === normalize(expectedOutput);

//     return res.json({
//       message: isAccepted ? "Accepted" : "Not Accepted",
//       output: userOutput,
//       expectedOutput: expectedOutput,
//       status: isAccepted,
//     });
//   } catch (err) {
//     console.error("Error during runCode:", err);
//     if (err.response) {
//       console.error("API Response Error:", err.response.data);
//     }
//     res.status(500).send("Something went wrong!");
//   }
// };

  const deleteTestCase = async (req, res) => {
  try {
    const { assignmentId, testCaseId } = req.params;

    const assignment = await Assignment.findById(assignmentId);
    if (!assignment) {
      return res.status(404).json({ message: "Assignment not found" });
    }

    const originalLength = assignment.testCases.length;
    assignment.testCases = assignment.testCases.filter(
      (tc) => tc._id.toString() !== testCaseId
    );

    if (assignment.testCases.length === originalLength) {
      return res.status(404).json({ message: "Test case not found" });
    }

    await assignment.save();

    return res.status(200).json({
      message: "Test case deleted successfully",
      testcases: assignment.testCases,
      success: true,
    });
  } catch (error) {
    console.error("Error deleting test case:", error);
    return res.status(500).json({ message: "Server error" });
  }
};

const isSubmitted = async (req, res) => {
  try {
    const { assignmentId, userId } = req.body;

    // Find the assignment by ID
    const assignment = await Assignment.findById(assignmentId);
    if (!assignment) {
      return res.status(404).json({ message: "Assignment not found" });
    }

    // Check if this user has an attempt entry
    const userAttempt = assignment.attempts.find(
      (attempt) => attempt.studentId.toString() === userId.toString()
    );

    // If found, return submission status
    if (userAttempt) {
      return res.status(200).json({
      submitted: true,
      message: "No previous attempt found. You can start the assignment.",
    });
    }

    // If not found, return not submitted
    return res.status(200).json({
      submitted: false,
      message: "No previous attempt found. You can start the assignment.",
      assignment: assignment
    });
  } catch (error) {
    console.error("Error checking submission:", error);
    res.status(500).json({ message: "Server error while checking submission." });
  }
};



module.exports = {
  createAssignment,
  updateAssignment,
  deleteAssignment,
  getAssignmentData,
  createTestCase,
  getTestCases,
  deleteTestCase, 
  // checkTestCase,
  runCode,
  compileCode,
  submitCode,
  generateTestCase,
  isSubmitted
};

