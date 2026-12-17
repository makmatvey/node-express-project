const express = require("express");

const homeworkController = require("../controllers/homeworkController");
const homeworkRouter = express.Router();

homeworkRouter.get("/", homeworkController.searchHomeworkHandler);
homeworkRouter.post("/", homeworkController.createHomeworkHandler);
homeworkRouter.put("/:id", homeworkController.updateHomeworkHandler);
homeworkRouter.delete("/:id", homeworkController.deleteHomeworkHandler);

module.exports = homeworkRouter;
