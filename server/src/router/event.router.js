const express = require("express");
const router = express.Router();
const eventController = require("../controllers/eventController");
const authMiddleware = require("../middleware/authMiddleware");

//Địa chỉ API để frontend gọi -> eventController
router.get("/", eventController.getAllEvent);
router.post("/", authMiddleware, eventController.createEvent);
router.get("/:id", eventController.getEventById);
module.exports = router;
