const express = require("express");
const teacherController = require("../controllers/teacherController");
const { checkBodyAndQuery, checkId } = require("../utils/checkRequest");

const teacherRouter = express.Router();

teacherRouter.use(checkBodyAndQuery);
teacherRouter.param("id", checkId);

teacherRouter.get("/", teacherController.searchTeachersHandler);
teacherRouter.get("/:id", teacherController.getTeacherByIdHandler);
teacherRouter.post("/", teacherController.createTeacherHandler);
teacherRouter.put("/:id", teacherController.updateTeacherHandler);
teacherRouter.delete("/:id", teacherController.deleteTeacherHandler);

module.exports = teacherRouter;
