const mongoose = require("mongoose");

const teacherSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true, 
    },

    employeeId: {
      type: String,
    },

    department: {
      type: String,
      default: "",
    },

    designation: {
      type: String,
      default: "Faculty",
    },

    labs: [
      {
        labId: { type: mongoose.Schema.Types.ObjectId, ref: "Lab" },
        labName: { type: String },
      },
    ],

  },
  { timestamps: true }
);

const Teacher = mongoose.model("Teacher", teacherSchema);
module.exports = Teacher;
