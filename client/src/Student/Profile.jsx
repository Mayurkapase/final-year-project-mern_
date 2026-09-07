import React, { useState, useEffect } from "react";
import axios from "axios";
import { useParams, useNavigate } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import SidePopup from "../components/SidePopup";

const API_URL = import.meta.env.VITE_URL;

const Profile = () => {
  const { id: userId } = useParams();
  const navigate = useNavigate();

  const [userData, setUserData] = useState({
    name: "",
    email: "",
    gender: "",
    phone: "",
    role: "",
    isVerified: "",
    address: { street: "", city: "", state: "" },
    socialLinks: { github: "", linkedin: "", dsaProfile: "" },
    dob: "",
    studentId: "",
  });

  const [loading, setLoading] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [showPopup, setShowPopup] = useState(false);
  const [msg, setMsg] = useState("");
  const [success, setSuccess] = useState(false);

  // Fetch profile
  useEffect(() => {
    if (!userId) return;

    const fetchProfile = async () => {
      setLoading(true);
      try {
        const res = await axios.get(`${API_URL}/student/${userId}`);
        const { user, student } = res.data;

        // Log API response
        console.log("API Response:", res.data);

        setUserData({
          name: user.name || "Not Set",
          email: user.email || "Not Set",
          gender: user.gender || "Not Set",
          phone: user.phone || "Not Set",
          role: user.role || "Not Set",
          isVerified: user.isVerified ? "Verified" : "Not Verified",
          address: student.address || { street: "", city: "", state: "" },
          socialLinks: {
            github: student.socialLinks?.github || "",
            linkedin: student.socialLinks?.linkedin || "",
            dsaProfile: student.socialLinks?.dsaProfile || "",
          },
          dob: student.dob ? new Date(student.dob).toISOString().split("T")[0] : "",
          studentId: student.studentId || "",
        });
      } catch (err) {
        console.error("Fetch Error:", err);
        setMsg("Failed to fetch profile");
        setSuccess(false);
        setShowPopup(true);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [userId]);

  // Log userData whenever it updates
  useEffect(() => {
    console.log("Updated userData:", userData);
  }, [userData]);

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name.startsWith("address.")) {
      const key = name.split(".")[1];
      setUserData((prev) => ({ ...prev, address: { ...prev.address, [key]: value } }));
    } else if (name.startsWith("socialLinks.")) {
      const key = name.split(".")[1];
      setUserData((prev) => ({
        ...prev,
        socialLinks: { ...prev.socialLinks, [key]: value },
      }));
    } else {
      setUserData((prev) => ({ ...prev, [name]: value }));
    }
  };

  // Update profile
  const handleUpdate = async () => {
    setUpdating(true);
    try {
      await axios.put(`${API_URL}/student/${userId}`, {
        user: {
          name: userData.name,
          gender: userData.gender,
          phone: userData.phone,
        },
        student: {
          address: userData.address,
          socialLinks: userData.socialLinks,
          dob: userData.dob,
          studentId: userData.studentId,
        },
      });
      setMsg("Profile updated successfully");
      setSuccess(true);
      setShowPopup(true);
    } catch (err) {
      console.error("Update Error:", err);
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
        <h2 className="text-3xl font-bold mb-6 text-indigo-700">Student Profile</h2>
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
                className="w-full rounded-lg border px-4 py-2 text-indigo-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div className="flex-1">
              <label className="block text-lg font-semibold text-gray-700 mb-1">Gender</label>
              <select
                name="gender"
                value={userData.gender}
                onChange={handleChange}
                className="w-full rounded-lg border px-4 py-2 text-indigo-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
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
              <label className="block text-lg font-semibold text-gray-700 mb-1">Student ID</label>
              <input
                type="text"
                name="studentId"
                value={userData.studentId}
                onChange={handleChange}
                className="w-full rounded-lg border px-4 py-2 text-indigo-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div className="flex-1">
              <label className="block text-lg font-semibold text-gray-700 mb-1">Date of Birth</label>
              <input
                type="date"
                name="dob"
                value={userData.dob}
                onChange={handleChange}
                className="w-full rounded-lg border px-4 py-2 text-indigo-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          {/* Address */}
          <div>
            <h3 className="text-lg font-semibold mb-2">Address</h3>
            <div className="flex flex-col md:flex-row gap-4">
              {["street", "city", "state"].map((field) => (
                <input
                  key={field}
                  type="text"
                  name={`address.${field}`}
                  placeholder={field.charAt(0).toUpperCase() + field.slice(1)}
                  value={userData.address[field]}
                  onChange={handleChange}
                  className="flex-1 rounded-lg border px-4 py-2 text-indigo-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              ))}
            </div>
          </div>

          {/* Social Links */}
          <div>
            <h3 className="text-lg font-semibold mb-2">Social Links</h3>
            <div className="flex flex-col md:flex-row gap-4">
              <input
                type="text"
                name="socialLinks.github"
                placeholder="GitHub"
                value={userData.socialLinks.github}
                onChange={handleChange}
                className="flex-1 rounded-lg border px-4 py-2 text-indigo-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <input
                type="text"
                name="socialLinks.linkedin"
                placeholder="LinkedIn"
                value={userData.socialLinks.linkedin}
                onChange={handleChange}
                className="flex-1 rounded-lg border px-4 py-2 text-indigo-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <input
                type="text"
                name="socialLinks.dsaProfile"
                placeholder="LinkedIn"
                value={userData.socialLinks.dsaProfile}
                onChange={handleChange}
                className="flex-1 rounded-lg border px-4 py-2 text-indigo-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>
        </div>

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
