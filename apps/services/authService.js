const jwt = require('jsonwebtoken');
const config = require('../config/setting.json');
const UserRepository = require('../repositories/userRepository');

class AuthService {
    constructor() {
        this.userRepository = new UserRepository();
    }

    // Hàm Đăng ký: Nhận thêm tham số 'role' từ Controller truyền xuống
    async register(phoneNumber, password, fullName, role) {
        // 1. Kiểm tra SĐT đã tồn tại chưa
        const existingUser = await this.userRepository.findByPhoneNumber(phoneNumber);
        if (existingUser) {
            return false; // Báo lỗi nếu trùng SĐT
        }

        // 2. Nếu chưa trùng thì tạo mới
        // Lưu ý: role mặc định là 'user' nếu không truyền vào, nhưng logic Controller của bạn sẽ truyền
        const userRole = role || 'user'; 
        
        return await this.userRepository.createUser(phoneNumber, password, fullName, userRole);
    }

    // Hàm Đăng nhập
    async login(phoneNumber, password) {
        // 1. Tìm user trong DB
        const user = await this.userRepository.findByPhoneNumber(phoneNumber);
        if (!user) return null; // Không tìm thấy user

        // 2. So sánh mật khẩu (Đang so sánh chuỗi thô theo Lab, thực tế nên dùng bcrypt)
        if (user.password !== password) {
            return null; // Sai mật khẩu
        }

        // 3. Tạo Token chứa thông tin quan trọng (id, role, fullName)
        // Token này sẽ được dùng để check quyền Admin ở các bước sau
        const token = jwt.sign(
            { 
                id: user.id, 
                role: user.role, 
                fullName: user.full_name 
            },
            config.jwt.secret,
            { expiresIn: config.jwt.expire }
        );

        return token;
    }
}

module.exports = AuthService;