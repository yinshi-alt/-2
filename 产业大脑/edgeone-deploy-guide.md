# EdgeOne Pages 手动部署指南

## 部署前准备

### 1. 安装必要工具
```bash
# 安装 Node.js (如果尚未安装)
# 下载地址: https://nodejs.org/

# 安装 EdgeOne Pages CLI 工具
npm install -g edgeone-pages-cli
```

### 2. 项目构建
```bash
# 进入项目根目录
cd c:/Users/31869/Documents/GitHub/-2/产业大脑

# 安装前端依赖
cd frontend
npm install

# 构建前端应用
npm run build

# 验证构建结果
ls dist  # 应该看到 index.html 和其他静态资源文件
```

## 手动部署步骤

### 步骤 1: 登录 EdgeOne Pages
```bash
# 登录 EdgeOne Pages
edgeone-pages login

# 按照提示输入您的腾讯云账号信息
```

### 步骤 2: 初始化项目
```bash
# 在项目根目录创建 EdgeOne Pages 配置文件
cd ..
echo '{
  "name": "industry-brain-platform",
  "type": "static",
  "build": {
    "command": "cd frontend && npm run build",
    "output": "frontend/dist"
  },
  "routes": [
    {
      "src": "/api/(.*)",
      "dest": "/api/$1"
    },
    {
      "src": "/(.*)",
      "dest": "/frontend/$1"
    }
  ],
  "env": {
    "NODE_ENV": "production"
  }
}' > edgeone-pages.json
```

### 步骤 3: 配置环境变量
在 EdgeOne Pages 控制台中配置以下环境变量：

#### 基础配置
```
NODE_ENV=production
PORT=3001
```

#### 区块链配置
```
FABRIC_NETWORK_CONFIG=./src/config/fabric-network.json
FABRIC_CHANNEL_NAME=mychannel
FABRIC_CHAINCODE_NAME=industry-brain
FABRIC_ORG_NAME=org1.example.com
FABRIC_USER_NAME=admin
FABRIC_CA_URL=http://localhost:7054
```

#### 安全配置
```
SYNC_INTERVAL=300
JWT_SECRET=your_jwt_secret_key_here
JWT_EXPIRES_IN=24h
REFRESH_TOKEN_SECRET=your_refresh_token_secret_key_here
REFRESH_TOKEN_EXPIRES_IN=7d
PRIVATE_KEY_PATH=./src/config/private_key.pem
PUBLIC_KEY_PATH=./src/config/public_key.pem
```

#### 文件上传配置
```
UPLOAD_PATH=./uploads
MAX_FILE_SIZE=10MB
```

### 步骤 4: 部署静态文件
```bash
# 使用 EdgeOne Pages 部署工具
edgeone-pages deploy frontend/dist --name industry-brain-platform

# 或者使用 MCP 工具（如果在支持的IDE中）
# 调用 deploy_folder 工具
```

### 步骤 5: 配置 API 服务

#### 选项 A: 使用 EdgeOne 云函数
1. 将 `api` 目录下的文件转换为 EdgeOne 云函数格式
2. 在 EdgeOne 控制台中创建云函数
3. 配置函数路由和触发器

#### 选项 B: 使用 CloudBase 云托管
1. 创建 CloudBase 环境
2. 部署 API 服务到云托管
3. 配置自定义域名和路由

### 步骤 6: 配置文件存储

#### 使用 CloudBase 对象存储
1. 在 CloudBase 控制台中启用对象存储
2. 创建存储桶用于文件上传
3. 更新代码中的文件上传路径为云存储地址

### 步骤 7: 配置域名和路由
1. 在 EdgeOne Pages 控制台中配置自定义域名（如果需要）
2. 设置 API 路由规则，将 `/api/*` 请求转发到您的云函数或云托管服务

## 验证部署

### 检查静态资源
```bash
# 使用 curl 测试前端页面
curl https://your-domain.com/index.html
```

### 检查 API 服务
```bash
# 测试 API 接口
curl https://your-domain.com/api/health
```

### 浏览器测试
1. 访问部署的域名
2. 测试各个功能模块
3. 检查控制台错误日志

## 故障排除

### 常见问题

#### 1. 构建失败
```bash
# 清理缓存重新构建
cd frontend
rm -rf node_modules package-lock.json
npm install
npm run build
```

#### 2. API 路由不工作
- 检查云函数部署状态
- 确认路由配置正确
- 查看云函数日志

#### 3. 静态资源 404
- 检查构建输出目录
- 确认部署配置中的路径正确
- 验证文件权限设置

#### 4. 环境变量问题
- 确认在 EdgeOne 控制台中正确配置
- 检查变量名称和值
- 重新部署服务以应用新配置

## 维护和更新

### 更新前端应用
```bash
# 修改代码后
cd frontend
npm run build
edgeone-pages deploy frontend/dist --name industry-brain-platform
```

### 更新 API 服务
1. 更新云函数代码
2. 重新部署云函数
3. 测试 API 接口

### 监控和日志
- 使用 EdgeOne 控制台查看访问日志
- 配置监控告警
- 定期检查服务状态

## 自动化部署脚本

创建 `deploy-edgeone.sh` 脚本：
```bash
#!/bin/bash
echo "开始部署到 EdgeOne Pages..."

# 构建前端
cd frontend
npm install
npm run build

# 部署静态文件
cd ..
edgeone-pages deploy frontend/dist --name industry-brain-platform

# 更新云函数（如果需要）
# edgeone-functions deploy api/

echo "部署完成！"
```

使用方法：
```bash
chmod +x deploy-edgeone.sh
./deploy-edgeone.sh
```

## 联系和支持

- EdgeOne Pages 文档: https://cloud.tencent.com/document/product/1552
- CloudBase 文档: https://cloud.tencent.com/document/product/876
- 技术支持: 提交工单或联系技术支持团队