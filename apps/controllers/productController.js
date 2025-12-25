var express = require("express");
var router = express.Router();
var multer = require('multer');
var path = require('path');
var ProductService = require("../services/productService");
var Product = require("../models/product");
var verifyToken = require("../utils/verifyToken");

// Cấu hình Multer để upload ảnh (Yêu cầu số 5)
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, 'public/images') // Lưu vào thư mục public/images
    },
    filename: function (req, file, cb) {
        // Đặt tên file = timestamp + tên gốc để tránh trùng
        cb(null, Date.now() + '-' + file.originalname)
    }
});
const upload = multer({ storage: storage });

// Khởi tạo Service
const productService = new ProductService();

// Middleware kiểm tra quyền Admin
function checkAdmin(req, res, next) {
    if (req.userData && req.userData.role === 'admin') {
        next();
    } else {
        res.send("Bạn không có quyền Admin!");
    }
}

/**
 * @swagger
 * /product/admin:
 * get:
 * summary: Lấy danh sách sản phẩm (Chỉ Admin)
 * tags: [Products]
 * security:
 * - bearerAuth: []
 * responses:
 * 200:
 * description: Trả về danh sách sản phẩm
 * 403:
 * description: Không có quyền truy cập
 */
router.get("/admin", verifyToken, checkAdmin, async function(req, res) {
    const products = await productService.getProductList();
    res.render("admin/dashboard", { products: products, user: req.userData });
});

// 2. Thêm sản phẩm (Có upload ảnh) [cite: 450]
router.post("/insert", verifyToken, checkAdmin, upload.single('image'), async function(req, res) {
    var pro = new Product();
    pro.name = req.body.name;
    pro.price = req.body.price;
    // Lưu tên file ảnh vào DB
    pro.image = req.file ? req.file.filename : 'default.jpg';

    await productService.insertProduct(pro);
    res.redirect("/product/admin"); // Load lại trang ngay lập tức
});

// 3. Xóa sản phẩm [cite: 480]
router.get("/delete/:id", verifyToken, checkAdmin, async function(req, res) {
    await productService.deleteProduct(req.params.id);
    res.redirect("/product/admin");
});

// 4. Cập nhật sản phẩm
router.post("/update", verifyToken, checkAdmin, upload.single('image'), async function(req, res) {
    var pro = new Product();
    pro.id = req.body.id;      // Lấy ID từ input hidden
    pro.name = req.body.name;
    pro.price = req.body.price;

    // Kiểm tra nếu có file ảnh mới thì gán, không thì để null (Repo sẽ tự xử lý)
    if (req.file) {
        pro.image = req.file.filename;
    }

    await productService.updateProduct(pro);
    
    // Xong việc thì quay lại dashboard
    res.redirect("/product/admin");
});

module.exports = router;