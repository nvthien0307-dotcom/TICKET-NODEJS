const express = require("express");
const router = express.Router();
const myTicketController = require("../controllers/myTicketController");
const authMiddleware = require("../middleware/authMiddleware");

router.get("/", authMiddleware, myTicketController.getInforTicket);

module.exports = router;
