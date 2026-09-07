const express = require("express");
const router = express.Router();
const assignmentController = require("../controllers/assignementController")
const studentController = require("../controllers/studentController")
//const { checkCodeSimilarity } = require("../controllers/codeSimilarityController");

//teacher routes assignment
router.post("/create/:id",assignmentController.createAssignment);
router.put("/update/:assignmentId",assignmentController.updateAssignment);
router.put("/delete/:id",assignmentController.deleteAssignment);
router.get("/get/:assignmentId",assignmentController.getAssignmentData);

//Test case
router.post("/createTest/:assignmentId",assignmentController.createTestCase);
router.delete("/deleteTest/:assignmentId/:index",assignmentController.deleteTestCase);
router.get("/testcases/:assignmentId",assignmentController.getTestCases);
// router.post("/testcases/:assignmentId",assignmentController.checkTestCase);
router.delete("/testcases/:assignmentId/:testCaseId",assignmentController.deleteTestCase);

//student routes assignment
router.post("/run/:id",assignmentController.runCode);
router.post("/compile/:id",assignmentController.compileCode)
router.post("/submit/:id",assignmentController.submitCode);
router.post("/check",assignmentController.isSubmitted);
router.get("/check-permission/:studentId/:assignmentId",studentController.checkPermission);

//AI
router.get("/generateTestCases/:assignmentId",assignmentController.generateTestCase);


module.exports = router;