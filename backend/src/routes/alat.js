const express = require("express");
const router = express.Router();
const alatController = require("../controllers/alatController");

router.get("/alat", alatController.getAll);
router.post("/alat", alatController.create);
router.put("/alat/:id", alatController.update);
router.delete("/alat/:id", alatController.remove);

module.exports = router;
