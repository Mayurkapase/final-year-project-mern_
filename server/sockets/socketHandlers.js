const activeStudents = new Map();
const lastCodeMap = new Map();

const getStudentsForAssignment = (assignmentId) => {
  return Array.from(activeStudents.entries())
    .filter(([_, v]) => v.assignmentId === assignmentId)
    .map(([id]) => id);
};

const getAllStudents = () => {
  return Array.from(activeStudents.entries()).map(([id, v]) => ({
    studentId: id,
    assignmentId: v.assignmentId,
    name: v.name || "",
    photo: v.photo || "",
    code: lastCodeMap.get(id) || "",
    title: v.title || "",
  }));
};

function socketHandlers(io) {
  io.on("connection", (socket) => {
    console.log("🔌 A client connected:", socket.id);

    socket.on("student-join", ({ studentId, assid: assignmentId, name = "", photo = "", title = "" }) => {
      console.log(`📥 Student ${studentId} joined assignment ${assignmentId}`);
      socket.join(`assignment_${assignmentId}`);

      activeStudents.set(studentId, { socketId: socket.id, assignmentId, name, photo, title });

      io.to("all-teachers").emit("all-students", getAllStudents());
      io.to(`teacher_${assignmentId}`).emit("active-students", getStudentsForAssignment(assignmentId));
    });

    socket.on("code-update", ({ studentId, assid: assignmentId, code }) => {
      console.log(`✏️ Code update from ${studentId} on assignment ${assignmentId}`);
      lastCodeMap.set(studentId, code);

      const studentInfo = activeStudents.get(studentId) || {};
      const payload = {
        studentId,
        name: studentInfo.name || "",
        photo: studentInfo.photo || "",
        code,
        title: studentInfo.title || "Anonymous",
      };

      io.to("all-teachers").emit("code-update", payload);
      io.to(`teacher_${assignmentId}`).emit("code-update", payload);
    });

    socket.on("teacher-watch-all", () => {
      console.log("👁️ A teacher started watching all students");
      socket.join("all-teachers");
      socket.emit("all-students", getAllStudents());
    });

    socket.on("disconnect", (reason) => {
      let disconnectedId = null;

      for (const [id, data] of activeStudents.entries()) {
        if (data.socketId === socket.id) {
          disconnectedId = id;
          activeStudents.delete(id);
          lastCodeMap.delete(id);

          io.to(`teacher_${data.assignmentId}`).emit(
            "active-students",
            getStudentsForAssignment(data.assignmentId)
          );

          io.to("all-teachers").emit("all-students", getAllStudents());
          break;
        }
      }

      if (disconnectedId) {
        console.log(`❌ Student ${disconnectedId} disconnected - Reason: ${reason}`);
      } else {
        console.log(`❌ Unknown socket ${socket.id} disconnected - Reason: ${reason}`);
      }
    });
  });
}

module.exports = socketHandlers;
