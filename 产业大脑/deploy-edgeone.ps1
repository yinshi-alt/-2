# EdgeOne Pages 部署脚本 - PowerShell 版本
# 使用方法: .\deploy-edgeone.ps1 [环境]
# 环境参数: dev, prod

param(
    [Parameter(Position=0)]
    [ValidateSet("dev", "prod")]
    [string]$Environment = "dev"
)

$PROJECT_NAME = "industry-brain-platform"

# 颜色输出函数
function Write-ColorOutput {
    param(
        [string]$Message,
        [string]$Color = "White"
    )
    Write-Host $Message -ForegroundColor $Color
}

function Write-Info {
    param([string]$Message)
    Write-ColorOutput "[INFO] $Message" "Cyan"
}

function Write-Success {
    param([string]$Message)
    Write-ColorOutput "[SUCCESS] $Message" "Green"
}

function Write-Warning {
    param([string]$Message)
    Write-ColorOutput "[WARNING] $Message" "Yellow"
}

function Write-Error {
    param([string]$Message)
    Write-ColorOutput "[ERROR] $Message" "Red"
}

# 主函数
function Main {
    Write-ColorOutput "==========================================" "Magenta"
    Write-ColorOutput "   产业大脑平台 - EdgeOne Pages 部署" "Magenta"
    Write-ColorOutput "==========================================" "Magenta"
    Write-Info "环境: $Environment"
    Write-Info "项目: $PROJECT_NAME"
    Write-ColorOutput "==========================================" "Magenta"

    try {
        # 步骤 1: 检查前置条件
        Write-Info "检查前置条件..."

        # 检查 Node.js
        $nodeVersion = node --version 2>$null
        if (-not $?) {
            Write-Error "Node.js 未安装，请先安装 Node.js"
            exit 1
        }
        Write-Info "Node.js 版本: $nodeVersion"

        # 检查项目文件
        if (-not (Test-Path "package.json")) {
            Write-Error "package.json 文件不存在"
            exit 1
        }

        if (-not (Test-Path "frontend")) {
            Write-Error "frontend 目录不存在"
            exit 1
        }

        if (-not (Test-Path "frontend\package.json")) {
            Write-Error "frontend\package.json 文件不存在"
            exit 1
        }

        Write-Success "前置条件检查通过"

        # 步骤 2: 安装依赖
        Write-Info "安装项目依赖..."

        # 安装根目录依赖
        if (-not (Test-Path "node_modules")) {
            Write-Info "安装根目录依赖..."
            npm install
            if ($LASTEXITCODE -ne 0) { throw "根目录依赖安装失败" }
        }

        # 安装前端依赖
        Set-Location frontend
        if (-not (Test-Path "node_modules")) {
            Write-Info "安装前端依赖..."
            npm install
            if ($LASTEXITCODE -ne 0) { throw "前端依赖安装失败" }
        }
        Set-Location ..

        Write-Success "依赖安装完成"

        # 步骤 3: 构建前端应用
        Write-Info "构建前端应用..."

        Set-Location frontend

        # 清理旧的构建文件
        if (Test-Path "dist") {
            Remove-Item -Recurse -Force dist
        }

        # 执行构建
        npm run build
        if ($LASTEXITCODE -ne 0) { throw "前端构建失败" }

        # 检查构建结果
        if (-not (Test-Path "dist\index.html")) {
            Write-Error "前端构建失败，未找到入口文件"
            exit 1
        }

        Set-Location ..

        Write-Success "前端构建完成"

        # 步骤 4: 创建 EdgeOne Pages 配置文件
        Write-Info "创建 EdgeOne Pages 配置..."

        $config = @{
            name = $PROJECT_NAME
            type = "static"
            build = @{
                command = "cd frontend && npm run build"
                output = "frontend/dist"
            }
            routes = @(
                @{
                    src = "/api/(.*)"
                    dest = "/api/`$1"
                },
                @{
                    src = "/(.*)"
                    dest = "/frontend/`$1"
                }
            )
            env = @{
                NODE_ENV = "production"
            }
        }

        $config | ConvertTo-Json -Depth 3 | Out-File -FilePath "edgeone-pages.json" -Encoding UTF8

        Write-Success "EdgeOne Pages 配置文件已创建"

        # 步骤 5: 环境变量配置提醒
        Write-Warning "请确保在 EdgeOne Pages 控制台中配置以下环境变量:"
        Write-ColorOutput "----------------------------------------" "Gray"
        Write-Output "NODE_ENV=production"
        Write-Output "PORT=3001"
        Write-Output "FABRIC_NETWORK_CONFIG=./src/config/fabric-network.json"
        Write-Output "FABRIC_CHANNEL_NAME=mychannel"
        Write-Output "FABRIC_CHAINCODE_NAME=industry-brain"
        Write-Output "FABRIC_ORG_NAME=org1.example.com"
        Write-Output "FABRIC_USER_NAME=admin"
        Write-Output "FABRIC_CA_URL=http://localhost:7054"
        Write-Output "SYNC_INTERVAL=300"
        Write-Output "JWT_SECRET=your_jwt_secret_key_here"
        Write-Output "JWT_EXPIRES_IN=24h"
        Write-Output "REFRESH_TOKEN_SECRET=your_refresh_token_secret_key_here"
        Write-Output "REFRESH_TOKEN_EXPIRES_IN=7d"
        Write-Output "PRIVATE_KEY_PATH=./src/config/private_key.pem"
        Write-Output "PUBLIC_KEY_PATH=./src/config/public_key.pem"
        Write-Output "UPLOAD_PATH=./uploads"
        Write-Output "MAX_FILE_SIZE=10MB"
        Write-ColorOutput "----------------------------------------" "Gray"

        # 步骤 6: 部署说明
        Write-Info "部署准备完成，请按照以下步骤手动部署:"
        Write-Output ""
        Write-Output "1. 登录 EdgeOne Pages 控制台"
        Write-Output "2. 创建新项目或选择现有项目"
        Write-Output "3. 上传 frontend\dist 目录中的文件"
        Write-Output "4. 配置环境变量（见上方列表）"
        Write-Output "5. 配置 API 路由（如果需要）"
        Write-Output "6. 绑定自定义域名（可选）"
        Write-Output ""

        # 如果有 EdgeOne CLI，尝试自动部署
        try {
            $cliVersion = edgeone-pages --version 2>$null
            if ($?) {
                Write-Info "检测到 EdgeOne Pages CLI，尝试自动部署..."
                $useCli = Read-Host "是否使用 CLI 自动部署? (y/n)"
                
                if ($useCli -eq "y") {
                    # 登录（如果需要）
                    try {
                        edgeone-pages whoami >$null 2>&1
                    } catch {
                        Write-Info "需要登录 EdgeOne Pages..."
                        edgeone-pages login
                    }
                    
                    # 部署
                    edgeone-pages deploy frontend/dist --name $PROJECT_NAME --env $Environment
                    
                    if ($LASTEXITCODE -eq 0) {
                        Write-Success "自动部署成功！"
                    } else {
                        Write-Warning "自动部署失败，请手动完成部署步骤"
                    }
                }
            }
        } catch {
            Write-Warning "未检测到 EdgeOne Pages CLI，请手动完成部署步骤"
            Write-Output "安装命令: npm install -g edgeone-pages-cli"
        }
        }

        # 步骤 7: 后续配置说明
        Write-Info "后续配置:"
        Write-Output "1. 部署 API 服务到云函数或云托管"
        Write-Output "2. 配置对象存储用于文件上传"
        Write-Output "3. 设置域名和路由规则"
        Write-Output "4. 配置监控和日志"
        Write-Output ""

        Write-ColorOutput "==========================================" "Green"
        Write-ColorOutput "         部署准备完成，感谢使用！" "Green"
        Write-ColorOutput "==========================================" "Green"

    } catch {
        Write-Error "部署过程中发生错误: $_"
        exit 1
    }
}

# 执行主函数
Main