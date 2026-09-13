const express = require("express");
const router = express.Router();
const userController = require("../controllers/userController");
const authMiddleware = require("../middleware/authMiddleware");

//Địa chỉ API
router.get("/me/infor", authMiddleware, userController.getInfor);
// router.put("/me/infor", authMiddleware, userController.updateInffor);
// router.put("/me/password", authMiddleware, userController.changePassword);
router.post("/me/wallet", authMiddleware, userController.createWallet);
router.post("/me/deposit", authMiddleware, userController.deposit);
module.exports = router;
