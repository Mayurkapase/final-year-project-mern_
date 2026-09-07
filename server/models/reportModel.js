const mongoose = require("mongoose");

const reportSchema = new mongoose.Schema(
  {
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
    assignmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Assignment",
      required: true,
    },
    reportName: {
      type: String,
      required: true,
      trim: true,
    },
    students: [
      {
        name: { type: String, required: true },
        timeTaken: { type: String, required: true }, // e.g. "12m 45s"
        testCasesPassed: { type: Number, required: true },
        marksObtained: { type: Number, required: true },
        plagiarism: { type: String, enum: ["Yes", "No"], required: true, default: "No" },
        result: { type: String, enum: ["Pass", "Fail"], required: true, default: "Fail" },
      },
    ],
  },
  { timestamps: true }
);

const Report = mongoose.model("Report", reportSchema);
module.exports = Report;
