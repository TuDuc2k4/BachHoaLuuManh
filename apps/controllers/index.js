var express = require("express");
var router = express.Router();
var verifyToken = require("../utils/verifyToken");

// Import Auth Controller
router.use("/auth", require(__dirname + "/authController"));
router.use("/product", require(__dirname + "/productController"));
router.use("/", require(__dirname + "/homeController"));
// Áp dụng verifyToken cho trang chủ (hoặc các trang cần bảo mật)
router.get("/", verifyToken, function(req, res) {
    // Truyền thông tin user xuống view để hiển thị "Xin chào..."
    res.render("home", { user: req.userData });
});

module.exports = router;