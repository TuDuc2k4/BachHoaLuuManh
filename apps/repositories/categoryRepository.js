const DatabaseConnection = require('../database/database');

class CategoryRepository {
    constructor() {
        this.pool = DatabaseConnection.getPool();
    }

    async getList() {
        const query = "SELECT * FROM categories ORDER BY id ASC";
        const result = await this.pool.query(query);
        return result.rows;
    }
}

module.exports = CategoryRepository;