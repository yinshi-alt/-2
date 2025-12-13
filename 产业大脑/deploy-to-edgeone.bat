@echo off
setlocal enabledelayedexpansion

REM ==========================================
REM   EdgeOne Pages 一键部署脚本
REM ==========================================

title 产业大脑平台 - EdgeOne Pages 部署

set "PROJECT_NAME=industry-brain-platform"
set "BUILD_DIR=frontend\dist"
set "API_DIR=api"

echo ==========================================
echo    产业大脑平台 - EdgeOne Pages 部署
echo ==========================================
echo 项目: %PROJECT_NAME%
echo 构建目录: %BUILD_DIR%
echo ==========================================

REM 检查前置条件
echo [步骤 1/6] 检查部署前置条件...

REM 检查 Node.js
node --version >nul 2>&1
if errorlevel 1 (
    echo [错误] Node.js 未安装，请先安装 Node.js
    echo 下载地址: https://nodejs.org/
    pause
    exit /b 1
)

REM 检查项目文件
if not exist "package.json" (
    echo [错误] 未找到 package.json 文件
    pause
    exit /b 1
)

if not exist "frontend\package.json" (
    echo [错误] 未找到 frontend\package.json 文件
    pause
    exit /b 1
)

echo [√] 前置条件检查通过

REM 安装依赖
echo.
echo [步骤 2/6] 安装项目依赖...

if not exist "node_modules" (
    echo 安装根目录依赖...
    call npm install
    if errorlevel 1 (
        echo [错误] 根目录依赖安装失败
        pause
        exit /b 1
    )
)

if not exist "frontend\node_modules" (
    echo 安装前端依赖...
    cd frontend
    call npm install
    if errorlevel 1 (
        echo [错误] 前端依赖安装失败
        pause
        exit /b 1
    )
    cd ..
)

REM 确保terser已安装
if not exist "frontend\node_modules\terser" (
    echo 安装构建工具 terser...
    cd frontend
    call npm install terser --save-dev
    cd ..
)

echo [√] 依赖安装完成

REM 构建前端应用
echo.
echo [步骤 3/6] 构建前端应用...

cd frontend

REM 清理旧的构建文件
if exist "dist" (
    echo 清理旧的构建文件...
    rmdir /s /q dist
)

REM 执行构建
echo 正在构建前端应用...
call npm run build
if errorlevel 1 (
    echo [错误] 前端构建失败
    cd ..
    pause
    exit /b 1
)

REM 检查构建结果
if not exist "dist\index.html" (
    echo [错误] 构建失败，未找到入口文件 index.html
    cd ..
    pause
    exit /b 1
)

cd ..
echo [√] 前端构建完成

REM 创建部署包
echo.
echo [步骤 4/6] 创建部署包...

REM 创建临时部署目录
set "TEMP_DEPLOY_DIR=deploy-temp"
if exist "%TEMP_DEPLOY_DIR%" (
    rmdir /s /q "%TEMP_DEPLOY_DIR%"
)
mkdir "%TEMP_DEPLOY_DIR%"

REM 复制前端构建文件
echo 复制前端文件...
xcopy "frontend\dist" "%TEMP_DEPLOY_DIR%" /E /I /H /Y >nul

