const express = require("express");
const router = express.Router();
const userController = require("../controllers/userController");

router.post("/get-role", userController.getRole);
router.get("/get/:id", userController.getUserData);

//Teacher
router.get("/teacher/get/:id", userController.getTeacherData);
router.put("/teacher/update/:id", userController.updateTeacherData);

module.exports = router;