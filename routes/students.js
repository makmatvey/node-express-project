const express = require("express");

const studentController = require("../controllers/studentController");
const studentRouter = express.Router();

studentRouter.get("/", studentController.searchStudentsHandler);
studentRouter.post("/", studentController.createStudentHandler);
studentRouter.put("/:id", studentController.updateStudentHandler);
studentRouter.delete("/:id", studentController.deleteStudentHandler);

module.exports = studentRouter;