REM 创建环境变量文件
echo 创建部署配置...
(
echo {
echo   "name": "%PROJECT_NAME%",
echo   "version": "1.0.0",
echo   "description": "产业大脑平台 - EdgeOne Pages 部署配置",
echo   "build": {
echo     "command": "cd frontend ^&^& npm run build",
echo     "output": "frontend/dist"
echo   },
echo   "routes": [
echo     {
echo       "src": "/api/(.*)",
echo       "dest": "https://your-api-service.tencentcloudapi.com/$1",
echo       "methods": ["GET", "POST", "PUT", "DELETE", "OPTIONS"]
echo     },
echo     {
echo       "src": "/(.*\\.(js^|css^|png^|jpg^|jpeg^|gif^|svg^|ico^|woff^|woff2^|ttf^|eot))$",
echo       "headers": {
echo         "Cache-Control": "public, max-age=31536000"
echo       }
echo     },
echo     {
echo       "src": "/(.*)",
echo       "dest": "/index.html"
echo     }
echo   ],
echo   "env": {
echo     "NODE_ENV": "production",
echo     "PORT": "3001",
echo     "FABRIC_NETWORK_CONFIG": "./src/config/fabric-network.json",
echo     "FABRIC_CHANNEL_NAME": "mychannel",
echo     "FABRIC_CHAINCODE_NAME": "industry-brain",
echo     "FABRIC_ORG_NAME": "org1.example.com",
echo     "FABRIC_USER_NAME": "admin",
echo     "FABRIC_CA_URL": "http://localhost:7054",
echo     "SYNC_INTERVAL": "300",
echo     "JWT_SECRET": "your_jwt_secret_key_here",
echo     "JWT_EXPIRES_IN": "24h",
echo     "REFRESH_TOKEN_SECRET": "your_refresh_token_secret_key_here",
echo     "REFRESH_TOKEN_EXPIRES_IN": "7d",
echo     "PRIVATE_KEY_PATH": "./src/config/private_key.pem",
echo     "PUBLIC_KEY_PATH": "./src/config/public_key.pem",
echo     "UPLOAD_PATH": "./uploads",
echo     "MAX_FILE_SIZE": "10MB"
echo   }
echo }
) > "%TEMP_DEPLOY_DIR%\edgeone-deploy.json"

REM 创建部署说明文件
(
echo # EdgeOne Pages 部署说明
echo.
echo ## 文件结构
echo 本部署包包含以下文件和文件夹：
echo - index.html: 应用入口文件
echo - assets/: 静态资源文件夹
echo - edgeone-deploy.json: EdgeOne Pages 部署配置文件
echo.
echo ## 部署步骤
echo 1. 登录腾讯云控制台
echo 2. 进入 EdgeOne Pages 服务
echo 3. 创建新项目或选择现有项目
echo 4. 上传本部署包中的所有文件（除了 edgeone-deploy.json）
echo 5. 在控制台中配置环境变量（参考 edgeone-deploy.json 中的 env 节）
echo 6. 配置 API 路由（将 /api/* 请求转发到您的云函数服务）
echo.
echo ## 注意事项
echo - 请确保云函数服务已部署并正常运行
echo - 请根据实际情况更新 edgeone-deploy.json 中的 API 地址
echo - 敏感信息请通过环境变量配置，不要硬编码在代码中
echo.
echo ## 技术支持
echo 如有问题，请联系技术支持团队
) > "%TEMP_DEPLOY_DIR%\README-DEPLOY.md"

echo [√] 部署包已创建: %TEMP_DEPLOY_DIR%

REM 打包部署文件
echo.
echo [步骤 5/6] 打包部署文件...

set "ZIP_FILE=%PROJECT_NAME%-deploy-%date:~0,4%%date:~5,2%%date:~8,2%.zip"

REM 创建压缩包
echo 正在创建部署压缩包...
powershell -command "Compress-Archive -Path '%TEMP_DEPLOY_DIR%\*' -DestinationPath '%ZIP_FILE%' -Force"

if errorlevel 1 (
    echo [错误] 创建压缩包失败
    pause
    exit /b 1
)

echo [√] 部署压缩包已创建: %ZIP_FILE%

REM 清理临时文件
echo.
echo [步骤 6/6] 清理临时文件...

if exist "%TEMP_DEPLOY_DIR%" (
    rmdir /s /q "%TEMP_DEPLOY_DIR%"
)

echo [√] 临时文件已清理

REM 显示部署信息
echo.
echo ==========================================
echo           部署准备完成！
echo ==========================================
echo.
echo 部署文件: %ZIP_FILE%
echo 部署目录: %BUILD_DIR%
echo.
echo 后续步骤:
echo 1. 解压 %ZIP_FILE% 文件
echo 2. 登录 EdgeOne Pages 控制台
echo 3. 上传解压后的文件到 EdgeOne Pages
echo 4. 配置环境变量（参考 README-DEPLOY.md）
echo 5. 配置 API 路由
echo 6. 测试部署结果
echo.
echo 注意事项:
echo - 请确保云函数服务已部署
echo - 请根据实际环境更新 API 地址
echo - 敏感信息通过环境变量配置
echo.
echo ==========================================

pause