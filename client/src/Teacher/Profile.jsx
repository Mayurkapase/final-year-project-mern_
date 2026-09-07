// import React, { useState } from "react";
// import Sidebar from "./layout/Sidebar";
// import DashboardContent from "./dashboard/DashboardContent";

// const Home = () => {
//   const [collapsed, setCollapsed] = useState(false);
//   const [mobileOpen, setMobileOpen] = useState(false);

//   const toggleSidebar = () => {
//     setCollapsed(!collapsed);
//   };

//   const toggleMobileMenu = () => {
//     setMobileOpen(!mobileOpen);
//   };

//   return (
//     <div className="flex h-screen bg-background">
//       {/* Sidebar component */}
//       <Sidebar
//         collapsed={collapsed}
//         mobileOpen={mobileOpen}
//         onToggleCollapse={toggleSidebar}
//         onMobileClose={() => setMobileOpen(false)}
//         activePath="/dashboard"
//       />

//       {/* Main content area */}
//       <div className="flex-1 overflow-auto">
//         <DashboardContent
//           onMobileMenuToggle={toggleMobileMenu}
//           showMobileMenuButton={true}
//         />
//       </div>
//     </div>
//   );
// };

// export default Home;
