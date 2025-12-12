const pool = require('../config/database');
const fs = require('fs');
const path = require('path');

/**
 * 数据库索引优化服务
 * 提供索引创建、分析和优化功能
 */
class IndexOptimizationService {
  constructor() {
    // 索引配置
    this.indexConfigurations = {
      // 用户表索引
      users: [
        { name: 'idx_users_email', columns: ['email'], unique: true },
        { name: 'idx_users_status', columns: ['status'] },
        { name: 'idx_users_created', columns: ['created_at'] },
        { name: 'idx_users_status_created', columns: ['status', 'created_at'] }
      ],
      
      // 融资申请表索引
      financing_applications: [
        { name: 'idx_fa_enterprise', columns: ['enterprise_id'] },
        { name: 'idx_fa_status', columns: ['status'] },
        { name: 'idx_fa_amount', columns: ['amount'] },
        { name: 'idx_fa_created', columns: ['created_at'] },
        { name: 'idx_fa_status_enterprise', columns: ['status', 'enterprise_id'] },
        { name: 'idx_fa_created_amount', columns: ['created_at', 'amount'] }
      ],
      
      // 交易记录表索引
      transactions: [
        { name: 'idx_tx_from_enterprise', columns: ['from_enterprise_id'] },
        { name: 'idx_tx_to_enterprise', columns: ['to_enterprise_id'] },
        { name: 'idx_tx_contract', columns: ['contract_id'] },
        { name: 'idx_tx_amount', columns: ['amount'] },
        { name: 'idx_tx_status', columns: ['status'] },
        { name: 'idx_tx_created', columns: ['created_at'] },
        { name: 'idx_tx_from_to', columns: ['from_enterprise_id', 'to_enterprise_id'] },
        { name: 'idx_tx_contract_status', columns: ['contract_id', 'status'] }
      ],
      
      // 合约表索引
      contracts: [
        { name: 'idx_contract_enterprise', columns: ['enterprise_id'] },
        { name: 'idx_contract_type', columns: ['contract_type'] },
        { name: 'idx_contract_status', columns: ['status'] },
        { name: 'idx_contract_created', columns: ['created_at'] },
        { name: 'idx_contract_enterprise_status', columns: ['enterprise_id', 'status'] },
        { name: 'idx_contract_type_status', columns: ['contract_type', 'status'] }
      ],
      
      // 风险评估表索引
      risk_assessments: [
        { name: 'idx_ra_enterprise', columns: ['enterprise_id'] },
        { name: 'idx_ra_score', columns: ['risk_score'] },
        { name: 'idx_ra_level', columns: ['risk_level'] },
        { name: 'idx_ra_created', columns: ['created_at'] },
        { name: 'idx_ra_enterprise_score', columns: ['enterprise_id', 'risk_score'] },
        { name: 'idx_ra_level_created', columns: ['risk_level', 'created_at'] }
      ],
      
      // 数据授权表索引
      data_authorizations: [
        { name: 'idx_da_requester', columns: ['requester_id'] },
        { name: 'idx_da_data_type', columns: ['data_type'] },
        { name: 'idx_da_status', columns: ['status'] },
        { name: 'idx_da_created', columns: ['created_at'] },
        { name: 'idx_da_requester_status', columns: ['requester_id', 'status'] },
        { name: 'idx_da_data_status', columns: ['data_type', 'status'] }
      ],
      
      // 操作日志表索引
      operation_logs: [
        { name: 'idx_ol_user', columns: ['user_id'] },
        { name: 'idx_ol_operation', columns: ['operation_type'] },
        { name: 'idx_ol_module', columns: ['module'] },
        { name: 'idx_ol_created', columns: ['created_at'] },
        { name: 'idx_ol_user_operation', columns: ['user_id', 'operation_type'] },
        { name: 'idx_ol_module_created', columns: ['module', 'created_at'] }
      ],
      
      // 异常数据表索引
      exception_data: [
        { name: 'idx_ed_type', columns: ['exception_type'] },
        { name: 'idx_ed_severity', columns: ['severity_level'] },
        { name: 'idx_ed_status', columns: ['status'] },
        { name: 'idx_ed_detected', columns: ['detected_at'] },
        { name: 'idx_ed_type_status', columns: ['exception_type', 'status'] },
        { name: 'idx_ed_severity_detected', columns: ['severity_level', 'detected_at'] }
      ],
      
      // 第三方数据源表索引
      third_party_data_sources: [
        { name: 'idx_tpds_type', columns: ['data_source_type'] },
        { name: 'idx_tpds_status', columns: ['status'] },
        { name: 'idx_tpds_last_sync', columns: ['last_sync_time'] },
        { name: 'idx_tpds_type_status', columns: ['data_source_type', 'status'] },
        { name: 'idx_tpds_sync_status', columns: ['last_sync_time', 'status'] }
      ]
    };
    
    // 索引分析结果
    this.analysisResults = {};
  }

