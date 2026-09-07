const mongoose = require("mongoose");

const LabSchema = new mongoose.Schema(
  {
    labName: { type: String, required: true },
    teacherId: { type: mongoose.Schema.Types.ObjectId, ref: "Teacher", required: true },

    // Track students and blocked status individually
    students: [
      {
        studentId: { type: mongoose.Schema.Types.ObjectId, ref: "Student", required: true },
        studentName: { type: String, required: true },
        isBlocked: { type: Boolean, default: false },
      },
    ],

    joinId: { type: String, required: true, unique: true },
    autoJoin: { type: Boolean, default: false },
    studentsCount: { type: Number, default: 0 },
    assignments: [{ type: mongoose.Schema.Types.ObjectId, ref: "Assignment" }],
    active: { type: Boolean, default: true },

    joinRequests: [
      {
        studentId: { type: mongoose.Schema.Types.ObjectId, ref: "Student" },
        studentName: { type: String, default: "" }, // <-- added field
        requestedAt: { type: Date, default: Date.now },
        status: { type: String, enum: ["pending", "accepted", "rejected"], default: "pending" },
      },
    ],
  },
  { timestamps: true }
);

module.exports = mongoose.model("Lab", LabSchema);
