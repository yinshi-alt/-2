@echo off
setlocal enabledelayedexpansion

REM EdgeOne Pages 部署脚本 - Windows 版本
REM 使用方法: deploy-edgeone.bat [环境]
REM 环境参数: dev, prod

set "ENV=%1"
if "%ENV%"=="" set "ENV=dev"

set "PROJECT_NAME=industry-brain-platform"

if not "%ENV%"=="dev" if not "%ENV%"=="prod" (
    echo [ERROR] 无效的环境参数，请使用: dev 或 prod
    exit /b 1
)

echo ==========================================
echo    产业大脑平台 - EdgeOne Pages 部署
echo ==========================================
echo 环境: %ENV%
echo 项目: %PROJECT_NAME%
echo ==========================================

REM 步骤 1: 检查前置条件
echo [INFO] 检查前置条件...

REM 检查 Node.js
node --version >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Node.js 未安装，请先安装 Node.js
    exit /b 1
)

for /f "tokens=*" %%i in ('node --version') do set "NODE_VERSION=%%i"
echo [INFO] Node.js 版本: %NODE_VERSION%

REM 检查项目文件
if not exist "package.json" (
    echo [ERROR] package.json 文件不存在
    exit /b 1
)

if not exist "frontend" (
    echo [ERROR] frontend 目录不存在
    exit /b 1
)

if not exist "frontend\package.json" (
    echo [ERROR] frontend\package.json 文件不存在
    exit /b 1
)

echo [SUCCESS] 前置条件检查通过

REM 步骤 2: 安装依赖
echo [INFO] 安装项目依赖...

REM 安装根目录依赖
if not exist "node_modules" (
    echo [INFO] 安装根目录依赖...
    npm install
)

REM 安装前端依赖
cd frontend
if not exist "node_modules" (
    echo [INFO] 安装前端依赖...
    npm install
)
cd ..

echo [SUCCESS] 依赖安装完成

REM 步骤 3: 构建前端应用
echo [INFO] 构建前端应用...

cd frontend

REM 清理旧的构建文件
if exist "dist" (
    rmdir /s /q dist
)

REM 执行构建
npm run build

REM 检查构建结果
if not exist "dist\index.html" (
    echo [ERROR] 前端构建失败，未找到入口文件
    exit /b 1
)

cd ..

echo [SUCCESS] 前端构建完成

REM 步骤 4: 创建 EdgeOne Pages 配置文件
echo [INFO] 创建 EdgeOne Pages 配置...

(
echo {
echo   "name": "%PROJECT_NAME%",
echo   "type": "static",
echo   "build": {
echo     "command": "cd frontend ^&^& npm run build",
echo     "output": "frontend/dist"
echo   },
echo   "routes": [
echo     {
echo       "src": "/api/(.*)",
echo       "dest": "/api/$1"
echo     },
echo     {
echo       "src": "/(.*)",
echo       "dest": "/frontend/$1"
echo     }
echo   ],
echo   "env": {
echo     "NODE_ENV": "production"
echo   }
echo }
) > edgeone-pages.json

echo [SUCCESS] EdgeOne Pages 配置文件已创建

REM 步骤 5: 环境变量配置提醒
echo [WARNING] 请确保在 EdgeOne Pages 控制台中配置以下环境变量:
echo ----------------------------------------
echo NODE_ENV=production
echo PORT=3001
echo FABRIC_NETWORK_CONFIG=./src/config/fabric-network.json
echo FABRIC_CHANNEL_NAME=mychannel
echo FABRIC_CHAINCODE_NAME=industry-brain
echo FABRIC_ORG_NAME=org1.example.com
echo FABRIC_USER_NAME=admin
echo FABRIC_CA_URL=http://localhost:7054
echo SYNC_INTERVAL=300
echo JWT_SECRET=your_jwt_secret_key_here
echo JWT_EXPIRES_IN=24h
echo REFRESH_TOKEN_SECRET=your_refresh_token_secret_key_here
echo REFRESH_TOKEN_EXPIRES_IN=7d
echo PRIVATE_KEY_PATH=./src/config/private_key.pem
echo PUBLIC_KEY_PATH=./src/config/public_key.pem
echo UPLOAD_PATH=./uploads
echo MAX_FILE_SIZE=10MB
echo ----------------------------------------

REM 步骤 6: 部署说明
echo [INFO] 部署准备完成，请按照以下步骤手动部署:
echo.
echo 1. 登录 EdgeOne Pages 控制台
echo 2. 创建新项目或选择现有项目
echo 3. 上传 frontend\dist 目录中的文件
echo 4. 配置环境变量（见上方列表）
echo 5. 配置 API 路由（如果需要）
echo 6. 绑定自定义域名（可选）
echo.

REM 如果有 EdgeOne CLI，尝试自动部署
edgeone-pages --version >nul 2>&1
if not errorlevel 1 (
    echo [INFO] 检测到 EdgeOne Pages CLI，尝试自动部署...
    set /p "USE_CLI=是否使用 CLI 自动部署? (y/n): "
    if /i "!USE_CLI!"=="y" (
        REM 登录（如果需要）
        edgeone-pages whoami >nul 2>&1 || edgeone-pages login
        
        REM 部署
        edgeone-pages deploy frontend/dist --name %PROJECT_NAME% --env %ENV%
        
        if not errorlevel 1 (
            echo [SUCCESS] 自动部署成功！
        ) else (
            echo [WARNING] 自动部署失败，请手动完成部署步骤
        )
    )
) else (
    echo [WARNING] 未检测到 EdgeOne Pages CLI，请手动完成部署步骤
    echo 安装命令: npm install -g edgeone-pages-cli
)

REM 步骤 7: 后续配置说明
echo [INFO] 后续配置:
echo 1. 部署 API 服务到云函数或云托管
echo 2. 配置对象存储用于文件上传
echo 3. 设置域名和路由规则
echo 4. 配置监控和日志
echo.

echo ==========================================
echo          部署准备完成，感谢使用！
echo ==========================================

pause