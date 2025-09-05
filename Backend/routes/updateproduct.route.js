const express = require("express");
const router = express.Router();
const { updateBulkInventory, updateProducts } = require("../controller/updateproduct.controller");
//http://localhost:3000/update/update-inventory
router.post("/update-inventory", updateBulkInventory);
router.post("/update-product", updateProducts);
module.exports = router;
