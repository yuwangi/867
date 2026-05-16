# 科技主题邀请函应用 - 全栈单容器方案
# 基于 Ubuntu 22.04 构建，整合 MySQL + PHP-FPM + Nginx + Node.js

FROM ubuntu:22.04

ENV DEBIAN_FRONTEND=noninteractive
ENV TZ=Asia/Shanghai

# 安装基础依赖
RUN apt-get update && apt-get install -y \
    curl \
    wget \
    gnupg2 \
    ca-certificates \
    lsb-release \
    software-properties-common \
    apt-transport-https \
    && rm -rf /var/lib/apt/lists/*

# 安装 MySQL 8.0
RUN apt-get update && apt-get install -y \
    mysql-server-8.0 \
    mysql-client-8.0 \
    && rm -rf /var/lib/apt/lists/*

# 配置 MySQL - 允许 TCP 连接
RUN mkdir -p /var/run/mysqld /var/lib/mysql /var/log/mysql && \
    chown -R mysql:mysql /var/run/mysqld /var/lib/mysql /var/log/mysql && \
    chmod 777 /var/run/mysqld

# 创建 MySQL 配置文件
RUN cat > /etc/mysql/my.cnf << 'EOFCNF'
[mysqld]
bind-address = 127.0.0.1
port = 3306
max_connections = 100
innodb_buffer_pool_size = 128M
datadir = /var/lib/mysql
socket = /var/run/mysqld/mysqld.sock
symbolic-links = 0

[mysql]
default-character-set = utf8mb4

[client]
port = 3306
socket = /var/run/mysqld/mysqld.sock
default-character-set = utf8mb4
EOFCNF

# 初始化 MySQL 数据目录
RUN mysqld --initialize-insecure --user=mysql --datadir=/var/lib/mysql 2>/dev/null || true

# 安装 PHP 8.2 及扩展
RUN add-apt-repository ppa:ondrej/php -y && \
    apt-get update && \
    apt-get install -y \
    php8.2-fpm \
    php8.2-mysql \
    php8.2-zip \
    php8.2-curl \
    php8.2-mbstring \
    php8.2-xml \
    && rm -rf /var/lib/apt/lists/*

# 安装 Composer
COPY --from=composer:latest /usr/bin/composer /usr/bin/composer

# 安装 Node.js 18.x
RUN curl -fsSL https://deb.nodesource.com/setup_18.x | bash - && \
    apt-get install -y nodejs && \
    rm -rf /var/lib/apt/lists/*

# 安装 Nginx
RUN apt-get update && apt-get install -y nginx && rm -rf /var/lib/apt/lists/*

# 创建工作目录
WORKDIR /app

# 复制项目文件
COPY repo/ .

# ==================== 构建后端 ====================
WORKDIR /app/backend

# 安装 PHP 依赖
RUN composer install --no-dev --optimize-autoloader --no-interaction

# 修复后端权限
RUN chown -R www-data:www-data /app/backend && \
    chmod -R 755 /app/backend

# ==================== 构建前端 ====================
WORKDIR /app/frontend

# 安装前端依赖并构建
RUN npm install && npm run build

# ==================== 配置 Nginx ====================
# 创建 Nginx 配置文件
RUN mkdir -p /etc/nginx/sites-available /etc/nginx/sites-enabled

RUN cat > /etc/nginx/sites-available/default << 'EOF'
server {
    listen 30867;
    server_name localhost;
    root /app/frontend/dist;
    index index.html;

    # 前端路由支持
    location / {
        try_files $uri $uri/ /index.html;
    }

    # API 代理到 PHP-FPM
    location /api/ {
        try_files $uri /index.php$is_args$args;
    }

    location ~ ^/index\.php(/|$) {
        fastcgi_pass unix:/var/run/php/php8.2-fpm.sock;
        fastcgi_split_path_info ^(.+\.php)(/.*)$;
        include fastcgi_params;
        fastcgi_param SCRIPT_FILENAME /app/backend/public/index.php;
        fastcgi_param DOCUMENT_ROOT /app/backend/public;
        internal;
    }

    # 静态文件缓存
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
}
EOF

RUN ln -sf /etc/nginx/sites-available/default /etc/nginx/sites-enabled/default

# ==================== 配置 PHP-FPM ====================
RUN mkdir -p /run/php && \
    chown www-data:www-data /run/php

# 修改 PHP-FPM 配置以使用 unix socket
RUN sed -i 's/listen = .*/listen = \/var\/run\/php\/php8.2-fpm.sock/' /etc/php/8.2/fpm/pool.d/www.conf && \
    sed -i 's/;listen.owner = www-data/listen.owner = www-data/' /etc/php/8.2/fpm/pool.d/www.conf && \
    sed -i 's/;listen.group = www-data/listen.group = www-data/' /etc/php/8.2/fpm/pool.d/www.conf && \
    sed -i 's/;listen.mode = 0660/listen.mode = 0660/' /etc/php/8.2/fpm/pool.d/www.conf

