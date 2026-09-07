const express = require("express");
const router = express.Router();
const attendanceController = require("../controllers/attendanceController");
const studentController = require("../controllers/studentController");


router.get("/get/:id")
router.get("/getData/:id", studentController.getStudentData);

router.get("/:userId", studentController.getStudentProfile);
router.put("/:userId", studentController.updateStudentProfile);

module.exports = router;