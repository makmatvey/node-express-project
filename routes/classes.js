const express = require("express");
const classController = require("../controllers/classController");
const { checkBodyAndQuery, checkId } = require("../utils/checkRequest");

const classRouter = express.Router();

classRouter.use(checkBodyAndQuery);
classRouter.param("id", checkId);

classRouter.get("/", classController.searchClassesHandler);
classRouter.get("/:id", classController.getClassByIdHandler);
classRouter.post("/", classController.createClassHandler);
classRouter.put("/:id", classController.updateClassHandler);
classRouter.delete("/:id", classController.deleteClassHandler);

module.exports = classRouter;
