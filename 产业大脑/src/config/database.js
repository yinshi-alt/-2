const mysql = require('mysql2/promise');
const dotenv = require('dotenv');
const cron = require('node-cron');
const fs = require('fs');
const path = require('path');

dotenv.config();

// 创建数据库连接池
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'industry_brain',
  port: process.env.DB_PORT || 3306,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  ssl: process.env.DB_SSL === 'true' ? {
    rejectUnauthorized: false
  } : false
});

// 测试数据库连接
async function testConnection() {
  try {
    const connection = await pool.getConnection();
    console.log('数据库连接成功');
    connection.release();
  } catch (error) {
    console.error('数据库连接失败:', error);
    process.exit(1);
  }
}

// 数据备份功能
function setupBackup() {
  // 每天凌晨2点执行备份
  cron.schedule('0 2 * * *', async () => {
    try {
      console.log('开始执行数据库备份...');
      
      const backupPath = path.join(__dirname, '../../backups');
      // 确保备份目录存在
      if (!fs.existsSync(backupPath)) {
        fs.mkdirSync(backupPath, { recursive: true });
      }
      
      const timestamp = new Date().toISOString().replace(/:/g, '-').substring(0, 19);
      const backupFile = path.join(backupPath, `${process.env.DB_NAME || 'industry_brain'}_${timestamp}.sql`);
      
      // 使用mysqldump命令备份数据库
      const { exec } = require('child_process');
      const command = `mysqldump -h ${process.env.DB_HOST || 'localhost'} -u ${process.env.DB_USER || 'root'} -p${process.env.DB_PASSWORD || ''} ${process.env.DB_NAME || 'industry_brain'} > ${backupFile}`;
      
      exec(command, (error, stdout, stderr) => {
        if (error) {
          console.error('备份失败:', error);
          return;
        }
        console.log(`数据库备份成功: ${backupFile}`);
        
        // 保留最近30天的备份文件
        cleanupOldBackups(backupPath, 30);
      });
    } catch (error) {
      console.error('备份任务执行失败:', error);
    }
  });
}

// 清理旧备份文件
function cleanupOldBackups(backupPath, daysToKeep) {
  try {
    const files = fs.readdirSync(backupPath);
    const now = new Date();
    const cutoff = now.setDate(now.getDate() - daysToKeep);
    
    files.forEach(file => {
      const filePath = path.join(backupPath, file);
      const stats = fs.statSync(filePath);
      
      if (stats.isFile() && stats.mtime.getTime() < cutoff) {
        fs.unlinkSync(filePath);
        console.log(`已删除旧备份文件: ${file}`);
      }
    });
  } catch (error) {
    console.error('清理旧备份失败:', error);
  }
}

// 初始化数据库表 - 仅在需要时调用
async function initDatabase() {
  try {
    const connection = await pool.getConnection();
    
    // 用户表
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        username VARCHAR(50) UNIQUE NOT NULL,
        password VARCHAR(100) NOT NULL,
        email VARCHAR(100) UNIQUE NOT NULL,
        phone VARCHAR(20),
        company_name VARCHAR(200) NOT NULL,
        company_type ENUM('中小企业', '银行', '核心企业', '物流/税务机构') NOT NULL,
        company_reg_no VARCHAR(50) UNIQUE NOT NULL,
        status ENUM('待核验', '已通过', '已拒绝') DEFAULT '待核验',
        role_id INT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_company_type (company_type),
        INDEX idx_status (status),
        INDEX idx_role_id (role_id)
      )
    `);
    
    // 角色权限表
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS roles (
        id INT AUTO_INCREMENT PRIMARY KEY,
        role_name VARCHAR(50) NOT NULL,
        permissions JSON NOT NULL,
        level INT NOT NULL COMMENT '1-中小企业, 2-银行, 3-核心企业, 4-物流/税务机构',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE KEY idx_role_name (role_name)
      )
    `);
    
    // 融资申请表
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS financing_applications (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL,
        company_id VARCHAR(100),
        amount DECIMAL(15,2) NOT NULL,
        purpose VARCHAR(500) NOT NULL,
        term INT NOT NULL COMMENT '融资期限(天)',
        status ENUM('待提交', '待核验', '待风控', '待审批', '已审批', '已放款', '已拒绝') DEFAULT '待提交',
        blockchain_tx_id VARCHAR(200),
        risk_score INT,
        bank_approval_notes TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_user_id (user_id),
        INDEX idx_status (status),
        INDEX idx_created_at (created_at),
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      )
    `);
    
    // 链上数据映射表
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS blockchain_data_mapping (
        id INT AUTO_INCREMENT PRIMARY KEY,
        application_id INT NOT NULL,
        blockchain_address VARCHAR(200) NOT NULL,
        data_hash VARCHAR(256) NOT NULL,
        data_type VARCHAR(50) NOT NULL,
        recorded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_application_id (application_id),
        INDEX idx_data_hash (data_hash),
        FOREIGN KEY (application_id) REFERENCES financing_applications(id) ON DELETE CASCADE
      )
    `);
    
    // 系统日志表
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS system_logs (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT,
        action VARCHAR(100) NOT NULL,
        module VARCHAR(50) NOT NULL,
        details TEXT,
        ip_address VARCHAR(50),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_user_id (user_id),
        INDEX idx_action (action),
        INDEX idx_module (module),
        INDEX idx_created_at (created_at),
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
      )
    `);
    
    // 初始化角色数据
    const roles = [
      { role_name: '中小企业', permissions: JSON.stringify(['融资申请', '查看进度', '上传资料']), level: 1 },
      { role_name: '银行', permissions: JSON.stringify(['查看申请', '审批申请', '风控评估', '放款操作']), level: 2 },
      { role_name: '核心企业', permissions: JSON.stringify(['数据核验', '信用证明', '供应链信息']), level: 3 },
      { role_name: '物流/税务机构', permissions: JSON.stringify(['数据核验', '信息查询', '证明开具']), level: 4 }
    ];
    
    for (const role of roles) {
      await connection.execute(
        'INSERT IGNORE INTO roles (role_name, permissions, level) VALUES (?, ?, ?)',
        [role.role_name, role.permissions, role.level]
      );
    }
    
    connection.release();
    console.log('数据库表初始化成功');
  } catch (error) {
    console.error('数据库表初始化失败:', error);
    process.exit(1);
  }
}

module.exports = {
  pool,
  testConnection,
  initDatabase,
  setupBackup
};