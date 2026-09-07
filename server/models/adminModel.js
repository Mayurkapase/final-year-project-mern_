const mongoose = require("mongoose");

const adminSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    managedLabs: [{ type: mongoose.Schema.Types.ObjectId, ref: "Lab" }], // Admin can manage multiple labs
    managedUsers: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }], // Admin can manage students & teachers
    actionsLog: [
      {
        actionType: {
          type: String,
          enum: ["createdLab", "deletedLab", "blockedUser", "unblockedUser", "modifiedAssignment"],
          required: true,
        },
        targetID: { type: mongoose.Schema.Types.ObjectId, required: true }, // Could be Lab, User, or Assignment
        performedAt: { type: Date, default: Date.now },
        details: { type: String, default: "" },
      },
    ],
  },
  { timestamps: true }
);

const Admin = mongoose.model("Admin", adminSchema);
module.exports = Admin;
