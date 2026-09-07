import React, { useState, useEffect } from "react";
import axios from "axios";
import { useParams, useNavigate } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import SidePopup from "../../components/SidePopup";

const API_URL = import.meta.env.VITE_URL;

const Profile = () => {
  const { id: userId } = useParams();
  const navigate = useNavigate();

  const [userData, setUserData] = useState({
    name: "",
    email: "",
    gender: "",
    phone: "",
    photo: "",
    role: "",
    isVerified: "",
    employeeId: "",
    department: "",
    designation: "",
  });

  const [loading, setLoading] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [showPopup, setShowPopup] = useState(false);
  const [msg, setMsg] = useState("");
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (!userId) return;

    const fetchProfile = async () => {
      setLoading(true);
      try {
        const res = await axios.get(`${API_URL}/api/user/teacher/get/${userId}`);
        const data = res.data.data;

        setUserData({
          name: data.name || "Not Set",
          email: data.email || "Not Set",
          gender: data.gender || "Not Set",
          phone: data.phone || "Not Set",
          photo: data.photo || "",
          role: data.role || "Not Set",
          isVerified: data.isVerified ? "Verified" : "Not Verified",
          employeeId: data.employeeId || "",
          department: data.department || "",
          designation: data.designation || "",
        });
      } catch (err) {
        console.error(err);
        setMsg("Failed to fetch profile");
        setSuccess(false);
        setShowPopup(true);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [userId]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setUserData((prev) => ({ ...prev, [name]: value }));
  };

  const handleUpdate = async () => {
    setUpdating(true);
    try {
      await axios.put(`${API_URL}/api/user/teacher/update/${userId}`, userData);
      setMsg("Profile updated successfully");
      setSuccess(true);
      setShowPopup(true);
    } catch (err) {
      console.error(err);
      setMsg("Update failed");
      setSuccess(false);
      setShowPopup(true);
    } finally {
      setUpdating(false);
      setTimeout(() => setShowPopup(false), 3000);
    }
  };

  if (loading)
    return <p className="text-center py-10 text-gray-600">Loading profile...</p>;

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-10 bg-gray-50">
      <div className="w-full max-w-3xl bg-white p-8 md:p-10 rounded-2xl shadow-xl">
        <h2 className="text-3xl font-bold mb-6 text-indigo-700">Profile</h2>

        {/* Basic Info */}
        <div className="grid gap-6">
          <div className="flex flex-col md:flex-row gap-6">
            <div className="flex-1">
              <label className="block text-lg font-semibold text-gray-700 mb-1">Name</label>
              <input
                type="text"
                name="name"
                value={userData.name}
                onChange={handleChange}
                className="w-full rounded-lg border border-indigo-300 px-4 py-2 text-indigo-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div className="flex-1">
              <label className="block text-lg font-semibold text-gray-700 mb-1">Email</label>
              <input
                type="email"
                name="email"
                value={userData.email}
                disabled
                className="w-full rounded-lg border border-gray-300 px-4 py-2 bg-gray-100 text-gray-600 cursor-not-allowed"
              />
            </div>
          </div>

          <div className="flex flex-col md:flex-row gap-6">
            <div className="flex-1">
              <label className="block text-lg font-semibold text-gray-700 mb-1">Phone</label>
              <input
                type="text"
                name="phone"
                value={userData.phone}
                onChange={handleChange}
                className={`w-full rounded-lg border px-4 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                  userData.phone === "Not Set" ? "text-gray-400" : "text-indigo-900"
                }`}
              />
            </div>

            <div className="flex-1">
              <label className="block text-lg font-semibold text-gray-700 mb-1">Gender</label>
              <select
                name="gender"
                value={userData.gender}
                onChange={handleChange}
                className={`w-full rounded-lg border px-4 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                  userData.gender === "Not Set" ? "text-gray-400" : "text-indigo-900"
                }`}
              >
                <option value="">Select</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
            </div>
          </div>

          <div className="flex flex-col md:flex-row gap-6">
            <div className="flex-1">
              <label className="block text-lg font-semibold text-gray-700 mb-1">Role</label>
              <input
                type="text"
                name="role"
                value={userData.role}
                disabled
                className="w-full rounded-lg border px-4 py-2 bg-gray-100 text-gray-600 cursor-not-allowed"
              />
            </div>

            <div className="flex-1">
              <label className="block text-lg font-semibold text-gray-700 mb-1">Verification</label>
              <input
                type="text"
                name="isVerified"
                value={userData.isVerified}
                disabled
                className="w-full rounded-lg border px-4 py-2 bg-gray-100 text-gray-600 cursor-not-allowed"
              />
            </div>
          </div>
        </div>

        {/* Teacher Fields */}
        {userData.role === "teacher" && (
          <>
            <h3 className="text-xl font-semibold mt-8 mb-4 text-gray-800 border-b pb-2">
              Teacher Details
            </h3>
            <div className="grid md:grid-cols-3 gap-4">
              <input
                type="text"
                name="employeeId"
                placeholder="Employee ID"
                value={userData.employeeId}
                onChange={handleChange}
                className={`rounded-lg border px-4 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                  userData.employeeId === "Not Set" ? "text-gray-400" : "text-indigo-900"
                }`}
              />
              <input
                type="text"
                name="department"
                placeholder="Department"
                value={userData.department}
                onChange={handleChange}
                className={`rounded-lg border px-4 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                  userData.department === "Not Set" ? "text-gray-400" : "text-indigo-900"
                }`}
              />
              <input
                type="text"
                name="designation"
                placeholder="Designation"
                value={userData.designation}
                onChange={handleChange}
                className={`rounded-lg border px-4 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                  userData.designation === "Not Set" ? "text-gray-400" : "text-indigo-900"
                }`}
              />
            </div>
          </>
        )}

        {/* Buttons */}
        <div className="flex justify-center gap-6 mt-8">
          <button
            onClick={() => navigate(-1)}
            className="px-6 py-2 bg-red-300 rounded-lg hover:bg-red-400"
          >
            Back
          </button>

          <button
            onClick={handleUpdate}
            className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
          >
            {updating ? "Updating..." : "Update"}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {showPopup && <SidePopup message={msg} isGood={success} />}
      </AnimatePresence>
    </div>
  );
};

export default Profile;
