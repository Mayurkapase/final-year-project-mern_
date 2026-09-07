import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import StudentDashboard from "./pages/Sdashboard";
import TeacherDashboard from "./pages/Tdashboard";
import Dashboard from "./pages/Dashboard";

function App() {
    return (
            <Router>
                <Routes>
                    <Route path="/" element={<Home />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />
                    <Route path="/dashboard" element={<Dashboard/>}/>
                    <Route path="/user/s/:id/*" element={ <StudentDashboard /> }/>
                    <Route path="/user/t/:id/*" element={ <TeacherDashboard /> }/>
                </Routes>
            </Router>
    );
}

export default App;
