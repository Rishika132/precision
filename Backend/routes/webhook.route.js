const express = require("express");
const {Webhook,Webhook2} = require("../controller/webhook.controller");
const router = express.Router();
//http://localhost:8080/webhook/order
router.post("/order",Webhook);
router.post("/shopify-order",Webhook2);
module.exports = router;
