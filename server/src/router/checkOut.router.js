const express = require("express");
const router = express.Router();
const checkOutController = require("../controllers/checkoutController");
const authMiddleware = require("../middleware/authMiddleware");

router.post("/", authMiddleware, checkOutController.checkOut);

module.exports = router;
