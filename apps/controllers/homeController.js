const express = require("express");
const router = express.Router();
const ProductService = require("../services/productService");
const productService = new ProductService();
const verifyToken = require("../utils/verifyToken");

router.get("/", verifyToken, async function(req, res) {
    // 1. Lấy cateId từ URL (ví dụ: localhost:3000/?cateId=2)
    const categoryId = req.query.cateId;

    // 2. Lấy danh sách sản phẩm (có lọc hoặc không)
    const products = await productService.getProductList(categoryId);

    // 3. Lấy danh sách danh mục để vẽ Sidebar
    const categories = await productService.getCategories();

    // 4. Render ra View
    res.render("home", { 
        products: products,
        categories: categories, // Truyền thêm biến categories qua View
        user: req.userData,
        activeCate: categoryId // Truyền ID đang chọn để highlight (nếu muốn)
    });
});

module.exports = router;