# EdgeOne Pages 部署步骤

## 1. 快速部署

### 使用部署脚本（推荐）
```cmd
# 在项目根目录执行
deploy-to-edgeone.bat
```

这将自动完成以下步骤：
- 检查环境
- 安装依赖
- 构建前端应用
- 创建部署包
- 生成部署说明

### 手动部署
```cmd
# 1. 构建前端
cd frontend
npm install
npm run build

# 2. 上传 frontend/dist 文件夹中的所有内容
```

## 2. EdgeOne Pages 控制台操作

### 创建项目
1. 登录腾讯云控制台
2. 进入 EdgeOne Pages 服务
3. 点击"创建新项目"
4. 项目名称: `industry-brain-platform`

### 上传文件
1. 进入项目详情
2. 点击"上传文件"
3. 上传 `frontend/dist` 中的所有文件：
   - `index.html`
   - `assets/` 文件夹及其内容

### 配置路由规则
在 EdgeOne Pages 控制台添加以下路由规则：

```
# API 路由
源路径: /api/*
目标: 您的云函数服务地址
方法: GET, POST, PUT, DELETE, OPTIONS

# 静态资源缓存
源路径: /*.{js,css,png,jpg,jpeg,gif,svg,ico,woff,woff2,ttf,eot}
头部: Cache-Control: public, max-age=31536000

# SPA 路由
源路径: /*
目标: /index.html
```

### 配置环境变量
在 EdgeOne Pages 控制台添加以下环境变量：

```
NODE_ENV=production
PORT=3001
FABRIC_NETWORK_CONFIG=./src/config/fabric-network.json
FABRIC_CHANNEL_NAME=mychannel
FABRIC_CHAINCODE_NAME=industry-brain
FABRIC_ORG_NAME=org1.example.com
FABRIC_USER_NAME=admin
FABRIC_CA_URL=http://localhost:7054
SYNC_INTERVAL=300
JWT_SECRET=your_jwt_secret_key_here
JWT_EXPIRES_IN=24h
REFRESH_TOKEN_SECRET=your_refresh_token_secret_key_here
REFRESH_TOKEN_EXPIRES_IN=7d
PRIVATE_KEY_PATH=./src/config/private_key.pem
PUBLIC_KEY_PATH=./src/config/public_key.pem
UPLOAD_PATH=./uploads
MAX_FILE_SIZE=10MB
```

## 3. API 服务部署

由于 EdgeOne Pages 主要用于静态文件托管，您的 API 服务需要单独部署：

### 选项A: EdgeOne 云函数
1. 将 `api` 目录转换为云函数格式
2. 在 EdgeOne 控制台中创建云函数
3. 配置 HTTP 触发器
4. 获取云函数访问地址
5. 在 EdgeOne Pages 中配置 API 路由

### 选项B: CloudBase 云托管
1. 创建 CloudBase 环境
2. 部署 `api` 目录到云托管
3. 获取云托管服务地址
4. 在 EdgeOne Pages 中配置 API 路由

### 选项C: 其他云服务器
1. 部署 API 服务到云服务器
2. 确保 API 服务可公网访问
3. 在 EdgeOne Pages 中配置 API 路由

## 4. 文件存储配置

应用包含文件上传功能，需要配置对象存储：

1. 在 CloudBase 中启用对象存储
2. 创建存储桶
3. 配置访问权限
4. 获取存储桶访问地址
5. 更新前端代码中的上传路径

## 5. 域名配置

### 自定义域名（可选）
1. 在 EdgeOne Pages 控制台绑定自定义域名
2. 配置 DNS 解析
3. 配置 SSL 证书（EdgeOne 自动提供）

## 6. 验证部署

1. 访问部署的域名，检查前端页面
2. 测试各功能模块是否正常
3. 检查 API 接口是否正常工作
4. 测试文件上传功能
5. 检查控制台错误日志

## 7. 常见问题

### 构建失败
```cmd
cd frontend
rmdir /s /q node_modules
rmdir /s /q dist
npm install
npm install terser --save-dev
npm run build
```

### 部署失败
1. 检查文件是否完整上传
2. 确认路由规则配置正确
3. 检查环境变量配置
4. 查看 EdgeOne Pages 日志

### API 错误
1. 检查云函数或云托管服务状态
2. 确认 API 路由配置正确
3. 检查跨域配置
4. 查看云服务日志

## 8. 维护和更新

### 更新前端
```cmd
cd frontend
npm run build
# 重新上传 dist 文件夹内容
```

### 更新 API
重新部署云函数或云托管服务

### 监控
- 使用 EdgeOne Pages 控制台查看访问日志
- 配置监控告警
- 定期检查服务状态

## 9. 安全建议

1. 所有敏感信息通过环境变量配置
2. 定期更新依赖包
3. 配置访问权限和安全规则
4. 启用日志记录和监控
5. 定期备份数据