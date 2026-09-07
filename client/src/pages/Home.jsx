import { Link } from "react-router-dom";
import heroImage from "../assets/hero-image.png"; 
import { FaCheckCircle, FaLaptopCode, FaTasks, FaDatabase, FaChartLine, FaEye } from "react-icons/fa";

const Home = () => {
  return (
    <div className="w-full min-h-screen bg-gradient-to-r from-blue-50 to-purple-100 text-slate-700 flex flex-col-reverse md:flex-row relative overflow-hidden">

      {/* Left Side - Text */}
      <div className="w-full md:w-1/2 flex flex-col justify-center items-start px-8 sm:px-12 md:px-20 py-12 md:py-0 z-10">
        
        {/* Heading */}
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold mb-2">
          Smart Automated Assessment System <br className="hidden sm:block" /> for Programming Labs
        </h1>
        <span className="text-sm text-gray-500 mb-6">Version 1.0</span>

        {/* Description */}
        <p className="text-md sm:text-lg mb-8">
          Simplify programming lab assessments with automated scoring, instant feedback, and comprehensive performance tracking.
        </p>

        {/* Buttons */}
        <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-6 mb-10 w-full">
          <Link
            to="/login"
            className="px-6 py-3 bg-blue-600 hover:bg-blue-700 transition duration-200 rounded-lg text-white font-semibold shadow-lg transform hover:scale-105 text-center"
          >
            Login
          </Link>
          <Link
            to="/register"
            className="px-6 py-3 bg-green-500 hover:bg-green-600 transition duration-200 rounded-lg text-white font-semibold shadow-lg transform hover:scale-105 text-center"
          >
            Register
          </Link>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-12 gap-y-4 w-full">
          <div className="flex items-center space-x-3">
            <FaCheckCircle className="text-blue-600 text-2xl" />
            <span className="text-lg font-medium">Automated Scoring</span>
          </div>
          <div className="flex items-center space-x-3">
            <FaLaptopCode className="text-purple-600 text-2xl" />
            <span className="text-lg font-medium">Code Evaluation</span>
          </div>
          <div className="flex items-center space-x-3">
            <FaTasks className="text-green-600 text-2xl" />
            <span className="text-lg font-medium">Automation & Reports</span>
          </div>
          <div className="flex items-center space-x-3">
            <FaDatabase className="text-blue-500 text-2xl" />
            <span className="text-lg font-medium">Stored Data</span>
          </div>
          <div className="flex items-center space-x-3">
            <FaChartLine className="text-purple-500 text-2xl" />
            <span className="text-lg font-medium">Performance Tracking</span>
          </div>
          <div className="flex items-center space-x-3">
            <FaEye className="text-green-500 text-2xl" />
            <span className="text-lg font-medium">Real-Time Monitoring</span>
          </div>
        </div>
      </div>

      {/* Right Side - Image */}
      <div className="w-full md:w-1/2 flex justify-center items-center z-10 mt-10 md:mt-0">
        <img
          src={heroImage}
          alt="Smart Automated Assessment"
          className="w-4/5 sm:w-3/5 md:w-4/5 h-auto object-contain rounded-4xl shadow-2xl"
        />
      </div>

      {/* Decorative Circles / Background Shapes */}
      <div className="absolute top-[-50px] right-[-100px] w-72 h-72 bg-blue-200 rounded-full opacity-50 hidden sm:block"></div>
      <div className="absolute bottom-[-80px] left-[-80px] w-96 h-96 bg-purple-200 rounded-full opacity-40 hidden sm:block"></div>
    </div>
  );
};

export default Home;
