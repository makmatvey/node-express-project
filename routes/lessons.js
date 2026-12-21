const express = require("express");
const lessonController = require("../controllers/lessonController");
const { checkBodyAndQuery, checkId } = require("../utils/checkRequest");

const lessonRouter = express.Router();

lessonRouter.use(checkBodyAndQuery);
lessonRouter.param("id", checkId);

lessonRouter.get("/", lessonController.searchLessonsHandler);
lessonRouter.get("/:id", lessonController.getLessonByIdHandler);
lessonRouter.post("/", lessonController.createLessonHandler);
lessonRouter.put("/:id", lessonController.updateLessonHandler);
lessonRouter.delete("/:id", lessonController.deleteLessonHandler);

module.exports = lessonRouter;
