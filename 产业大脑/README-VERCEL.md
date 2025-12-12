# 产业大脑平台 - Vercel部署指南

本项目已配置为可以在Vercel平台上部署的前端应用，配合Serverless Functions提供API服务。

## 项目结构

```
产业大脑/
├── api/                    # Vercel Serverless Functions
│   └── index.js            # API主入口
├── frontend/               # React前端应用
│   ├── src/                # 源代码
│   ├── public/             # 静态资源
│   └── package.json        # 前端依赖
├── docs/                   # 项目文档
├── src/                    # 原始后端代码（参考）
├── vercel.json             # Vercel配置文件
├── package.json            # 根目录依赖
└── README-VERCEL.md        # 本文件
```

## 部署步骤

### 1. 准备工作

确保您已安装以下工具：
- Node.js (版本18或以上)
- Git
- Vercel CLI (可选)

### 2. 克隆项目

```bash
git clone <您的仓库地址>
cd 产业大脑
```

### 3. 安装依赖

```bash
# 安装根目录依赖
npm install

# 安装前端依赖
cd frontend
npm install
cd ..
```

### 4. 本地测试

```bash
# 在一个终端中启动API服务
cd frontend
npm run dev

# 在另一个终端中启动前端（可选，开发时使用）
# 前端和API会在开发模式下自动代理
```

### 5. 部署到Vercel

#### 方法一：使用Vercel CLI

```bash
# 安装Vercel CLI
npm i -g vercel

# 登录Vercel
vercel login

# 部署项目
vercel

# 按提示选择项目设置，推荐使用：
# Project Name: industry-brain-platform
# Framework: Other (默认)
# Build Command: npm run build
# Output Directory: frontend/dist
# Install Command: npm install && cd frontend && npm install
```

#### 方法二：使用Vercel Web界面

1. 访问 [Vercel官网](https://vercel.com) 并登录
2. 点击"New Project"
3. 导入您的GitHub仓库（或上传ZIP文件）
4. 配置项目设置：
   - **Framework Preset**: Other
   - **Build Command**: `npm run build`
   - **Output Directory**: `frontend/dist`
   - **Install Command**: `npm install && cd frontend && npm install`
5. 点击"Deploy"

### 6. 配置环境变量（可选）

在Vercel项目设置中添加环境变量：

```
NODE_ENV=production
API_URL=https://your-project.vercel.app
```

## 技术说明

### API服务

Vercel是一个静态部署平台，不提供传统的Node.js服务器。因此，我们将后端API转换为Serverless Functions：

- 所有API请求被重写到`/api`路径
- `api/index.js`文件处理所有API请求
- 使用Express框架简化路由处理
- 目前使用模拟数据，可以根据需要连接真实数据库

### 前端应用

- 使用Vite构建工具
- React 18 + Ant Design UI组件库
- 路由使用React Router
- 根据环境自动切换API基础URL

### 部署配置

`vercel.json`文件包含Vercel部署配置：
- 构建设置
- 路由规则
- Serverless Functions配置

## 功能模块

### 已实现的功能

1. **用户界面**
   - 企业端工作台
   - 银行端工作台
   - 核心企业端工作台
   - 管理员工作台
   - 数据可视化看板
   - 移动端适配

2. **后端API（模拟）**
   - 用户认证
   - 数据查询
   - 反馈系统
   - 看板数据

3. **系统功能**
   - 数据上传
   - 融资申请
   - 数据核验
   - 合约管理
   - 用户反馈

### 待完善的功能

1. **真实数据接入**
   - 替换模拟数据为真实数据源
   - 实现数据缓存和优化
   - 添加数据脱敏功能

2. **高级功能**
   - 区块链集成
   - 高级数据分析
   - 智能推荐系统

## 自定义配置

### 修改API端点

如果您有自己的后端服务，可以修改`frontend/src/api/config.js`文件中的API端点配置：

```javascript
// 生产环境使用自定义API
if (window.location.hostname !== 'localhost') {
  return 'https://your-api-server.com';
}
```

### 添加新的API功能

1. 在`api/index.js`中添加新的路由处理
2. 在`frontend/src/api/config.js`中添加端点定义
3. 在前端组件中调用新的API

### 自定义域名

在Vercel项目设置中可以配置自定义域名，支持：
- 根域名（example.com）
- 子域名（app.example.com）
- 自定义路径

## 故障排除

### 常见问题

1. **部署失败**
   - 检查`package.json`中的脚本是否正确
   - 确保所有依赖都在`package.json`中声明
   - 查看Vercel构建日志获取详细错误信息

2. **API调用失败**
   - 检查`api/index.js`中的路由配置
   - 确认Vercel的路由重写规则
   - 查看浏览器控制台和网络面板

3. **页面空白**
   - 检查控制台是否有JavaScript错误
   - 确认路由配置是否正确
   - 验证构建输出是否正确生成

### 调试技巧

1. **查看构建日志**
   - 在Vercel仪表板中点击项目
   - 选择"Logs"标签
   - 查看最新部署的构建日志

2. **本地测试**
   - 使用Vercel CLI在本地模拟部署环境：
   ```bash
   vercel dev
   ```

3. **前端调试**
   - 在浏览器中使用开发者工具
   - 查看网络请求和响应
   - 检查控制台错误信息

## 资源链接

- [Vercel官方文档](https://vercel.com/docs)
- [React官方文档](https://react.dev/)
- [Ant Design文档](https://ant.design/)
- [Vite构建工具文档](https://vitejs.dev/)

## 技术支持

如果您在部署过程中遇到问题，可以：

1. 查看本文档的故障排除部分
2. 搜索[Vercel文档](https://vercel.com/docs)
3. 提交Issue到项目仓库
4. 联系项目维护团队

## 版本历史

- v1.0.0 - 初始Vercel部署版本
- 包含基本的前端和模拟API功能
- 支持企业、银行、核心企业和管理员四种角色
- 实现基本的数据管理和可视化功能