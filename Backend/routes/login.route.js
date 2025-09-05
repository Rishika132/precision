const express = require("express");
const {login ,addUser,fetchUsers}  = require("../controller/login.controller");
const router = express.Router();
router.post("/login", login);
router.post("/add-user",addUser);
router.get("/users",fetchUsers);
module.exports = router;
