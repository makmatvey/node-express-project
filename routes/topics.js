const express = require("express");
const topicController = require("../controllers/topicController");
const { checkBodyAndQuery, checkId } = require("../utils/checkRequest");

const topicRouter = express.Router();

topicRouter.use(checkBodyAndQuery);
topicRouter.param("id", checkId);

topicRouter.get("/", topicController.searchTopicsHandler);
topicRouter.get("/:id", topicController.getTopicByIdHandler);
topicRouter.post("/", topicController.createTopicHandler);
topicRouter.put("/:id", topicController.updateTopicHandler);
topicRouter.delete("/:id", topicController.deleteTopicHandler);

module.exports = topicRouter;
