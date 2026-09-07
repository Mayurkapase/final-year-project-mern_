const AttendanceModel = require("../models/attendanceModel");
const LabModel = require("../models/labModel");

const getStudents = async(req,res)=>{
    const {id} = req.params;
    
    try {
        
    } catch (error) {
        console.error("Error during getting students:", error);
        res.status(500).json({ message: "Server Error", error });
    }
}