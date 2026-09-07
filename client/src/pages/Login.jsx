import { useState, useEffect } from "react";
import { auth, provider } from "../firebase/firebaseConfig";
import { signInWithEmailAndPassword, signInWithPopup, signInWithRedirect, getRedirectResult } from "firebase/auth";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import googleIcon from "../assets/google.png";
import SidePopup from "../components/SidePopup";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();
  const [showPopup, setShowPopup] = useState(false);
  const [msg, setMsg] = useState("");
  const [success, setSuccess] = useState(false);
  const API_URL = import.meta.env.VITE_URL;

  const handleNavigate = async (id) => {
    try {
      const response = await axios.post(`${API_URL}/api/user/get-role`, { uid: id });
      const role = response.data.user.role;

      setTimeout(() => {
        const userId = response.data.user._id;
        if (role === "teacher") navigate(`/user/t/${userId}/`);
        else if (role === "student") navigate(`/user/s/${userId}/`);
        else if (role === "admin") navigate(`/admin/me/${userId}/`);
        else navigate("/dashboard");
      }, 2000); 
    } catch (error) {
      console.log(error);
      setMsg("Error fetching role!");
      setSuccess(false);
      setShowPopup(true);
    }
  };

  const handleLogin = async () => {
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      const res = await axios.post(`${API_URL}/api/auth/login`, {
        uid: user.uid,
        email: user.email,
      });

      localStorage.setItem("token", res.data.token);
      localStorage.setItem("id", res.data.user._id);
      setMsg("Login Successful!");
      setSuccess(true);
      setShowPopup(true);

      setTimeout(() => {
        setShowPopup(false);
        handleNavigate(user.uid);
      }, 2000);
    } catch (error) {
      setMsg(error.message);
      setSuccess(false);
      setShowPopup(true);

      setTimeout(() => setShowPopup(false), 3500);
    }
  };

  const handleGoogleLogin = async () => {
    try {
      provider.setCustomParameters({ display: "popup" });

      let userCredential;
      if (window.innerWidth <= 768) {
        await signInWithRedirect(auth, provider);
      } else {
        userCredential = await signInWithPopup(auth, provider);
      }

      if (userCredential) {
        setMsg("Google Login Successful!");
        setSuccess(true);
        setShowPopup(true);
        setTimeout(() => setShowPopup(false), 2000);
        await processLogin(userCredential);
      }
    } catch (error) {
      if(error.status == 404){
        setMsg("User not found!");
      }
      else{
        setMsg(error.message);
      }
      setSuccess(false);
      setShowPopup(true);
      setTimeout(() => setShowPopup(false), 3500);
    }
  };

  useEffect(() => {
    const handleRedirectResult = async () => {
      try {
        const userCredential = await getRedirectResult(auth);
        if (userCredential) {
          await processLogin(userCredential);
        }
      } catch (error) {
        setMsg(error.message);
        setSuccess(false);
        setShowPopup(true);
        setTimeout(() => setShowPopup(false), 3500);
      }
    };

    handleRedirectResult();
  }, []);

  const processLogin = async (userCredential) => {
    if (!userCredential) return;
    const user = userCredential.user;

    const res = await axios.post(`${API_URL}/api/auth/login`, {
      uid: user.uid,
      email: user.email,
    });
    localStorage.setItem("token", res.data.token);
    localStorage.setItem("id", res.data.user._id);

    handleNavigate(user.uid);
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-r from-blue-500 to-purple-600">
      <div className="bg-white shadow-lg rounded-2xl p-8 w-96">
        <h2 className="text-3xl font-semibold text-center text-gray-800 mb-6">Sign In</h2>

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
          className="w-full p-3 mb-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <button
          onClick={handleLogin}
          className="w-full bg-blue-600 text-white font-medium py-3 rounded-lg hover:bg-blue-700 transition"
        >
          Login
        </button>

        <div className="flex items-center my-5">
          <hr className="flex-grow border-gray-300" />
          <span className="mx-2 text-gray-500">or</span>
          <hr className="flex-grow border-gray-300" />
        </div>

        <button
          onClick={handleGoogleLogin}
          className="w-full bg-gray-100 text-gray-700 font-medium py-3 rounded-lg hover:bg-gray-200 flex items-center justify-center gap-3 transition"
        >
          <img src={googleIcon} alt="Google Logo" className="w-5 h-5" />
          Sign in with Google
        </button>

        <p className="text-center mt-4 text-gray-700">
          Don't have an account?{" "}
          <span
            className="text-blue-600 cursor-pointer hover:underline"
            onClick={() => navigate("/register")}
          >
            Register here
          </span>
        </p>
      </div>

      {/* Popup Message */}
      {showPopup && <SidePopup message={msg} isGood={success} />}
    </div>
  );
};

export default Login;
