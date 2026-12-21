const express = require("express");
const studentController = require("../controllers/studentController");
const { checkBodyAndQuery, checkId } = require("../utils/checkRequest");

const studentRouter = express.Router();

studentRouter.use(checkBodyAndQuery);
studentRouter.param("id", checkId);

studentRouter.get("/", studentController.searchStudentsHandler);
studentRouter.get("/:id", studentController.getStudentByIdHandler);
studentRouter.post("/", studentController.createStudentHandler);
studentRouter.put("/:id", studentController.updateStudentHandler);
studentRouter.delete("/:id", studentController.deleteStudentHandler);

module.exports = studentRouter;
