const DatabaseConnection = require('../database/database');

class UserRepository {
    constructor() {
        this.pool = DatabaseConnection.getPool();
    }

    // Tìm user theo số điện thoại (Dùng cho cả đăng nhập và kiểm tra trùng khi đăng ký)
    async findByPhoneNumber(phoneNumber) {
        const query = 'SELECT * FROM users WHERE phone_number = $1';
        const result = await this.pool.query(query, [phoneNumber]);
        return result.rows[0];
    }

    // Tạo user mới với đầy đủ thông tin: SĐT, Mật khẩu, Họ tên, Vai trò
    async createUser(phoneNumber, password, fullName, role) {
        const query = `
            INSERT INTO users (phone_number, password, full_name, role) 
            VALUES ($1, $2, $3, $4) 
            RETURNING *
        `;
        const values = [phoneNumber, password, fullName, role];
        const result = await this.pool.query(query, values);
        return result.rows[0];
    }
}

module.exports = UserRepository;