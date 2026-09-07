const mongoose = require("mongoose");

const assignmentSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      default: "",
    },
    teacherId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Teacher",
      required: true,
    },
    labId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Lab",
      required: true,
    },
    difficulty: {
      type: String,
      enum: ["easy", "medium", "hard"],
      default: "easy",
    },
    videoUrl: {
      type: String,
      default: "",
    },
    templateCode: {
      type: String,
      required: true,
    },
    header: {
      type: String,
      required: true,
    },
    function: {
      type: String,
      required: true,
    },
    mainFunction: {
      type: String,
      required: true,
    },

    testCases: [
      {
        input: { type: String, required: true },
        expectedOutput: { type: String, required: true },
      },
    ],

    marks: {
      type: Number,
      default: 10,
    },

    isOpen: {
      type: Boolean,
      default: true,
    },

    deadline: {
      type: Date,
      default: null,
    },

    submissionType: {
      type: String,
      enum: ["normal", "reopened", "closed"],
      default: "normal",
    },
    requests: [
      {
        studentId: { type: mongoose.Schema.Types.ObjectId, ref: "Student" },
        studentName: { type: String, required: true }, // ← optional: remove if not needed
        requestedAt: { type: Date, default: Date.now },
        permission: {
          type: String,
          enum: ["yes", "no", "pending"],
          default: "pending",
        },
      },
    ],

    attempts: [
      {
        studentId: { type: mongoose.Schema.Types.ObjectId, ref: "Student" },
        submittedAt: { type: Date, default: Date.now },
        marksObtained: { type: Number, default: 0 },
        testCasesPassed: { type: Number, default: 0 },
        timeTaken: { type: Number, default: 0 },
        codeQuality: {
          type: String,
          enum: ["poor", "average", "excellent", "unrated"],
          default: "unrated",
        },
        code: { type: String, default: "" },
        status: {
          type: String,
          enum: ["pass", "fail"],
          default: "fail",
        },
        plagiarismStatus: {
          type: String,
          enum: ["Copied", "Partially Copied", "Not Copied"],
          default: "Not Copied",
        },
      },
    ],
  },
  { timestamps: true }
);

const Assignment = mongoose.model("Assignment", assignmentSchema);
module.exports = Assignment;
