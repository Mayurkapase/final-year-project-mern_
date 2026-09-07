const express = require("express");
const router = express.Router();
const teacherController = require("../controllers/teacherController");
const studentController = require("../controllers/studentController");

router.get("/get/:id", teacherController.getLabs);
router.post("/create/:id", teacherController.createLab);
router.post("/update/:id", teacherController.updateLab);
router.post("/get", teacherController.getLabData);
router.post("/handleRequest/:id",teacherController.handleLabRequest);
router.get("/getRequest/:id",teacherController.getAllRequestsForTeacher);
router.get("/getAllAssignmentRequests/:teacherId",teacherController.getAllAssignmentRequests);
router.post("/updatePermission",teacherController.updatePermission);

router.put("/toggleStatus/:labId", teacherController.toggleLabStatus);
router.delete("/deleteLab/:labId", teacherController.deleteLab);
router.delete("/deleteAssignment/:assignmentId", teacherController.deleteAssignment);

//Student
router.post("/join/:id",studentController.joinLab);
router.get("/getLab/:id",studentController.getLabs);

module.exports = router;