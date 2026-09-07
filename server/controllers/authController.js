const User = require("../models/userModel");
const Teacher = require("../models/teacherModel");
const Student = require("../models/studentModel");
const jwt = require("jsonwebtoken");

const createModel = async (id, role) => {
  if (role === "teacher") {
    return await Teacher.create({ userId: id });
  } else {
    console.log(id, role);
    return await Student.create({ userId: id });
  }
};

const registerUser = async (req, res) => {
  const { uid, email, role } = req.body;

  try {
    let user = await User.findOne({ uid });

    if (!user) {
      const extractedName = email.split("@")[0].replace(/\./g, " ");
      const name = extractedName
        .split(" ")
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(" ");

      user = new User({ uid, email, name, role });
      await user.save();
      await createModel(user._id, role);
    }

    res.status(200).json({ message: "User registered successfully", user });
  } catch (error) {
    console.error("Error during user registration:", error);
    res.status(500).json({ message: "Server Error", error });
  }
};

const googleAuth = async (req, res) => {
  const { uid, name, email, photo, role } = req.body;

  try {
    let user = await User.findOne({ uid });
    if (!user) {
      user = new User({ uid, name, email, photo, role });
      await user.save();
      await createModel(user._id, role);
    }
    res.status(200).json({ message: "User logged in successfully", user });
  } catch (error) {
    res.status(500).json({ message: "Server Error", error });
  }
};

const generateToken = (user) => {
  return jwt.sign({ uid: user.uid, email: user.email, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: "7d", 
  });
};


const loginUser = async (req, res) => {
  try {
      const { uid, email } = req.body; // Get from frontend (Firebase response)

      let user = await User.findOne({ uid });

      if (!user) {
          return res.status(404).json({ message: "User not found" });
      }

      const token = generateToken(user);
      res.json({ message: "Login Successful", token, user });
  } catch (error) {
      res.status(500).json({ message: "Server Error", error });
  }
};


module.exports = { registerUser,googleAuth, loginUser };
