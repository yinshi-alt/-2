# EdgeOne Pages 快速部署指南

## 当前状态
✅ 前端应用已构建完成，dist文件夹已生成
✅ 构建输出路径: `frontend/dist/`
✅ 包含文件: index.html 和 assets 文件夹

## 快速部署步骤

### 1. 准备部署文件
将以下文件夹和文件准备上传：
```
frontend/
└── dist/
    ├── index.html
    └── assets/
        ├── antd-Cm2HanGZ.js (1.06 MB)
        ├── charts-DGjYJrus.js (1.06 MB)
        ├── index-BApIht3f.js (169.7 KB)
        ├── index-ZFt6o5b9.css (11.72 KB)
        ├── router-C88z7NRy.js (20.36 KB)
        └── vendor-DGvbWsQX.js (137.05 KB)
```

### 2. EdgeOne Pages 控制台操作

#### 2.1 创建项目
1. 登录腾讯云控制台
2. 进入 EdgeOne Pages 服务
3. 点击"创建新项目"
4. 项目名称: `industry-brain-platform`
5. 选择静态网站托管

#### 2.2 上传文件
1. 进入项目详情
2. 点击"上传文件"或"文件管理"
3. 上传整个 `frontend/dist` 文件夹的内容:
   - 上传 `index.html` 到根目录
   - 上传 `assets` 文件夹及其所有内容

#### 2.3 配置环境变量
在 EdgeOne Pages 控制台中添加以下环境变量：

```
NODE_ENV=production
PORT=3001

# 区块链配置
FABRIC_NETWORK_CONFIG=./src/config/fabric-network.json
FABRIC_CHANNEL_NAME=mychannel
FABRIC_CHAINCODE_NAME=industry-brain
FABRIC_ORG_NAME=org1.example.com
FABRIC_USER_NAME=admin
FABRIC_CA_URL=http://localhost:7054

# 数据同步配置
SYNC_INTERVAL=300

# 加密配置
PRIVATE_KEY_PATH=./src/config/private_key.pem
PUBLIC_KEY_PATH=./src/config/public_key.pem

# JWT配置
JWT_SECRET=your_jwt_secret_key_here
JWT_EXPIRES_IN=24h
REFRESH_TOKEN_SECRET=your_refresh_token_secret_key_here
REFRESH_TOKEN_EXPIRES_IN=7d

# 上传配置
UPLOAD_PATH=./uploads
MAX_FILE_SIZE=10MB
```

#### 2.4 配置路由规则（API服务）
由于您的应用包含API服务，需要配置路由将API请求转发到云函数：

```
# API 路由规则
/api/* -> 您的云函数服务地址
```

### 3. API服务部署

#### 选项A: 使用EdgeOne云函数
1. 将 `api` 目录下的文件转换为云函数
2. 在EdgeOne控制台中创建云函数
3. 配置触发器，将API请求转发到云函数

#### 选项B: 使用CloudBase云托管
1. 创建CloudBase环境
2. 将 `api` 目录部署到云托管
3. 获取云托管服务地址
4. 在EdgeOne Pages中配置API路由

### 4. 文件存储配置

由于应用包含文件上传功能，需要配置对象存储：
1. 在CloudBase中启用对象存储
2. 创建存储桶
3. 更新前端代码中的上传路径为云存储地址

### 5. 域名配置
1. 在EdgeOne Pages控制台配置自定义域名（可选）
2. 设置域名解析

### 6. 验证部署
1. 访问部署的域名，检查前端页面
2. 测试API接口是否正常
3. 检查文件上传功能

## 自动化脚本

您可以使用我们提供的 `build-and-deploy.bat` 脚本快速构建前端：
```cmd
# 在项目根目录执行
.\build-and-deploy.bat
```

## 故障排除

### 构建问题
如果需要重新构建：
```cmd
cd frontend
rmdir /s /q dist
npm run build
```

### 部署问题
1. 检查文件上传是否完整
2. 确认环境变量配置正确
3. 检查API路由配置
4. 查看EdgeOne Pages日志

## 注意事项

1. EdgeOne Pages主要用于静态文件托管
2. API服务需要部署到云函数或云托管
3. 文件上传功能需要配置对象存储
4. 确保所有敏感信息通过环境变量配置
5. 定期检查和更新依赖包