  /**
   * 创建所有优化索引
   * @returns {Promise<object>} 创建结果
   */
  async createAllIndexes() {
    const results = {
      success: true,
      created: [],
      failed: [],
      skipped: []
    };
    
    try {
      // 获取所有表名
      const tables = await this.getAllTables();
      
      // 为每个表创建索引
      for (const table of tables) {
        const indexes = this.indexConfigurations[table];
        
        if (!indexes) {
          results.skipped.push({ table, reason: '无索引配置' });
          continue;
        }
        
        // 检查表是否存在
        const tableExists = await this.checkTableExists(table);
        if (!tableExists) {
          results.skipped.push({ table, reason: '表不存在' });
          continue;
        }
        
        // 为表创建所有配置的索引
        for (const indexConfig of indexes) {
          try {
            const indexExists = await this.checkIndexExists(indexConfig.name);
            
            if (indexExists) {
              results.skipped.push({ 
                table, 
                index: indexConfig.name, 
                reason: '索引已存在' 
              });
              continue;
            }
            
            await this.createIndex(table, indexConfig);
            results.created.push({ table, index: indexConfig.name });
          } catch (error) {
            results.failed.push({ 
              table, 
              index: indexConfig.name, 
              error: error.message 
            });
          }
        }
      }
      
      if (results.failed.length > 0) {
        results.success = false;
      }
      
      return results;
    } catch (error) {
      console.error('创建索引失败:', error);
      results.success = false;
      results.error = error.message;
      return results;
    }
  }

  /**
   * 创建单个索引
   * @param {string} table - 表名
   * @param {object} indexConfig - 索引配置
   * @returns {Promise<void>}
   */
  async createIndex(table, indexConfig) {
    const { name, columns, unique = false } = indexConfig;
    
    let sql = `CREATE ${unique ? 'UNIQUE ' : ''}INDEX ${name} ON ${table} (`;
    sql += columns.join(', ');
    sql += ')';
    
    console.log(`创建索引: ${sql}`);
    
    const connection = await pool.getConnection();
    try {
      await connection.execute(sql);
      console.log(`索引 ${name} 创建成功`);
    } finally {
      connection.release();
    }
  }

  /**
   * 检查索引是否存在
   * @param {string} indexName - 索引名
   * @returns {Promise<boolean>} 是否存在
   */
  async checkIndexExists(indexName) {
    const sql = `
      SELECT COUNT(*) as count 
      FROM INFORMATION_SCHEMA.STATISTICS 
      WHERE INDEX_SCHEMA = DATABASE() AND INDEX_NAME = ?
    `;
    
    const connection = await pool.getConnection();
    try {
      const [rows] = await connection.execute(sql, [indexName]);
      return rows[0].count > 0;
    } finally {
      connection.release();
    }
  }

  /**
   * 检查表是否存在
   * @param {string} tableName - 表名
   * @returns {Promise<boolean>} 是否存在
   */
  async checkTableExists(tableName) {
    const sql = `
      SELECT COUNT(*) as count 
      FROM INFORMATION_SCHEMA.TABLES 
      WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ?
    `;
    
    const connection = await pool.getConnection();
    try {
      const [rows] = await connection.execute(sql, [tableName]);
      return rows[0].count > 0;
    } finally {
      connection.release();
    }
  }

