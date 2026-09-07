const Lab = require("../models/labModel");
const Teacher = require("../models/teacherModel");
const Student = require("../models/studentModel");
const User = require("../models/userModel");
const Assignment = require("../models/assignmentModel");
const mongoose = require('mongoose');
const Report = require("../models/reportModel");
const PDFDocument = require("pdfkit");

// GET all labs for a teacher
const getLabs = async (req, res) => {
  try {
    const { id } = req.params; // this is userId of teacher
    const teacher = await Teacher.findOne({ userId: id });
    if (!teacher) return res.status(404).json({ error: "Teacher not found" });

    const labs = await Lab.find({ teacherId: id });
    res.status(200).json({ islabs: labs.length > 0, labs });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal server error" });
  }
};

// CREATE a new lab
const createLab = async (req, res) => {
  try {
    const { id } = req.params; // this is userId of teacher
    const { labName, joinId } = req.body;

    const teacher = await Teacher.findOne({ userId: id });
    if (!teacher) return res.status(404).json({ error: "Teacher not found" });

    const existingLab = await Lab.findOne({ joinId: joinId });
    if (existingLab) {
      return res.status(400).json({ error: "joinId already exists" });
    }

    const lab = new Lab({
      labName,
      teacherId: id,
      students: [],
      joinId,
      autoJoin: false,
      studentsCount: 0,
      assignments: [],
      active: true,
    });

    await lab.save();
    res.status(201).json({ message: "Lab created successfully", lab });
  } catch (error) {
    console.error(error);
    if (error.code === 11000) {
      return res.status(400).json({ error: "joinId must be unique" });
    }
    res.status(500).json({ error: "Internal server error" });
  }
};

// UPDATE lab
const updateLab = async (req, res) => {
  try {
    const { id, labName, autoJoin, joinId, active } = req.body;
    const lab = await Lab.findById(id);
    if (!lab) return res.status(404).json({ error: "Lab not found" });

    lab.labName = labName;
    lab.autoJoin = autoJoin;
    lab.joinId = joinId;
    lab.active = active;

    await lab.save();
    res.status(200).json({ message: "Lab updated successfully", lab });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal server error" });
  }
};

// GET specific lab with assignments
const getLabData = async (req, res) => {
    try {
      const { id } = req.body;
  
      const lab = await Lab.findById(id);
  
      if (!lab) {
        return res.status(404).json({ error: "Lab not found" });
      }
      const assignments = await Assignment.find({ labId: new mongoose.Types.ObjectId(id) }).lean();
      res.status(200).json({
        message: "Lab found",
        lab,
        assignments,
      });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    }
  };

