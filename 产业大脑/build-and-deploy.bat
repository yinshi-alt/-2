@echo off
echo ==========================================
echo    产业大脑平台 - 构建和部署脚本
echo ==========================================

REM 检查 Node.js
node --version >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Node.js 未安装，请先安装 Node.js
    pause
    exit /b 1
)

REM 步骤1: 安装前端依赖
echo [INFO] 安装前端依赖...
cd frontend
if not exist "node_modules" (
    npm install
    if errorlevel 1 (
        echo [ERROR] 前端依赖安装失败
        pause
        exit /b 1
    )
) else (
    echo [INFO] 前端依赖已存在
)

REM 步骤2: 构建前端应用
echo [INFO] 构建前端应用...
if exist "dist" (
    rmdir /s /q dist
)

npm run build
if errorlevel 1 (
    echo [ERROR] 前端构建失败
    pause
    exit /b 1
)

REM 步骤3: 检查构建结果
if exist "dist\index.html" (
    echo [SUCCESS] 前端构建完成，dist文件夹已生成
    echo [INFO] 构建输出目录: frontend\dist
    echo.
    echo [INFO] dist文件夹内容:
    dir dist /b
    echo.
    echo [INFO] 您现在可以：
    echo 1. 将 frontend\dist 文件夹中的内容上传到 EdgeOne Pages
    echo 2. 配置环境变量
    echo 3. 设置 API 路由
    echo.
) else (
    echo [ERROR] 构建失败，未找到 dist\index.html
    pause
    exit /b 1
)

cd ..
echo [SUCCESS] 构建完成！
pause