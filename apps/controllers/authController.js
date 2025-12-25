const express = require("express");
const router = express.Router();
const AuthService = require("../services/authService");
const authService = new AuthService();

// GET: Hiển thị trang đăng nhập
router.get("/login", function(req, res) {
    res.render("login", { message: null });
});

// GET: Hiển thị trang đăng ký
router.get("/register", function(req, res) {
    res.render("register", { message: null });
});

/**
 * @swagger
 * tags:
 * name: Auth
 * description: Quản lý xác thực người dùng
 */

/**
 * @swagger
 * /auth/register:
 * post:
 * summary: Đăng ký tài khoản mới
 * tags: [Auth]
 * requestBody:
 * required: true
 * content:
 * application/json:
 * schema:
 * type: object
 * required:
 * - hoTen
 * - soDienThoai
 * - matKhau
 * - role
 * properties:
 * hoTen:
 * type: string
 * soDienThoai:
 * type: string
 * matKhau:
 * type: string
 * role:
 * type: string
 * enum: [user, admin]
 * responses:
 * 200:
 * description: Đăng ký thành công
 * 400:
 * description: Lỗi đăng ký (trùng SĐT...)
 */
router.post("/register", async function(req, res) {
    // Hứng thêm biến 'role' từ body
    const { hoTen, soDienThoai, matKhau, role } = req.body; 
    
    // Truyền role vào hàm register
    const result = await authService.register(soDienThoai, matKhau, hoTen, role);
    
    if (result) {
        return res.redirect("/auth/login");
    } else {
        return res.render("register", { message: "Số điện thoại đã tồn tại!" });
    }
});

/**
 * @swagger
 * /auth/login:
 * post:
 * summary: Đăng nhập hệ thống
 * tags: [Auth]
 * requestBody:
 * required: true
 * content:
 * application/json:
 * schema:
 * type: object
 * required:
 * - soDienThoai
 * - matKhau
 * properties:
 * soDienThoai:
 * type: string
 * example: "0909123456"
 * matKhau:
 * type: string
 * example: "123456"
 * responses:
 * 200:
 * description: Đăng nhập thành công
 * 401:
 * description: Sai tài khoản hoặc mật khẩu
 */
router.post("/login", async function(req, res) {
    const { soDienThoai, matKhau } = req.body;
    const token = await authService.login(soDienThoai, matKhau);

    if (token) {
        // LƯU TOKEN VÀO COOKIE (Đây là cách áp token cho toàn web)
        res.cookie("token", token, { httpOnly: true, maxAge: 3600000 }); // Token sống 1 giờ
        return res.redirect("/"); // Về trang chủ
    } else {
        return res.render("login", { message: "Sai số điện thoại hoặc mật khẩu!" });
    }
});

// GET: Đăng xuất
router.get("/logout", function(req, res) {
    res.clearCookie("token");
    res.redirect("/auth/login");
});

module.exports = router;