// Accept join request
const handleLabRequest = async (req, res) => {
  try {
    const { id } = req.params; // teacher's id from params
    const { labId, studentId, action } = req.body; // action: "accept" or "reject"

    // Find lab
    const lab = await Lab.findById(labId);
    if (!lab) return res.status(404).json({ error: "Lab not found" });

    // Verify teacher ownership
    if (lab.teacherId.toString() !== id)
      return res.status(401).json({ error: "Unauthorized" });

    // Find student by userId reference
    const student = await Student.findOne({ userId: studentId });
    if (!student) return res.status(404).json({ error: "Student not found" });

    // Fetch student name from User model
    const studentUser = await User.findById(studentId);
    const studentName = studentUser?.name || "Unknown";

    if (action === "accept") {
      // Add student to lab if not already present
      if (!lab.students.some((s) => s.studentId.toString() === studentId)) {
        lab.students.push({ studentId, studentName, isBlocked: false });
        lab.studentsCount += 1;
      }

      // Add lab to student's labs if not already added
      if (!student.labs.some((l) => l.labId.toString() === labId)) {
        student.labs.push({ labId: lab._id, labName: lab.labName });
      }
    }

    // Update join request status
    lab.joinRequests = lab.joinRequests.map((req) => {
      if (req.studentId.toString() === studentId) req.status = action === "accept" ? "accepted" : "rejected";
      return req;
    });

    await lab.save();
    if (action === "accept") await student.save();

    res.status(200).json({ message: `Request ${action}ed successfully`, lab, student: action === "accept" ? student : null });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
};

const getAllRequestsForTeacher = async (req, res) => {
  const { id } = req.params;

  try {
    // Find all labs for this teacher
    const labs = await Lab.find({ teacherId:id });

    if (!labs || labs.length === 0) {
      return res.status(404).json({ error: "No labs found for this teacher" });
    }

    // Collect all pending requests across all labs
    const pendingRequests = [];

    labs.forEach(lab => {
      lab.joinRequests
        .filter(req => req.status === "pending") // only pending
        .forEach(req => {
          pendingRequests.push({
            labId: lab._id,
            labName: lab.labName,
            studentId: req.studentId,
            studentName: req.studentName,
            requestedAt: req.requestedAt,
          });
        });
    });

    res.status(200).json({ pendingRequests });
  } catch (error) {
    console.error("Error fetching pending requests:", error);
    res.status(500).json({ error: "Server error while fetching pending requests" });
  }
};

const getAllAssignments = async (req, res) => {
  try {
    const { id } = req.params; // teacherId

    // Step 1: Find all labs of the teacher and populate assignments
    const labs = await Lab.find({ teacherId: id }).populate("assignments", "title");

    if (!labs || labs.length === 0) {
      return res.status(404).json({ message: "No labs found for this teacher" });
    }

    // Step 2: Extract required fields only
    const result = labs.flatMap((lab) =>
      lab.assignments.map((assignment) => ({
        assignmentId: assignment._id,
        assignmentName: assignment.title,
        labId: lab._id,
        labName: lab.labName,
      }))
    );

    if (result.length === 0) {
      return res.status(404).json({ message: "No assignments found for these labs" });
    }

    // Step 3: Send clean response
    res.status(200).json({
      message: "Assignments fetched successfully",
      assignments: result,
    });
  } catch (error) {
    console.error("Error fetching assignments:", error);
    res.status(500).json({
      message: "Server error while fetching assignments",
      error: error.message,
    });
  }
};

function formatTime(seconds) {
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;
  return `${hrs > 0 ? hrs + "h " : ""}${mins > 0 ? mins + "m " : ""}${secs}s`.trim();
}

const generateReport = async (req, res) => {
  try {
    const { assignmentId } = req.params;

    if (!assignmentId) {
      return res.status(400).json({ message: "assignmentId is required" });
    }

    // Find assignment
    const assignment = await Assignment.findById(assignmentId);
    if (!assignment) return res.status(404).json({ message: "Assignment not found" });

    // Find lab
    const lab = await Lab.findById(assignment.labId);
    if (!lab) return res.status(404).json({ message: "Lab not found" });

    // Collect student attempts
    const studentsData = [];
    for (const attempt of assignment.attempts) {
      const user = await User.findById(attempt.studentId);
      if (!user) continue;

      studentsData.push({
        name: user.name || "Unknown",
        timeTaken: formatTime(attempt.timeTaken || 0),
        testCasesPassed: attempt.testCasesPassed || 0,
        marksObtained: attempt.marksObtained || 0,
        plagiarism: attempt.plagiarismStatus === "Not Copied" ? "No" : "Yes",
        result: attempt.status === "pass" ? "Pass" : "Fail",
      });
    }

    // Create report
    const reportName = `${assignment.title.replace(/\s+/g, "_")}_${lab.labName.replace(/\s+/g, "_")}_${Date.now()}`;
    const report = new Report({
      teacherId: assignment.teacherId,
      labId: assignment.labId,
      assignmentId: assignment._id,
      reportName,
      students: studentsData,
    });

    await report.save();

    res.status(201).json({
      message: "Report generated successfully",
      report,
    });
  } catch (error) {
    console.error("Error generating report:", error);
    res.status(500).json({ message: "Server error while generating report" });
  }
};

const getReports = async (req, res) => {
  try {
    const { id } = req.params;

    if (!id) {
      return res.status(400).json({ message: "Teacher ID is required" });
    }

    // Find reports for this teacher
    const reports = await Report.find({ teacherId:id }).lean();

    res.status(200).json({ reports });
  } catch (error) {
    console.error("Error fetching reports:", error);
    res.status(500).json({ message: "Server error while fetching reports" });
  }
};

const downloadReport = async (req, res) => {
  try {
    const { reportId } = req.params;
    const report = await Report.findById(reportId).lean();
    if (!report) return res.status(404).json({ message: "Report not found" });

    // Fetch related names
    const assignment = await Assignment.findById(report.assignmentId).lean();
    const lab = await Lab.findById(report.labId).lean();

    // Response headers
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename=${report.reportName}.pdf`
    );

    const doc = new PDFDocument({ margin: 50, size: "A4" });
    doc.pipe(res);

    // ===== HEADER =====
    doc
      .font("Helvetica-Bold")
      .fontSize(16)
      .text("K.K. Wagh Institute of Engineering Education & Research", {
        align: "center",
      })
      .moveDown(0.2)
      .font("Helvetica")
      .fontSize(12)
      .text("Nashik, Maharashtra, India", { align: "center" })
      .moveDown(1);

    // ===== TITLE =====
    const assignmentName = assignment?.title || "Unknown Assignment";
    const labName = lab?.labName || "Unknown Lab";
    const now = new Date();
    const formattedDate = now.toLocaleDateString("en-IN", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
    const formattedTime = now.toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
    });

    doc
      .font("Helvetica-Bold")
      .fontSize(14)
      .text(`Assignment: ${assignmentName}`, { align: "center" })
      .moveDown(0.3)
      .font("Helvetica")
      .fontSize(13)
      .text(`Lab: ${labName}`, { align: "center" })
      .moveDown(0.3)
      .font("Helvetica")
      .fontSize(11)
      .text(`Generated On: ${formattedDate}, ${formattedTime}`, {
        align: "center",
      })
      .moveDown(1);

    // ===== TOTALS =====
    const totalStudents = report.students.length;
    const totalMarks = assignment.marks;
    const totalTestCases = assignment.testCases.length;

    doc.font("Helvetica-Bold").fontSize(11)
   .text(`Total Students: ${totalStudents}`, { align: "left" })
   .moveDown(0.2)
   .text(`Total Marks: ${totalMarks}`, { align: "left" })
   .moveDown(0.2)
   .text(`Total Test Cases: ${totalTestCases}`, { align: "left" })
   .moveDown(1);

    // ===== TABLE LAYOUT =====
    const startX = 60; // shifts table to right
    const pageWidth = doc.page.width - doc.page.margins.left - doc.page.margins.right;
    const availableWidth = pageWidth - 20;

    const columns = [
      { header: "Sr.", key: "srno", width: 40 },
      { header: "Name", key: "name", width: 130 },
      { header: "Time Taken", key: "timeTaken", width: 90 },
      { header: "Test Cases", key: "testCasesPassed", width: 80 },
      { header: "Marks", key: "marksObtained", width: 70 },
      { header: "Plagiarism", key: "plagiarism", width: 70 },
      { header: "Result", key: "result", width: 70 },
    ];

    // Auto-scale if total width exceeds available space
    const totalWidth = columns.reduce((sum, col) => sum + col.width, 0);
    if (totalWidth > availableWidth) {
      const scale = availableWidth / totalWidth;
      columns.forEach((col) => (col.width = Math.floor(col.width * scale)));
    }

    // Calculate X positions
    let x = startX;
    columns.forEach((col) => {
      col.x = x;
      x += col.width;
    });
    const endX = x;
    const rowHeight = 25;
    let y = doc.y;

    const totalRows = report.students.length + 1; // +1 for header
    const tableHeight = totalRows * rowHeight;

    // ===== TABLE BORDER =====
    doc.strokeColor("#000").rect(startX, y, endX - startX, tableHeight).stroke();

    // Horizontal lines
    for (let i = 0; i <= totalRows; i++) {
      const lineY = y + i * rowHeight;
      doc.moveTo(startX, lineY).lineTo(endX, lineY).stroke();
    }

    // Vertical lines
    columns.forEach((col) => {
      doc.moveTo(col.x, y).lineTo(col.x, y + tableHeight).stroke();
    });
    doc.moveTo(endX, y).lineTo(endX, y + tableHeight).stroke();

    // ===== HEADER TEXT =====
    doc.font("Helvetica-Bold").fontSize(10);
    columns.forEach((col) => {
      doc.text(col.header, col.x + 2, y + 7, {
        width: col.width - 4,
        align: "center",
      });
    });

    // ===== STUDENT DATA =====
    y += rowHeight;
    doc.font("Helvetica").fontSize(9);

    report.students.forEach((s, i) => {
      const row = {
        srno: i + 1,
        name: s.name,
        timeTaken: s.timeTaken,
        testCasesPassed: s.testCasesPassed,
        marksObtained: s.marksObtained,
        plagiarism: s.plagiarism,
        result: s.result,
      };

      columns.forEach((col) => {
        doc.text(row[col.key].toString(), col.x + 2, y + 7, {
          width: col.width - 4,
          align: "center",
        });
      });
      y += rowHeight;
    });

    doc.end();
  } catch (err) {
    console.error("Error generating PDF:", err);
    res.status(500).json({ message: "Server error while generating PDF" });
  }
};

const getStudents = async (req,res)=>{
  try {
    const { id } = req.params;
    const labs = await Lab.find({teacherId:id});
    res.status(200).json(labs);
  } catch (error) {
    console.log(error);
    res.status(500).json({ error: "Server error" });
  }
}

const getAllAssignmentRequests = async (req, res) => {
  try {
    const { teacherId } = req.params;

    // Get labs
    const labs = await Lab.find({ teacherId });

    if (!labs.length) {
      return res.json({
        success: true,
        labs: [],
        message: "No labs found for this teacher",
      });
    }

    // For each lab → fetch assignments
    const finalData = await Promise.all(
      labs.map(async (lab) => {
        const assignments = await Assignment.find({ labId: lab._id });

        const assignmentData = assignments.map((assign) => ({
          assignmentId: assign._id,
          assignmentTitle: assign.title,
          pending: assign.requests.filter((r) => r.permission === "pending"),
          approved: assign.requests.filter((r) => r.permission === "yes"),
          rejected: assign.requests.filter((r) => r.permission === "no"),
        }));

        return {
          labId: lab._id,
          labName: lab.labName,
          assignments: assignmentData,
        };
      })
    );

    res.json({ success: true, labs: finalData });
  } catch (error) {
    console.error("Error fetching assignment requests:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};

const updatePermission = async (req, res) => {
  try {
    const { assignmentId, studentId, permission } = req.body;

    // Required fields check
    if (!assignmentId || !studentId || !permission) {
      return res.status(400).json({
        success: false,
        message: "Missing required fields",
      });
    }

    // Check valid permission
    const validPermissions = ["pending", "yes", "no"];
    if (!validPermissions.includes(permission)) {
      return res.status(400).json({
        success: false,
        message: "Invalid permission value",
      });
    }

    const assignment = await Assignment.findById(assignmentId);
    if (!assignment) {
      return res.status(404).json({
        success: false,
        message: "Assignment not found",
      });
    }

    // Find student request entry
    const requestEntry = assignment.requests.find(
      (r) => r.studentId.toString() === studentId.toString()
    );

    if (!requestEntry) {
      return res.status(404).json({
        success: false,
        message: "Request entry not found",
      });
    }

    // Update request status
    requestEntry.permission = permission;
    requestEntry.respondedAt = new Date();

    await assignment.save();

    res.json({
      success: true,
      message: `Permission updated to "${permission}"`,
      updated: requestEntry,
    });
  } catch (error) {
    console.log("Update permission error:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};

const toggleLabStatus = async (req, res) => {
  try {
    const { labId } = req.params;
    const lab = await Lab.findById(labId);
    if (!lab) return res.status(404).json({ error: "Lab not found" });

    lab.active = !lab.active;
    await lab.save();

    res.status(200).json({ message: `Lab is now ${lab.active ? "Active" : "Inactive"}`, lab });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error toggling lab status" });
  }
};

// 2️⃣ Delete Lab (with name confirmation)
const deleteLab = async (req, res) => {
  try {
    const { labId } = req.params;
    const { confirmName } = req.body;

    const lab = await Lab.findById(labId);
    if (!lab) return res.status(404).json({ error: "Lab not found" });

    if (lab.labName !== confirmName) {
      return res.status(400).json({ error: "Lab name does not match. Deletion aborted." });
    }

    // Delete all assignments of this lab
    await Assignment.deleteMany({ labId });

    // Delete the lab itself
    await lab.deleteOne();

    res.status(200).json({ message: "Lab and its assignments deleted successfully." });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error deleting lab" });
  }
};

// 3️⃣ Delete Assignment from Lab
const deleteAssignment = async (req, res) => {
  try {
    const { assignmentId } = req.params;

    const assignment = await Assignment.findById(assignmentId);
    if (!assignment) return res.status(404).json({ error: "Assignment not found" });

    // Remove assignment reference from lab
    await Lab.findByIdAndUpdate(assignment.labId, { $pull: { assignments: assignment._id } });

    await assignment.deleteOne();

    res.status(200).json({ message: "Assignment deleted successfully." });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error deleting assignment" });
  }
};


module.exports = {
  getLabs,
  createLab,
  updateLab,
  deleteLab,
  getLabData,
  getAllRequestsForTeacher,
  getAllAssignments,
  generateReport,
  getReports,
  downloadReport,
  getStudents,
  getAllAssignmentRequests,
  updatePermission,
  handleLabRequest,
  toggleLabStatus,
  deleteAssignment,
};
