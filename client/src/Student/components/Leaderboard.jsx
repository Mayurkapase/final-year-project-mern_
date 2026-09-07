import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { Pencil, Code, Activity } from "lucide-react";

const API_URL = import.meta.env.VITE_URL;

const StudentStatsPanel = ({ userId }) => {
  const [user, setUser] = useState(null);
  const [photo, setPhoto] = useState("");
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [leetStats, setLeetStats] = useState(null);
  const [githubStats, setGithubStats] = useState(null);
  const [loadingLeet, setLoadingLeet] = useState(true);
  const [loadingGithub, setLoadingGithub] = useState(true);
  const [leetcodeName, setLeetcodeName] = useState("guest");
  const [githubName, setGithubName] = useState("guest");
  const navigate = useNavigate();

  // Fetch user info
  useEffect(() => {
    const fetchUser = async () => {
      try {
        const response = await axios.get(`${API_URL}/api/user/get/${userId}`);
        const res = await axios.get(`${API_URL}/student/${userId}`);
        const { student } = res.data;

        setLeetcodeName(student.socialLinks?.dsaProfile);
        setGithubName(student.socialLinks?.github);
        setPhoto(response.data.user.photo);
        setUser(response.data.user);
      } catch (error) {
        console.error("Error fetching user:", error);
      }
    };
    fetchUser();
  }, [userId]);

  // Fetch LeetCode stats
  useEffect(() => {
    const fetchLeetCodeStats = async (username) => {
      if (!username) return;
      try {
        const res = await axios.get(`https://leetcode-stats-api.herokuapp.com/${username}`);
        setLeetStats(res.data);
      } catch (err) {
        console.error("LeetCode stats fetch error:", err);
      } finally {
        setLoadingLeet(false);
      }
    };

    fetchLeetCodeStats(leetcodeName);
  }, [leetcodeName]);

  // Fetch GitHub stats
  useEffect(() => {
    const fetchGithubStats = async (username) => {
      if (!username) return;
      try {
        const res = await axios.get(`https://api.github.com/users/${username}`);
        setGithubStats(res.data);
      } catch (err) {
        console.error("GitHub stats fetch error:", err);
      } finally {
        setLoadingGithub(false);
      }
    };
    fetchGithubStats(githubName);
  }, [githubName]);

  // Online/offline status
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  return (
    <div className="p-6 flex flex-col gap-6">
      {/* Profile Section */}
      <div className="flex items-center gap-4 p-3 bg-white rounded-xl shadow hover:shadow-md transition duration-200">
        <img
          src={photo}
          alt="Profile"
          referrerPolicy="no-referrer"
          onError={(e) => {
            e.target.onerror = null;
            e.target.src = "https://via.placeholder.com/48";
          }}
          className="w-12 h-12 rounded-full border-2 border-indigo-400 shadow-sm"
        />
        <div className="flex justify-between items-start gap-2 w-full mt-2">
          <div>
            <h4 className="text-base font-semibold text-gray-800">{user?.name}</h4>
            <p className="text-sm text-gray-500 capitalize">{user?.role}</p>
            <div className="flex items-center gap-1 mt-1">
              <span
                className={`h-2.5 w-2.5 rounded-full ${
                  isOnline ? "bg-green-500 animate-pulse" : "bg-red-500"
                }`}
              ></span>
              <p className={`text-xs font-medium ${isOnline ? "text-green-600" : "text-red-600"}`}>
                {isOnline ? "Online" : "Offline"}
              </p>
            </div>
          </div>
          <button
            onClick={() => navigate(`/user/s/${userId}/profile`)}
            className="flex items-center gap-1 text-indigo-600 hover:text-indigo-800 text-sm font-medium px-2 py-1 rounded-md hover:bg-indigo-50 transition duration-200"
          >
            <Pencil size={14} /> Edit
          </button>
        </div>
      </div>

      {/* LeetCode Stats Panel */}
      <div className="bg-white border border-slate-200 rounded-xl shadow p-4 transition hover:shadow-lg duration-200">
        <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200">
          <h3 className="text-lg md:text-xl font-semibold text-gray-800 flex items-center gap-2">
            <Code className="text-indigo-500" /> My LeetCode Stats
          </h3>
          <span className="text-xs text-gray-400">Auto-updated</span>
        </div>

        {loadingLeet ? (
          <p className="text-center text-gray-400 mt-4">Connecting to LeetCode...</p>
        ) : leetStats ? (
          <div className="mt-4 flex flex-col gap-3 text-gray-700">
            <div className="flex justify-between">
              <span className="text-sm font-medium">Total Questions Solved:</span>
              <span className="text-sm font-semibold">{leetStats.totalSolved}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm font-medium">Ranking:</span>
              <span className="text-sm font-semibold">#{leetStats.ranking || "N/A"}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm font-medium">Easy / Medium / Hard:</span>
              <span className="text-sm font-semibold">
                {leetStats.easySolved} / {leetStats.mediumSolved} / {leetStats.hardSolved}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm font-medium">Acceptance Rate:</span>
              <span className="text-sm font-semibold">{leetStats.acceptanceRate}%</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm font-medium">Contribution Points:</span>
              <span className="text-sm font-semibold">{leetStats.contributionPoints}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm font-medium">Total Questions:</span>
              <span className="text-sm font-semibold">{leetStats.totalQuestions}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm font-medium">Total Easy / Medium / Hard:</span>
              <span className="text-sm font-semibold">
                {leetStats.totalEasy} / {leetStats.totalMedium} / {leetStats.totalHard}
              </span>
            </div>
          </div>
        ) : (
          <p className="text-center text-gray-400 mt-4">No LeetCode stats found.</p>
        )}
      </div>

      {/* GitHub Stats Panel */}
      <div className="bg-white border border-slate-200 rounded-xl shadow p-4 transition hover:shadow-lg duration-200">
        <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200">
          <h3 className="text-lg md:text-xl font-semibold text-gray-800 flex items-center gap-2">
            <Activity className="text-gray-700" /> My GitHub Stats
          </h3>
          <span className="text-xs text-gray-400">Auto-updated</span>
        </div>

        {loadingGithub ? (
          <p className="text-center text-gray-400 mt-4">Connecting to GitHub...</p>
        ) : githubStats ? (
          <div className="mt-4 flex flex-col gap-3 text-gray-700">
            <div className="flex justify-between">
              <span className="text-sm font-medium">Public Repositories:</span>
              <span className="text-sm font-semibold">{githubStats.public_repos}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm font-medium">Followers:</span>
              <span className="text-sm font-semibold">{githubStats.followers}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm font-medium">Following:</span>
              <span className="text-sm font-semibold">{githubStats.following}</span>
            </div>
          </div>
        ) : (
          <p className="text-center text-gray-400 mt-4">No GitHub stats found.</p>
        )}
      </div>
    </div>
  );
};

export default StudentStatsPanel;
