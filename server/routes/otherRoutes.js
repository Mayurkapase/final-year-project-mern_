const express = require("express");
const router = express.Router();
const teacherController = require("../controllers/teacherController");
const studentController = require("../controllers/studentController");

router.get("/getAllAssignments/:id", teacherController.getAllAssignments);
router.post("/generateReport/:id/:assignmentId", teacherController.generateReport);
router.get("/getReports/:id",teacherController.getReports);
router.get("/reports/download/:reportId",teacherController.downloadReport);

module.exports = router;