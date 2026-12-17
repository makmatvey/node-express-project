const express = require("express");

const teacherController = require("../controllers/teacherController");
const teacherRouter = express.Router();

teacherRouter.get("/", teacherController.searchTeachersHandler);
teacherRouter.post("/", teacherController.createTeacherHandler);
teacherRouter.put("/:id", teacherController.updateTeacherHandler);
teacherRouter.delete("/:id", teacherController.deleteTeacherHandler);

module.exports = teacherRouter;
