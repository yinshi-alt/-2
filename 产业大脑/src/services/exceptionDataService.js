const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');

// 加载环境变量
dotenv.config();

/**
 * 异常数据处理服务类
 * 负责处理异常数据的报告、复核、纠错申请和审批等功能
 */
class ExceptionDataService {
  constructor() {
    // 模拟数据存储路径
    this.exceptionDataPath = path.join(__dirname, '../data/exceptionData.json');
    this.correctionDataPath = path.join(__dirname, '../data/correctionData.json');
    
    // 确保数据文件存在
    this.ensureDataFilesExist();
  }
  
  /**
   * 确保数据文件存在
   */
  ensureDataFilesExist() {
    // 确保data目录存在
    const dataDir = path.dirname(this.exceptionDataPath);
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
    
    // 确保异常数据文件存在
    if (!fs.existsSync(this.exceptionDataPath)) {
      fs.writeFileSync(this.exceptionDataPath, JSON.stringify([], null, 2));
    }
    
    // 确保纠错数据文件存在
    if (!fs.existsSync(this.correctionDataPath)) {
      fs.writeFileSync(this.correctionDataPath, JSON.stringify([], null, 2));
    }
  }
  
  /**
   * 读取异常数据
   * @returns {Array} 异常数据列表
   */
  readExceptionData() {
    const data = fs.readFileSync(this.exceptionDataPath, 'utf8');
    return JSON.parse(data);
  }
  
  /**
   * 保存异常数据
   * @param {Array} data - 异常数据列表
   */
  saveExceptionData(data) {
    fs.writeFileSync(this.exceptionDataPath, JSON.stringify(data, null, 2));
  }
  
  /**
   * 读取纠错申请数据
   * @returns {Array} 纠错申请列表
   */
  readCorrectionData() {
    const data = fs.readFileSync(this.correctionDataPath, 'utf8');
    return JSON.parse(data);
  }
  
  /**
   * 保存纠错申请数据
   * @param {Array} data - 纠错申请列表
   */
  saveCorrectionData(data) {
    fs.writeFileSync(this.correctionDataPath, JSON.stringify(data, null, 2));
  }
  
  /**
   * 获取异常数据列表
   * @param {Object} params - 查询参数
   * @returns {Promise<Object>} 异常数据列表
   */
  async getExceptionDataList(params) {
    try {
      const { status, page, pageSize, userId } = params;
      let exceptionData = this.readExceptionData();
      
      // 过滤状态
      if (status) {
        exceptionData = exceptionData.filter(item => item.status === status);
      }
      
      // 分页
      const startIndex = (page - 1) * pageSize;
      const endIndex = startIndex + pageSize;
      const paginatedData = exceptionData.slice(startIndex, endIndex);
      
      return {
        list: paginatedData,
        total: exceptionData.length,
        page: page,
        pageSize: pageSize
      };
    } catch (error) {
      console.error('获取异常数据列表失败:', error);
      throw new Error(`获取异常数据列表失败: ${error.message}`);
    }
  }
  
  /**
   * 获取异常数据详情
   * @param {string} id - 异常数据ID
   * @returns {Promise<Object>} 异常数据详情
   */
  async getExceptionDataDetail(id) {
    try {
      const exceptionData = this.readExceptionData();
      const detail = exceptionData.find(item => item.id === id);
      
      if (!detail) {
        throw new Error('异常数据不存在');
      }
      
      return detail;
    } catch (error) {
      console.error('获取异常数据详情失败:', error);
      throw new Error(`获取异常数据详情失败: ${error.message}`);
    }
  }
  
  /**
   * 报告异常数据
   * @param {Object} params - 异常数据参数
   * @returns {Promise<Object>} 报告结果
   */
  async reportExceptionData(params) {
    try {
      const { dataId, dataType, reason, details, reportedBy } = params;
      
      const exceptionData = this.readExceptionData();
      
      // 创建新的异常数据记录
      const newException = {
        id: `exception-${Date.now()}`,
        dataId,
        dataType,
        reason,
        details,
        reportedBy,
        status: 'pending', // pending/processing/resolved/rejected
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        reviewHistory: []
      };
      
      // 添加到异常数据列表
      exceptionData.push(newException);
      this.saveExceptionData(exceptionData);
      
      return {
        success: true,
        message: '异常数据报告成功',
        data: newException
      };
    } catch (error) {
      console.error('报告异常数据失败:', error);
      throw new Error(`报告异常数据失败: ${error.message}`);
    }
  }
  
