const User = require("../models/userModel");
const Teacher = require("../models/teacherModel");

const getRole = async (req, res) => {
    try {
        const user = await User.findOne({ uid: req.body.uid });
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }
        res.status(200).json({ message: "User found", user });
    } catch (error) {    
        res.status(500).json({ message: "Server Error", error });
    }
};

const getUserData = async (req, res) => {
    try {
        const user = await User.findById(req.params.id); 
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }
        res.status(200).json({ message: "User found", user });
    } catch (error) {
        res.status(500).json({ message: "Server Error", error });
    }
};

const getTeacherData = async (req, res) => {
  try {
    const userId = req.params.id;

    // Fetch teacher info
    const teacher = await Teacher.findOne({ userId });
    if (!teacher) {
      return res.status(404).json({ success: false, message: "Teacher not found" });
    }

    // Fetch user info
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    // Combine the data you need (excluding labs)
    const profileData = {
      name: user.name || "",
      email: user.email || "",
      gender: user.gender || "",
      photo: user.photo || "",
      phone: user.phone || "",
      role: user.role || "",
      employeeId: teacher.employeeId || "",
      department: teacher.department || "",
      designation: teacher.designation || "",
    };

    return res.json({ success: true, data: profileData });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Server error", error });
  }
};

const updateTeacherData = async (req, res) => {
  try {
    const userId = req.params.id;

    // 1️⃣ Update User fields
    const userFields = {};
    const allowedUserFields = ["name", "gender", "phone", "photo"];
    allowedUserFields.forEach((field) => {
      if (req.body[field] !== undefined) userFields[field] = req.body[field];
    });

    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { $set: userFields },
      { new: true }
    );

    if (!updatedUser) {
      return res.status(404).json({ message: "User not found" });
    }

    // 2️⃣ Update Teacher fields if role is teacher
    if (updatedUser.role === "teacher") {
      const teacherFields = {};
      const allowedTeacherFields = ["employeeId", "department", "designation"];
      allowedTeacherFields.forEach((field) => {
        if (req.body[field] !== undefined) teacherFields[field] = req.body[field];
      });

      await Teacher.findOneAndUpdate(
        { userId: userId },
        { $set: teacherFields },
        { new: true, upsert: true } // upsert in case teacher doc doesn't exist
      );
    }

    // 3️⃣ Return updated combined data
    const teacherData = await Teacher.findOne({ userId }).lean();
    const responseData = {
      ...updatedUser.toObject(),
      employeeId: teacherData?.employeeId || "Not Set",
      department: teacherData?.department || "Not Set",
      designation: teacherData?.designation || "Not Set",
    };

    res.status(200).json({ message: "Profile updated successfully", data: responseData });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server Error", error });
  }
};


module.exports = { getRole, getUserData, getTeacherData, updateTeacherData };