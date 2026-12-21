const express = require("express");
const gradeController = require("../controllers/gradeController");
const { checkBodyAndQuery, checkId } = require("../utils/checkRequest");

const gradeRouter = express.Router();

gradeRouter.use(checkBodyAndQuery);
gradeRouter.param("id", checkId);

gradeRouter.get("/", gradeController.searchGradesHandler);
gradeRouter.get("/:id", gradeController.getGradeByIdHandler);
gradeRouter.post("/", gradeController.createGradeHandler);
gradeRouter.put("/:id", gradeController.updateGradeHandler);
gradeRouter.delete("/:id", gradeController.deleteGradeHandler);

module.exports = gradeRouter;
