const express = require("express");
const attendanceController = require("../controllers/attendanceController");
const { checkBodyAndQuery, checkId } = require("../utils/checkRequest");

const attendanceRouter = express.Router();

attendanceRouter.use(checkBodyAndQuery);
attendanceRouter.param("id", checkId);

attendanceRouter.get("/", attendanceController.searchAttendanceHandler);
attendanceRouter.get("/:id", attendanceController.getAttendanceByIdHandler);
attendanceRouter.post("/", attendanceController.createAttendanceHandler);
attendanceRouter.put("/:id", attendanceController.updateAttendanceHandler);
attendanceRouter.delete("/:id", attendanceController.deleteAttendanceHandler);

module.exports = attendanceRouter;
