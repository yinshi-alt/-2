#!/bin/bash

# EdgeOne Pages 部署脚本
# 使用方法: bash deploy-edgeone.sh [环境]
# 环境参数: dev, prod

set -e  # 遇到错误时退出

# 颜色输出
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# 日志函数
log_info() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

log_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

log_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# 检查参数
ENV=${1:-dev}
PROJECT_NAME="industry-brain-platform"

if [[ "$ENV" != "dev" && "$ENV" != "prod" ]]; then
    log_error "无效的环境参数，请使用: dev 或 prod"
    exit 1
fi

echo "=========================================="
echo "   产业大脑平台 - EdgeOne Pages 部署"
echo "=========================================="
echo "环境: $ENV"
echo "项目: $PROJECT_NAME"
echo "=========================================="

# 步骤 1: 检查前置条件
log_info "检查前置条件..."

# 检查 Node.js
if ! command -v node &> /dev/null; then
    log_error "Node.js 未安装，请先安装 Node.js"
    exit 1
fi

NODE_VERSION=$(node --version)
log_info "Node.js 版本: $NODE_VERSION"

# 检查项目文件
if [[ ! -f "package.json" ]]; then
    log_error "package.json 文件不存在"
    exit 1
fi

if [[ ! -d "frontend" ]]; then
    log_error "frontend 目录不存在"
    exit 1
fi

if [[ ! -f "frontend/package.json" ]]; then
    log_error "frontend/package.json 文件不存在"
    exit 1
fi

log_success "前置条件检查通过"

# 步骤 2: 安装依赖
log_info "安装项目依赖..."

# 安装根目录依赖
if [[ ! -d "node_modules" ]]; then
    npm install
fi

# 安装前端依赖
cd frontend
if [[ ! -d "node_modules" ]]; then
    npm install
fi
cd ..

log_success "依赖安装完成"

# 步骤 3: 构建前端应用
log_info "构建前端应用..."

cd frontend

# 清理旧的构建文件
if [[ -d "dist" ]]; then
    rm -rf dist
fi

# 执行构建
npm run build

# 检查构建结果
if [[ ! -f "dist/index.html" ]]; then
    log_error "前端构建失败，未找到入口文件"
    exit 1
fi

cd ..

log_success "前端构建完成"

# 步骤 4: 创建 EdgeOne Pages 配置文件
log_info "创建 EdgeOne Pages 配置..."

cat > edgeone-pages.json << EOF
{
  "name": "$PROJECT_NAME",
  "type": "static",
  "build": {
    "command": "cd frontend && npm run build",
    "output": "frontend/dist"
  },
  "routes": [
    {
      "src": "/api/(.*)",
      "dest": "/api/\$1"
    },
    {
      "src": "/(.*)",
      "dest": "/frontend/\$1"
    }
  ],
  "env": {
    "NODE_ENV": "production"
  }
}
EOF

log_success "EdgeOne Pages 配置文件已创建"

# 步骤 5: 环境变量配置提醒
log_warning "请确保在 EdgeOne Pages 控制台中配置以下环境变量:"
echo "----------------------------------------"
echo "NODE_ENV=production"
echo "PORT=3001"
echo "FABRIC_NETWORK_CONFIG=./src/config/fabric-network.json"
echo "FABRIC_CHANNEL_NAME=mychannel"
echo "FABRIC_CHAINCODE_NAME=industry-brain"
echo "FABRIC_ORG_NAME=org1.example.com"
echo "FABRIC_USER_NAME=admin"
echo "FABRIC_CA_URL=http://localhost:7054"
echo "SYNC_INTERVAL=300"
echo "JWT_SECRET=your_jwt_secret_key_here"
echo "JWT_EXPIRES_IN=24h"
echo "REFRESH_TOKEN_SECRET=your_refresh_token_secret_key_here"
echo "REFRESH_TOKEN_EXPIRES_IN=7d"
echo "PRIVATE_KEY_PATH=./src/config/private_key.pem"
echo "PUBLIC_KEY_PATH=./src/config/public_key.pem"
echo "UPLOAD_PATH=./uploads"
echo "MAX_FILE_SIZE=10MB"
echo "----------------------------------------"

# 步骤 6: 部署说明
log_info "部署准备完成，请按照以下步骤手动部署:"
echo ""
echo "1. 登录 EdgeOne Pages 控制台"
echo "2. 创建新项目或选择现有项目"
echo "3. 上传 frontend/dist 目录中的文件"
echo "4. 配置环境变量（见上方列表）"
echo "5. 配置 API 路由（如果需要）"
echo "6. 绑定自定义域名（可选）"
echo ""

# 如果有 EdgeOne CLI，尝试自动部署
if command -v edgeone-pages &> /dev/null; then
    log_info "检测到 EdgeOne Pages CLI，尝试自动部署..."
    read -p "是否使用 CLI 自动部署? (y/n): " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        # 登录（如果需要）
        edgeone-pages whoami || edgeone-pages login
        
        # 部署
        edgeone-pages deploy frontend/dist --name $PROJECT_NAME --env $ENV
        
        if [[ $? -eq 0 ]]; then
            log_success "自动部署成功！"
        else
            log_warning "自动部署失败，请手动完成部署步骤"
        fi
    fi
else
    log_warning "未检测到 EdgeOne Pages CLI，请手动完成部署步骤"
    echo "安装命令: npm install -g edgeone-pages-cli"
fi

# 步骤 7: 后续配置说明
log_info "后续配置:"
echo "1. 部署 API 服务到云函数或云托管"
echo "2. 配置对象存储用于文件上传"
echo "3. 设置域名和路由规则"
echo "4. 配置监控和日志"
echo ""

echo "=========================================="
echo "         部署准备完成，感谢使用！"
echo "=========================================="