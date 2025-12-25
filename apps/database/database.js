// Sử dụng thư viện pg (node-postgres)
const { Pool } = require('pg');
// Load cấu hình từ file json
const config = require('../../apps/config/setting.json');

class DatabaseConnection {
    static pool;

    // Hàm lấy kết nối (Singleton Pattern - chỉ tạo 1 pool duy nhất)
    static getPool() {
        if (!this.pool) {
            this.pool = new Pool({
                user: config.postgres.user,
                host: config.postgres.host,
                database: config.postgres.database,
                password: config.postgres.password,
                port: config.postgres.port,
            });

            // Lắng nghe sự kiện lỗi nếu kết nối bị đứt
            this.pool.on('error', (err, client) => {
                console.error('Lỗi không mong muốn từ các client đang rảnh', err);
                process.exit(-1);
            });
        }
        return this.pool;
    }

    // Hàm test kết nối (để chạy thử xem được chưa)
    static async testConnection() {
        const pool = this.getPool();
        try {
            const client = await pool.connect();
            console.log("✅ KẾT NỐI POSTGRESQL THÀNH CÔNG!");
            const res = await client.query('SELECT NOW()');
            console.log("🕒 Thời gian từ DB: ", res.rows[0].now);
            client.release(); // Trả lại kết nối cho pool
        } catch (err) {
            console.error("❌ KẾT NỐI THẤT BẠI:", err.message);
        }
    }
}

module.exports = DatabaseConnection;