  /**
   * 获取所有表名
   * @returns {Promise<string[]>} 表名数组
   */
  async getAllTables() {
    const sql = `
      SELECT TABLE_NAME 
      FROM INFORMATION_SCHEMA.TABLES 
      WHERE TABLE_SCHEMA = DATABASE() AND TABLE_TYPE = 'BASE TABLE'
    `;
    
    const connection = await pool.getConnection();
    try {
      const [rows] = await connection.execute(sql);
      return rows.map(row => row.TABLE_NAME);
    } finally {
      connection.release();
    }
  }

  /**
   * 分析表索引使用情况
   * @param {string} tableName - 表名
   * @returns {Promise<object>} 分析结果
   */
  async analyzeTableIndexes(tableName) {
    // 检查表是否存在
    const tableExists = await this.checkTableExists(tableName);
    if (!tableExists) {
      throw new Error(`表 ${tableName} 不存在`);
    }
    
    const sql = `
      SELECT 
        INDEX_NAME,
        COLUMN_NAME,
        SEQ_IN_INDEX,
        CARDINALITY,
        NULLABLE,
        INDEX_TYPE
      FROM INFORMATION_SCHEMA.STATISTICS 
      WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ?
      ORDER BY INDEX_NAME, SEQ_IN_INDEX
    `;
    
    const connection = await pool.getConnection();
    try {
      const [rows] = await connection.execute(sql, [tableName]);
      
      // 处理结果，按索引名分组
      const indexes = {};
      rows.forEach(row => {
        if (!indexes[row.INDEX_NAME]) {
          indexes[row.INDEX_NAME] = {
            name: row.INDEX_NAME,
            columns: [],
            cardinality: row.CARDINALITY,
            type: row.INDEX_TYPE,
            nullable: row.NULLABLE === 'YES'
          };
        }
        
        indexes[row.INDEX_NAME].columns.push({
          name: row.COLUMN_NAME,
          position: row.SEQ_IN_INDEX
        });
      });
      
      return {
        table: tableName,
        indexes: Object.values(indexes),
        totalIndexes: Object.keys(indexes).length
      };
    } finally {
      connection.release();
    }
  }

  /**
   * 获取慢查询日志中的索引使用情况
   * @param {number} limit - 返回记录数限制
   * @returns {Promise<object[]>} 慢查询分析
   */
  async getSlowQueryAnalysis(limit = 20) {
    // 注意：需要确保MySQL服务器启用了慢查询日志
    const sql = `
      SELECT 
        start_time,
        query_time,
        lock_time,
        rows_sent,
        rows_examined,
        db,
        sql_text
      FROM mysql.slow_log 
      WHERE start_time > DATE_SUB(NOW(), INTERVAL 7 DAY)
      ORDER BY query_time DESC
      LIMIT ?
    `;
    
    try {
      const connection = await pool.getConnection();
      try {
        const [rows] = await connection.execute(sql, [limit]);
        return rows.map(row => ({
          timestamp: row.start_time,
          queryTime: row.query_time,
          lockTime: row.lock_time,
          rowsSent: row.rows_sent,
          rowsExamined: row.rows_examined,
          database: row.db,
          query: row.sql_text,
          possibleIndexIssues: this.analyzeQueryForIndexIssues(row.sql_text)
        }));
      } finally {
        connection.release();
      }
    } catch (error) {
      console.error('获取慢查询分析失败:', error);
      // 如果慢查询表不存在或不可访问，返回空数组
      return [];
    }
  }

