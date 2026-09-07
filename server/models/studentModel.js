const mongoose = require("mongoose");

const studentSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },

    studentId: {
      type: String,
      default: "",
    },

    dob: {
      type: Date,
      default: null,
    },

    address: {
      street: { type: String, default: "" },
      city: { type: String, default: "" },
      state: { type: String, default: "" },
    },

    socialLinks: {
      github: { type: String, default: "" },
      linkedin: { type: String, default: "" },
      dsaProfile:{ type: String, default: ""},
    },

    labs: [
      {
        labId: { type: mongoose.Schema.Types.ObjectId, ref: "Lab" },
        labName: { type: String, required: true },
        assignments: [
          {
            assignmentId: { type: mongoose.Schema.Types.ObjectId, ref: "Assignment" },
            title: { type: String },
            status: {
              type: String,
              enum: ["pending", "submitted", "locked"],
              default: "pending",
            },
            submittedAt: { type: Date, default: null },
            code: { type: String, default: "" },
            testCasesPassed: { type: Number, default: 0 },
            totalTestCases: { type: Number, default: 0 },
            marksObtained: { type: Number, default: 0 },
            totalMarks: { type: Number, default: 0 },
            timeTaken: { type: Number, default: 0 },
            codeQuality: { type: String, default: "unrated" },
            plagiarismStatus: { type: String, default: "Not Copied" },
            resultStatus: {
              type: String,
              enum: ["pass", "fail"],
              default: "fail",
            },
          },
        ],

        analytics: {
          totalMarks: { type: Number, default: 0 },
          totalAssignments: { type: Number, default: 0 },
          completedAssignments: { type: Number, default: 0 },
          plagiarismCount: { type: Number, default: 0 },
          avgTimeTaken: { type: Number, default: 0 },
          streak: { type: Number, default: 0 },
          maxStreak: { type: Number, default: 0 },
          codingScore: { type: Number, default: 0 },
        },

        isCompleted: { type: Boolean, default: false },
      },
    ],
  },
  { timestamps: true }
);

const Student = mongoose.model("Student", studentSchema);
module.exports = Student;
