# Tech-Themed Invitation Website

## 🛠 技术栈
- **Frontend**: React 18, Vite, WindiCSS (Tailwind-compatible)
- **Backend**: PHP 8.2, Slim Framework 4, Eloquent ORM
- **Database**: MySQL 8.0
- **Infrastructure**: Docker Compose, Nginx

## 🚀 启动指南 (How to Run)
1. 确保 Docker Desktop 已启动。
2. 在项目根目录执行：
   ```bash
   docker compose up --build
   ```
3. 等待容器启动完成（首次启动 Backend 需要安装 Composer 依赖，可能需要几分钟）。
4. 访问前端页面：`http://localhost:3000`

## 🔗 服务地址 (Services)
- **Frontend**: http://localhost:3000 (用户界面)
- **Backend API**: http://localhost:3000/api (通过 Nginx 代理)
- **Internal Database**: `db:3306` (Internal), user: `app_user`, pass: `app_password`

## 🧪 测试流程
1. 打开首页，填写表单（姓名、留言）。
2. 点击 "EXECUTE SEQUENCE" 提交。
3. 系统将自动跳转至邀请函展示页 `/invite/{id}`。
4. 验证展示页内容与填写内容一致。

## ⚠️ 注意事项
- 首次启动时，后端容器会自动尝试连接数据库。如果数据库初始化慢，后端可能会重试几次（Configured `restart: always`）。
- 数据库表结构会在首次请求 API 或访问 `/api/init-db` 时自动检查/创建。