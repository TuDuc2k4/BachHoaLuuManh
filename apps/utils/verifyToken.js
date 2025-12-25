const jwt = require('jsonwebtoken');
const config = require('../config/setting.json');

function verifyToken(req, res, next) {
    // Lấy token từ Cookie (ưu tiên) hoặc Header
    const token = req.cookies.token || req.headers['authorization'];

    if (!token) {
        return res.redirect('/auth/login'); // Chưa đăng nhập thì đuổi về login
    }

    try {
        const decoded = jwt.verify(token, config.jwt.secret);
        req.userData = decoded; // Lưu thông tin user để dùng ở các controller khác
        next(); // Token ngon -> Cho phép đi tiếp
    } catch (err) {
        return res.redirect('/auth/login'); // Token đểu/hết hạn
    }
}

module.exports = verifyToken;