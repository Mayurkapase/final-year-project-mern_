import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { auth, provider } from "../firebase/firebaseConfig";
import { createUserWithEmailAndPassword, signInWithPopup } from "firebase/auth";
import { FaUserGraduate, FaChalkboardTeacher } from "react-icons/fa";
import googleIcon from "../assets/google.png";
import SidePopup from "../components/SidePopup";

const Register = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("");
  const [loading, setLoading] = useState(false);
  const [showRoleModal, setShowRoleModal] = useState(false);
  const [googleUser, setGoogleUser] = useState(null);
  const [showPopup, setShowPopup] = useState(false);
  const [msg, setMsg] = useState("");
  const [success, setSuccess] = useState(false);

  const navigate = useNavigate();
  const API_URL = import.meta.env.VITE_URL;

  const handleRegister = async () => {
    if (!email || !password || !role) {
      setMsg("Please fill all fields!");
      setSuccess(false);
      setShowPopup(true);
      setTimeout(() => setShowPopup(false), 3500);
      return;
    }

    setLoading(true);
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      await axios.post(`${API_URL}/api/auth/register`, {
        uid: user.uid,
        email,
        role,
      });

      setMsg("Registration Successful!");
      setSuccess(true);
      setShowPopup(true);
      setTimeout(() => navigate("/login"), 2000);
    } catch (error) {
      setMsg(error.message);
      setSuccess(false);
      setShowPopup(true);
    } finally {
      setLoading(false);
      setTimeout(() => setShowPopup(false), 3500);
    }
  };

  const handleGoogleLogin = async () => {
    setLoading(true);
    try {
      provider.setCustomParameters({ display: "popup" });
      const result = await signInWithPopup(auth, provider);
      if (result && result.user) {
        setGoogleUser(result.user);
        setShowRoleModal(true);
      } else {
        throw new Error("Google Sign-In failed.");
      }
    } catch (error) {
      setMsg(error.message);
      setSuccess(false);
      setShowPopup(true);
      setTimeout(() => setShowPopup(false), 3500);
    } finally {
      setLoading(false);
    }
  };

  const handleRoleSelection = async (selectedRole) => {
    if (!googleUser) return;

    setRole(selectedRole);
    setShowRoleModal(false);
    try {
      await axios.post(`${API_URL}/api/auth/google`, {
        uid: googleUser.uid,
        name: googleUser.displayName,
        email: googleUser.email,
        photo: googleUser.photoURL,
        role: selectedRole,
      });

      setMsg("Google Registration Successful!");
      setSuccess(true);
      setShowPopup(true);
      setTimeout(() => navigate("/login"), 2000);
    } catch (error) {
      setMsg(error.message);
      setSuccess(false);
      setShowPopup(true);
    } finally {
      setTimeout(() => setShowPopup(false), 3500);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-r from-blue-500 to-purple-600">
      <div className="bg-white shadow-lg rounded-2xl p-6 w-96">
        <h2 className="text-2xl font-semibold text-center mb-5">Create an Account</h2>

        <input
          type="email"
          placeholder="Email"
          className="w-full p-3 mb-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <input
          type="password"
          placeholder="Password"
          className="w-full p-3 mb-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <div className="flex justify-between gap-4 mb-3">
          <button
            className={`w-1/2 flex items-center justify-center p-3 rounded-lg transition duration-200 ${
              role === "student" ? "bg-green-500 text-white" : "bg-gray-100"
            }`}
            onClick={() => setRole("student")}
          >
            <FaUserGraduate className="mr-2" /> Student
          </button>
          <button
            className={`w-1/2 flex items-center justify-center p-3 rounded-lg transition duration-200 ${
              role === "teacher" ? "bg-green-500 text-white" : "bg-gray-100"
            }`}
            onClick={() => setRole("teacher")}
          >
            <FaChalkboardTeacher className="mr-2" /> Teacher
          </button>
        </div>

        <button
          onClick={handleRegister}
          className="w-full py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition duration-200"
          disabled={loading}
        >
          {loading ? "Registering..." : "Register"}
        </button>

        <div className="flex items-center my-5">
          <hr className="flex-grow border-gray-300" />
          <span className="mx-2 text-gray-500">or</span>
          <hr className="flex-grow border-gray-300" />
        </div>

        <button
          onClick={handleGoogleLogin}
          className="w-full bg-gray-100 text-gray-700 font-medium py-3 rounded-lg hover:bg-gray-200 flex items-center justify-center gap-3 transition duration-200"
        >
          <img src={googleIcon} alt="Google Logo" className="w-5 h-5" />
          Sign in with Google
        </button>

        <p className="text-center mt-4 text-gray-700">
          Already have an account?{" "}
          <span className="text-blue-600 cursor-pointer hover:underline" onClick={() => navigate("/login")}>
            Login here
          </span>
        </p>
      </div>

      {/* Modal */}
      {showRoleModal && googleUser && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
          <div className="bg-white p-6 rounded-lg shadow-lg w-80">
            <h2 className="text-xl font-semibold text-center mb-4">Choose Your Role</h2>
            <div className="flex justify-center gap-6">
              <button
                className="flex flex-col items-center p-4 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition duration-200"
                onClick={() => handleRoleSelection("student")}
              >
                <FaUserGraduate size={30} />
                Student
              </button>
              <button
                className="flex flex-col items-center p-4 bg-green-500 text-white rounded-lg hover:bg-green-600 transition duration-200"
                onClick={() => handleRoleSelection("teacher")}
              >
                <FaChalkboardTeacher size={30} />
                Teacher
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Pop-up Message */}
      {showPopup && <SidePopup message={msg} isGood={success} />}
    </div>
  );
};

export default Register;