  /**
   * 分析查询中的潜在索引问题
   * @param {string} query - SQL查询
   * @returns {string[]} 建议列表
   */
  analyzeQueryForIndexIssues(query) {
    const suggestions = [];
    
    // 检查全表扫描
    if (query.toLowerCase().includes('select') && 
        !query.toLowerCase().includes('where') && 
        !query.toLowerCase().includes('join')) {
      suggestions.push('查询缺少WHERE条件，可能导致全表扫描');
    }
    
    // 检查LIKE操作
    if (query.toLowerCase().includes('like')) {
      suggestions.push('LIKE操作可能无法有效使用索引，考虑使用全文索引');
    }
    
    // 检查函数操作
    if (/\b(LEFT|RIGHT|SUBSTRING|DATE|YEAR|MONTH)\(/i.test(query)) {
      suggestions.push('对列使用函数可能导致索引失效');
    }
    
    // 检查OR条件
    const orMatches = query.match(/\bOR\b/gi);
    if (orMatches && orMatches.length > 0) {
      suggestions.push('OR条件可能影响索引使用，考虑使用UNION ALL重写');
    }
    
    // 检查排序
    if (query.toLowerCase().includes('order by')) {
      suggestions.push('确保排序列有适当的索引');
    }
    
    return suggestions;
  }

  /**
   * 生成索引优化建议报告
   * @returns {Promise<object>} 优化报告
   */
  async generateOptimizationReport() {
    const report = {
      generatedAt: new Date().toISOString(),
      summary: {
        totalTables: 0,
        totalIndexes: 0,
        recommendedIndexes: 0,
        slowQueries: 0
      },
      tableAnalysis: {},
      slowQueries: [],
      recommendations: []
    };
    
    try {
      // 获取所有表
      const tables = await this.getAllTables();
      report.summary.totalTables = tables.length;
      
      // 分析每个表的索引
      for (const table of tables) {
        try {
          const analysis = await this.analyzeTableIndexes(table);
          report.tableAnalysis[table] = analysis;
          report.summary.totalIndexes += analysis.totalIndexes;
          
          // 检查是否有推荐的索引但未创建
          const configuredIndexes = this.indexConfigurations[table];
          if (configuredIndexes) {
            const existingIndexNames = analysis.indexes.map(idx => idx.name);
            const missingIndexes = configuredIndexes.filter(
              config => !existingIndexNames.includes(config.name)
            );
            
            if (missingIndexes.length > 0) {
              report.summary.recommendedIndexes += missingIndexes.length;
              report.recommendations.push({
                table,
                type: 'missing_indexes',
                description: `建议添加 ${missingIndexes.length} 个索引`,
                indexes: missingIndexes
              });
            }
          }
        } catch (error) {
          console.error(`分析表 ${table} 索引失败:`, error);
        }
      }
      
      // 获取慢查询分析
      const slowQueries = await this.getSlowQueryAnalysis();
      report.slowQueries = slowQueries;
      report.summary.slowQueries = slowQueries.length;
      
      // 生成慢查询优化建议
      if (slowQueries.length > 0) {
        report.recommendations.push({
          type: 'slow_queries',
          description: `发现 ${slowQueries.length} 个慢查询，需要优化`,
          queries: slowQueries
        });
      }
      
      return report;
    } catch (error) {
      console.error('生成优化报告失败:', error);
      throw error;
    }
  }

  /**
   * 保存优化报告到文件
   * @param {string} filePath - 文件路径
   * @returns {Promise<string>} 文件路径
   */
  async saveOptimizationReport(filePath = null) {
    const report = await this.generateOptimizationReport();
    
    // 如果没有指定路径，使用默认路径
    if (!filePath) {
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-').substring(0, 19);
      const reportsDir = path.join(__dirname, '../../reports');
      
      // 确保目录存在
      if (!fs.existsSync(reportsDir)) {
        fs.mkdirSync(reportsDir, { recursive: true });
      }
      
      filePath = path.join(reportsDir, `index_optimization_${timestamp}.json`);
    }
    
    fs.writeFileSync(filePath, JSON.stringify(report, null, 2));
    console.log(`优化报告已保存到: ${filePath}`);
    
    return filePath;
  }
}

module.exports = IndexOptimizationService;