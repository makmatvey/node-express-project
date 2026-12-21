const express = require("express");
const materialController = require("../controllers/materialController");
const { checkBodyAndQuery, checkId } = require("../utils/checkRequest");

const materialRouter = express.Router();

materialRouter.use(checkBodyAndQuery);
materialRouter.param("id", checkId);

materialRouter.get("/", materialController.searchMaterialsHandler);
materialRouter.get("/:id", materialController.getMaterialByIdHandler);
materialRouter.post("/", materialController.createMaterialHandler);
materialRouter.put("/:id", materialController.updateMaterialHandler);
materialRouter.delete("/:id", materialController.deleteMaterialHandler);

module.exports = materialRouter;
