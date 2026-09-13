const express = require("express");
const router = express.Router();

const adminController = require("../controllers/adminController");

const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../../middleware/adminMiddleware");
router.get(
  "/roleRequests",
  authMiddleware,
  adminMiddleware,
  adminController.getAllRequests,
);
router.put(
  "/roleRequests/:id/approve",
  authMiddleware,
  adminMiddleware,
  adminController.approve,
);

router.put(
  "/roleRequests/:id/reject",
  authMiddleware,
  adminMiddleware,
  adminController.reject,
);
router.put(
  "/roleRequests/:id/suspend",
  authMiddleware,
  adminMiddleware,
  adminController.suspend,
);
router.delete(
  "/roleRequests/:id/remove",
  authMiddleware,
  adminMiddleware,
  adminController.remove,
);

module.exports = router;