# ==================== 最终配置 ====================
# 修改后端数据库配置为本地连接 - 直接修改 index.php 使用 127.0.0.1
RUN sed -i "s/getenv('DB_HOST') ?: 'db'/getenv('DB_HOST') ?: '127.0.0.1'/g" /app/backend/public/index.php && \
    sed -i "s/getenv('DB_USERNAME') ?: 'app_user'/getenv('DB_USERNAME') ?: 'app_user'/g" /app/backend/public/index.php && \
    sed -i "s/getenv('DB_PASSWORD') ?: 'app_password'/getenv('DB_PASSWORD') ?: 'app_password'/g" /app/backend/public/index.php

# 设置工作目录
WORKDIR /app

# 暴露端口（使用非标准端口 8080）
EXPOSE 30867

# 创建启动脚本
RUN cat > /app/entrypoint.sh << 'EOF'
#!/bin/bash
set -e

# 启动 MySQL
echo "[1/5] 启动 MySQL 服务..."
mkdir -p /var/run/mysqld
chown -R mysql:mysql /var/run/mysqld
chmod 777 /var/run/mysqld

# 确保数据目录权限正确
chown -R mysql:mysql /var/lib/mysql

# 启动 MySQL
mysqld_safe --skip-syslog &

# 等待 MySQL 就绪
for i in {1..60}; do
    if mysqladmin ping -h127.0.0.1 --silent 2>/dev/null; then
        echo "MySQL 已就绪"
        break
    fi
    echo "等待 MySQL 启动... ($i/60)"
    sleep 1
done

# 检查 MySQL 是否真的启动
if ! mysqladmin ping -h127.0.0.1 --silent 2>/dev/null; then
    echo "MySQL 启动失败，查看错误日志:"
    cat /var/log/mysql/error.log 2>/dev/null || echo "无错误日志"
    exit 1
fi

# 初始化数据库
echo "[2/5] 初始化数据库..."
# 使用 socket 连接设置 root 密码（首次启动时使用 socket 认证）
mysql -u root -e "ALTER USER 'root'@'localhost' IDENTIFIED WITH mysql_native_password BY 'root';" 2>/dev/null || true
# 之后使用密码连接
mysql -h127.0.0.1 -u root -proot -e "CREATE DATABASE IF NOT EXISTS invite_app CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;" 2>/dev/null || true
mysql -h127.0.0.1 -u root -proot -e "CREATE USER IF NOT EXISTS 'app_user'@'127.0.0.1' IDENTIFIED WITH mysql_native_password BY 'app_password';" 2>/dev/null || true
mysql -h127.0.0.1 -u root -proot -e "CREATE USER IF NOT EXISTS 'app_user'@'localhost' IDENTIFIED WITH mysql_native_password BY 'app_password';" 2>/dev/null || true
mysql -h127.0.0.1 -u root -proot -e "GRANT ALL PRIVILEGES ON invite_app.* TO 'app_user'@'127.0.0.1';" 2>/dev/null || true
mysql -h127.0.0.1 -u root -proot -e "GRANT ALL PRIVILEGES ON invite_app.* TO 'app_user'@'localhost';" 2>/dev/null || true
mysql -h127.0.0.1 -u root -proot -e "FLUSH PRIVILEGES;" 2>/dev/null || true

# 启动 PHP-FPM
echo "[3/5] 启动 PHP-FPM..."
mkdir -p /run/php
chown www-data:www-data /run/php
service php8.2-fpm start

# 修复权限
echo "[4/5] 修复文件权限..."
chown -R www-data:www-data /app/backend
chmod -R 755 /app/backend
chown -R www-data:www-data /var/run/php
chmod 770 /var/run/php/php8.2-fpm.sock 2>/dev/null || true

# 启动 Nginx
echo "[5/5] 启动 Nginx..."
service nginx start

echo "========================================"
echo "服务启动完成！"
echo "访问地址: http://localhost:30867"
echo "========================================"

# 保持容器运行
tail -f /var/log/nginx/access.log /var/log/nginx/error.log 2>/dev/null || sleep infinity
EOF

RUN chmod +x /app/entrypoint.sh

# 健康检查
HEALTHCHECK --interval=30s --timeout=3s --start-period=60s --retries=3 \
    CMD curl -f http://localhost:30867/ || exit 1

# 启动命令
ENTRYPOINT ["/app/entrypoint.sh"]
