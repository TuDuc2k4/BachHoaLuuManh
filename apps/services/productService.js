const DatabaseConnection = require('../database/database');
const ProductRepository = require('../repositories/productRepository');
const CategoryRepository = require('../repositories/categoryRepository');

class ProductService {
    pool;

    constructor() {
        this.pool = DatabaseConnection.getPool();
        this.categoryRepo = new CategoryRepository();
    }

    // 1. Hàm lấy danh sách danh mục cho Sidebar
    async getCategories() {
        return await this.categoryRepo.getList();
    }

    // 2. Hàm lấy sản phẩm (có lọc)
    async getProductList(categoryId) {
        const client = await this.pool.connect();
        try {
            const productRepo = new ProductRepository(client);
            // Truyền categoryId vào Repo
            return await productRepo.getProductList(categoryId);
        } finally {
            client.release();
        }
    }

    // [cite: 409] Insert có Transaction
    async insertProduct(product) {
        const client = await this.pool.connect(); // Mượn 1 kết nối
        try {
            await client.query('BEGIN'); // [cite: 403] Bắt đầu Transaction
            
            // Khởi tạo Repo với context là client đang giữ Transaction [cite: 404]
            const productRepo = new ProductRepository(client);
            
            await productRepo.insertProduct(product);

            await client.query('COMMIT'); // [cite: 414] Thành công thì chốt đơn
            return true;
        } catch (error) {
            await client.query('ROLLBACK'); // [cite: 418] Lỗi thì hoàn tác
            console.error(error);
            return false;
        } finally {
            client.release(); // [cite: 415] Trả kết nối về hồ
        }
    }

    async getProductList() {
        const client = await this.pool.connect();
        try {
            const productRepo = new ProductRepository(client);
            return await productRepo.getProductList();
        } finally {
            client.release();
        }
    }

    async deleteProduct(id) {
        const client = await this.pool.connect();
        try {
            await client.query('BEGIN');
            const productRepo = new ProductRepository(client);
            await productRepo.deleteProduct(id);
            await client.query('COMMIT');
            return true;
        } catch (error) {
            await client.query('ROLLBACK');
            return false;
        } finally {
            client.release();
        }
    }
    
    // Logic Update tương tự Insert
    async updateProduct(product) {
        const client = await this.pool.connect(); // Mượn kết nối
        try {
            await client.query('BEGIN'); // 1. Bắt đầu giao dịch
            
            const productRepo = new ProductRepository(client);
            await productRepo.updateProduct(product); // 2. Thực hiện Update

            await client.query('COMMIT'); // 3. Thành công -> Lưu
            return true;
        } catch (error) {
            await client.query('ROLLBACK'); // 4. Lỗi -> Hoàn tác
            console.error("Lỗi Update:", error);
            return false;
        } finally {
            client.release(); // 5. Trả kết nối
        }
    }
}

module.exports = ProductService;