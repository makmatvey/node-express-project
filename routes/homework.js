const express = require("express");
const homeworkController = require("../controllers/homeworkController");
const { checkBodyAndQuery, checkId } = require("../utils/checkRequest");

const homeworkRouter = express.Router();

homeworkRouter.use(checkBodyAndQuery);
homeworkRouter.param("id", checkId);

homeworkRouter.get("/", homeworkController.searchHomeworkHandler);
homeworkRouter.get("/:id", homeworkController.getHomeworkByIdHandler);
homeworkRouter.post("/", homeworkController.createHomeworkHandler);
homeworkRouter.put("/:id", homeworkController.updateHomeworkHandler);
homeworkRouter.delete("/:id", homeworkController.deleteHomeworkHandler);

module.exports = homeworkRouter;
