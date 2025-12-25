var express = require("express");
var bodyParser = require("body-parser");
var cookieParser = require('cookie-parser');
var path = require("path");
var DatabaseConnection = require("./apps/database/database");
var app = express();
const swaggerUI = require('swagger-ui-express');
const swaggerJsDoc = require('swagger-jsdoc');
// 1. Cấu hình biến toàn cục cho đường dẫn (theo phong cách Lab)
global._basedir = __dirname;

// 2. Cấu hình View Engine (EJS)
app.set("views", path.join(__dirname, "apps/views"));
app.set("view engine", "ejs");

// 3. Cấu hình Static Files (CSS, JS, Images)
// Quan trọng: Để load ảnh upload từ folder public/images
app.use("/static", express.static(path.join(__dirname, "public")));

// 4. Cấu hình Body Parser để đọc dữ liệu form
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(cookieParser());

// 5. Kết nối Controller (Router)
// Tất cả request sẽ đi vào file apps/controllers/index.js
var controllers = require(__dirname + "/apps/controllers");
app.use(controllers);
DatabaseConnection.testConnection();
// 6. Khởi động Server
var port = 3000;

const options = {
    definition: {
        openapi: '3.0.0',
        info: {
            title: 'API Bách Hóa XANH',
            version: '1.0.0',
            description: 'Tài liệu API cho dự án Node.js Bách Hóa XANH',
        },
        servers: [
            {
                url: 'http://localhost:3000',
            },
        ],
        // Cấu hình xác thực bằng Token (Bearer Auth)
        components: {
            securitySchemes: {
                bearerAuth: {
                    type: 'http',
                    scheme: 'bearer',
                    bearerFormat: 'JWT',
                },
            },
        },
    },
    // Quan trọng: Chỉ định nơi chứa code API để Swagger quét comment
    apis: ['./apps/controllers/*.js'], 
};

const specs = swaggerJsDoc(options);

// Tạo đường dẫn xem tài liệu (ví dụ: localhost:3000/api-docs)
app.use('/api-docs', swaggerUI.serve, swaggerUI.setup(specs));
app.listen(port, function() {
    console.log(`Server is running on http://localhost:${port}`);
});