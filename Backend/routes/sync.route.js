const express = require("express");
const router = express.Router();
const {SyncProducts,add,fetchStatus,fetchProducts,getSyncData} = require("../controller/sync.controller");
router.get("/products", SyncProducts);
router.get("/fetch-status", fetchStatus);
router.get("/fetch-products", fetchProducts);
router.get("/syncpage", getSyncData); 
router.get("/add", add);
module.exports = router;
