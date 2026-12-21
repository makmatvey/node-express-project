const express = require("express");
const userController = require("../controllers/userController");
const { checkBodyAndQuery, checkId } = require("../utils/checkRequest");

const userRouter = express.Router();

userRouter.use(checkBodyAndQuery);
userRouter.param("id", checkId);

userRouter.get("/", userController.searchUsersHandler);
userRouter.get("/:id", userController.getUserByIdHandler);
userRouter.post("/", userController.createUserHandler);
userRouter.put("/:id", userController.updateUserHandler);
userRouter.delete("/:id", userController.deleteUserHandler);

module.exports = userRouter;
