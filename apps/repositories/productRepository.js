class ProductRepository {
    context; // Biến này lưu kết nối Database (Client)

    constructor(context) {
        this.context = context;
    }

    async getProductList(categoryId = null) {
        let query;
        let params = [];

        if (categoryId) {
            // Nếu có ID danh mục -> Lọc theo danh mục
            query = `SELECT * FROM products WHERE category_id = $1 ORDER BY id DESC`;
            params = [categoryId];
        } else {
            // Nếu không có -> Lấy tất cả
            query = `SELECT * FROM products ORDER BY id DESC`;
        }

        const result = await this.context.query(query, params);
        return result.rows;
    }

    // Hàm thêm sản phẩm [cite: 364]
    async insertProduct(product) {
        const query = `INSERT INTO products (name, price, image) VALUES ($1, $2, $3) RETURNING id`;
        const values = [product.name, product.price, product.image];
        return await this.context.query(query, values);
    }

    // Hàm xóa sản phẩm [cite: 374]
    async deleteProduct(id) {
        const query = `DELETE FROM products WHERE id = $1`;
        return await this.context.query(query, [id]);
    }

    // Hàm lấy danh sách sản phẩm [cite: 381]
    async getProductList() {
        const query = `SELECT * FROM products ORDER BY id DESC`;
        const result = await this.context.query(query);
        return result.rows;
    }
    
    // Hàm cập nhật sản phẩm [cite: 369]
    async updateProduct(product) {
        // Trường hợp 1: Có upload ảnh mới => Cập nhật cả ảnh
        if (product.image) {
            const query = `
                UPDATE products 
                SET name = $1, price = $2, image = $3 
                WHERE id = $4
            `;
            const values = [product.name, product.price, product.image, product.id];
            return await this.context.query(query, values);
        } 
        // Trường hợp 2: Không up ảnh mới => Chỉ sửa tên và giá, giữ nguyên ảnh cũ
        else {
            const query = `
                UPDATE products 
                SET name = $1, price = $2 
                WHERE id = $3
            `;
            const values = [product.name, product.price, product.id];
            return await this.context.query(query, values);
        }
    }
}

module.exports = ProductRepository;