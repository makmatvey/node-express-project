const express = require("express");
const subjectController = require("../controllers/subjectController");
const { checkBodyAndQuery, checkId } = require("../utils/checkRequest");

const subjectRouter = express.Router();

subjectRouter.use(checkBodyAndQuery);
subjectRouter.param("id", checkId);

subjectRouter.get("/", subjectController.searchSubjectsHandler);
subjectRouter.get("/:id", subjectController.getSubjectByIdHandler);
subjectRouter.post("/", subjectController.createSubjectHandler);
subjectRouter.put("/:id", subjectController.updateSubjectHandler);
subjectRouter.delete("/:id", subjectController.deleteSubjectHandler);

module.exports = subjectRouter;
