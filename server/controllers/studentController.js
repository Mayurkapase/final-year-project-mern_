const Lab = require("../models/labModel");
const Student = require("../models/studentModel");
const User = require("../models/userModel");
const Assignment = require("../models/assignmentModel");
const mongoose = require('mongoose');


const joinLab = async (req, res) => {
    try {
        const { id } = req.params;
        const {joinId} = req.body;
        const lab = await Lab.findOne({joinId: joinId});
        if(!lab) return res.status(404).json({error: "Lab not found"});
        const student = await Student.findOne({userId: id});
        if(!student) return res.status(404).json({error: "Student not found"});

        if(student.labs.includes(lab._id)) return res.status(400).json({error: "You have already joined this lab"});
        const alreadyRequested = lab.joinRequests.find(r => r.studentId.toString() === id);
if (alreadyRequested) {
  return res.status(400).json({ error: "Request already sent" });
}
      const user = await User.findOne({_id: student.userId});
        if(!user) return res.status(404).json({error: "User not found"});
        if(user.name === "") return res.status(400).json({error: "Please complete your profile before joining a lab"});

        lab.joinRequests.push({studentId: id, studentName:user.name, requestedAt: Date.now(), status: "pending"});
        await lab.save();

        res.status(200).json({message: "Request sent successfully", lab,student});
    } catch (error) {
    console.log(error);
    res.status(500).json({error: "Server error"});
    }
}

const getLabs = async (req, res) => {
try {
    const { id } = req.params; // student userId

     const studentId = new mongoose.Types.ObjectId(id);
    const student = await Student.findOne({ userId: studentId });

    if (!student) return res.status(404).json({ error: "Student not found" });

    const labs = await Lab.find({
  students: {
    $elemMatch: {
      studentId: id,
      isBlocked: false, 
    },
  },
});

    if (!labs || labs.length === 0) {
      return res.status(404).json({ error: "No labs found for this student" });
    }

    res.status(200).json({ islabs: labs.length > 0, labs });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal server error" });
  }
};

const getStudentData = async (req,res) =>{
    try {
        const {id} = req.params;
        const student = await Student.findOne({userId:id});
        if(!student) return res.status(404).json({error: "Student not found"});
        res.status(200).json({student});
    } catch (error) {
        console.log(error);
        res.status(500).json({error: "Server error"});
    }
}

const checkPermission = async (req, res) => {
  try {
    const { studentId, assignmentId } = req.params;
    const assignment = await Assignment.findById(assignmentId);
    if (!assignment) {
      return res.json({ permissionStatus: "not-found",success: false });
    }

    let reqEntry = assignment.requests.find(
      r => r.studentId.toString() === studentId
    );

    // ---- IF NO EXISTING REQUEST → CREATE NEW ONE ----
    if (!reqEntry) {
      const student = await Student.findOne({ userId: studentId }).lean();

      if (!student) {
        return res.json({ permissionStatus: "student-not-found",success: false });
      }
      const user = await User.findOne({ _id: student.userId }).lean();

      if (!user) {
        return res.json({ permissionStatus: "user-not-found",success: false });
      }

      const newRequest = {
        studentId,
        studentName: user.name || "Unknown",
        requestedAt: new Date(),
        permission: "pending"
      };

      assignment.requests.push(newRequest);
      await assignment.save();

      return res.json({
        permissionStatus: "pending",
        message: "request sent successfully",
        request: newRequest
      });
    }

    return res.json({ data: reqEntry.permission ,success: true });

  } catch (error) {
    console.log(error);
    return res.json({ permissionStatus: "error" });
  }
};

const getStudentProfile = async (req, res) => {
  try {
    const { userId } = req.params;

    const user = await User.findById(userId).lean();
    if (!user) return res.status(404).json({ error: "User not found" });

    const student = await Student.findOne({ userId: user._id })
      .populate("labs.labId", "labName active")
      .populate("labs.assignments.assignmentId", "title marks")
      .lean();

      console.log(student);

    res.status(200).json({ user, student });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
};

// Update student profile
const updateStudentProfile = async (req, res) => {
  try {
    const { userId } = req.params;
    const updateData = req.body;

    const user = await User.findByIdAndUpdate(userId, updateData.user || {}, { new: true });
    const student = await Student.findOneAndUpdate(
      { userId },
      updateData.student || {},
      { new: true }
    );

    res.status(200).json({ message: "Profile updated", user, student });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
};



module.exports = {joinLab,getLabs,getStudentData,checkPermission,getStudentProfile,updateStudentProfile};