  /**
   * 人工复核异常数据
   * @param {Object} params - 复核参数
   * @returns {Promise<Object>} 复核结果
   */
  async reviewExceptionData(params) {
    try {
      const { exceptionId, reviewResult, reviewComments, resolutionDetails, reviewedBy } = params;
      
      const exceptionData = this.readExceptionData();
      const exceptionIndex = exceptionData.findIndex(item => item.id === exceptionId);
      
      if (exceptionIndex === -1) {
        throw new Error('异常数据不存在');
      }
      
      // 更新异常数据状态
      const exception = exceptionData[exceptionIndex];
      exception.status = reviewResult === 'resolved' ? 'resolved' : 'rejected';
      exception.updatedAt = new Date().toISOString();
      
      // 添加复核历史
      exception.reviewHistory.push({
        reviewer: reviewedBy,
        reviewResult,
        reviewComments,
        resolutionDetails,
        reviewedAt: new Date().toISOString()
      });
      
      // 保存更新后的数据
      exceptionData[exceptionIndex] = exception;
      this.saveExceptionData(exceptionData);
      
      return {
        success: true,
        message: '异常数据复核成功',
        data: exception
      };
    } catch (error) {
      console.error('复核异常数据失败:', error);
      throw new Error(`复核异常数据失败: ${error.message}`);
    }
  }
  
  /**
   * 提交数据纠错申请
   * @param {Object} params - 纠错申请参数
   * @returns {Promise<Object>} 申请结果
   */
  async applyDataCorrection(params) {
    try {
      const { dataId, dataType, currentValue, correctedValue, reason, appliedBy } = params;
      
      const correctionData = this.readCorrectionData();
      
      // 创建新的纠错申请
      const newCorrection = {
        id: `correction-${Date.now()}`,
        dataId,
        dataType,
        currentValue,
        correctedValue,
        reason,
        appliedBy,
        status: 'pending', // pending/approved/rejected
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        approvalHistory: []
      };
      
      // 添加到纠错申请列表
      correctionData.push(newCorrection);
      this.saveCorrectionData(correctionData);
      
      return {
        success: true,
        message: '数据纠错申请提交成功',
        data: newCorrection
      };
    } catch (error) {
      console.error('提交数据纠错申请失败:', error);
      throw new Error(`提交数据纠错申请失败: ${error.message}`);
    }
  }
  
  /**
   * 审批数据纠错申请
   * @param {Object} params - 审批参数
   * @returns {Promise<Object>} 审批结果
   */
  async approveDataCorrection(params) {
    try {
      const { correctionId, approvalResult, approvalComments, approvedBy } = params;
      
      const correctionData = this.readCorrectionData();
      const correctionIndex = correctionData.findIndex(item => item.id === correctionId);
      
      if (correctionIndex === -1) {
        throw new Error('纠错申请不存在');
      }
      
      // 更新纠错申请状态
      const correction = correctionData[correctionIndex];
      correction.status = approvalResult;
      correction.updatedAt = new Date().toISOString();
      
      // 添加审批历史
      correction.approvalHistory.push({
        approver: approvedBy,
        approvalResult,
        approvalComments,
        approvedAt: new Date().toISOString()
      });
      
      // 保存更新后的数据
      correctionData[correctionIndex] = correction;
      this.saveCorrectionData(correctionData);
      
      return {
        success: true,
        message: '数据纠错申请审批成功',
        data: correction
      };
    } catch (error) {
      console.error('审批数据纠错申请失败:', error);
      throw new Error(`审批数据纠错申请失败: ${error.message}`);
    }
  }
  
  /**
   * 获取数据纠错申请列表
   * @param {Object} params - 查询参数
   * @returns {Promise<Object>} 纠错申请列表
   */
  async getCorrectionApplications(params) {
    try {
      const { status, page, pageSize, userId } = params;
      let correctionData = this.readCorrectionData();
      
      // 过滤状态
      if (status) {
        correctionData = correctionData.filter(item => item.status === status);
      }
      
      // 分页
      const startIndex = (page - 1) * pageSize;
      const endIndex = startIndex + pageSize;
      const paginatedData = correctionData.slice(startIndex, endIndex);
      
      return {
        list: paginatedData,
        total: correctionData.length,
        page: page,
        pageSize: pageSize
      };
    } catch (error) {
      console.error('获取纠错申请列表失败:', error);
      throw new Error(`获取纠错申请列表失败: ${error.message}`);
    }
  }
}

module.exports = new ExceptionDataService();
