const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');

// 加载环境变量
dotenv.config();

/**
 * 机构入驻服务类
 * 负责处理机构入驻申请的提交、审批、查询等功能
 */
class InstitutionService {
  constructor() {
    // 模拟数据存储路径
    this.institutionDataPath = path.join(__dirname, '../data/institutionData.json');
    this.applicationDataPath = path.join(__dirname, '../data/applicationData.json');
    this.cooperationCasesPath = path.join(__dirname, '../data/cooperationCases.json');
    
    // 确保数据文件存在
    this.ensureDataFilesExist();
  }
  
  /**
   * 确保数据文件存在
   */
  ensureDataFilesExist() {
    // 确保data目录存在
    const dataDir = path.dirname(this.institutionDataPath);
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
    
    // 确保机构数据文件存在
    if (!fs.existsSync(this.institutionDataPath)) {
      fs.writeFileSync(this.institutionDataPath, JSON.stringify([], null, 2));
    }
    
    // 确保申请数据文件存在
    if (!fs.existsSync(this.applicationDataPath)) {
      fs.writeFileSync(this.applicationDataPath, JSON.stringify([], null, 2));
    }
    
    // 确保合作案例数据文件存在
    if (!fs.existsSync(this.cooperationCasesPath)) {
      // 初始化一些模拟合作案例数据
      const mockCases = [
        {
          id: 'case-1',
          institutionId: 'institution-1',
          institutionName: '示例银行',
          title: '供应链金融服务案例',
          description: '为某核心企业的供应商提供了1000万元的融资服务',
          amount: 10000000,
          enterpriseCount: 50,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        },
        {
          id: 'case-2',
          institutionId: 'institution-2',
          institutionName: '示例物流企业',
          title: '物流数据上链案例',
          description: '为某电商平台提供了物流数据上链服务，实现了全程可追溯',
          amount: 5000000,
          enterpriseCount: 30,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        }
      ];
      fs.writeFileSync(this.cooperationCasesPath, JSON.stringify(mockCases, null, 2));
    }
  }
  
  /**
   * 读取机构数据
   * @returns {Array} 机构数据列表
   */
  readInstitutionData() {
    const data = fs.readFileSync(this.institutionDataPath, 'utf8');
    return JSON.parse(data);
  }
  
  /**
   * 保存机构数据
   * @param {Array} data - 机构数据列表
   */
  saveInstitutionData(data) {
    fs.writeFileSync(this.institutionDataPath, JSON.stringify(data, null, 2));
  }
  
  /**
   * 读取申请数据
   * @returns {Array} 申请数据列表
   */
  readApplicationData() {
    const data = fs.readFileSync(this.applicationDataPath, 'utf8');
    return JSON.parse(data);
  }
  
  /**
   * 保存申请数据
   * @param {Array} data - 申请数据列表
   */
  saveApplicationData(data) {
    fs.writeFileSync(this.applicationDataPath, JSON.stringify(data, null, 2));
  }
  
  /**
   * 读取合作案例数据
   * @returns {Array} 合作案例数据列表
   */
  readCooperationCases() {
    const data = fs.readFileSync(this.cooperationCasesPath, 'utf8');
    return JSON.parse(data);
  }
  
  /**
   * 保存合作案例数据
   * @param {Array} data - 合作案例数据列表
   */
  saveCooperationCases(data) {
    fs.writeFileSync(this.cooperationCasesPath, JSON.stringify(data, null, 2));
  }
  
  /**
   * 提交机构入驻申请
   * @param {Object} params - 申请参数
   * @returns {Promise<Object>} 申请结果
   */
  async submitApplication(params) {
    try {
      const { type, name, contactPerson, contactPhone, contactEmail, address, businessLicense, serviceScope, description } = params;
      
      // 验证必填参数
      if (!type || !name || !contactPerson || !contactPhone || !contactEmail || !address || !businessLicense || !serviceScope) {
        throw new Error('缺少必要的申请参数');
      }
      
      const applicationData = this.readApplicationData();
      
      // 创建新的申请记录
      const newApplication = {
        id: `application-${Date.now()}`,
        type,
        name,
        contactPerson,
        contactPhone,
        contactEmail,
        address,
        businessLicense,
        serviceScope,
        description,
        status: 'pending', // pending/approved/rejected
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        approvalHistory: []
      };
      
      // 添加到申请数据列表
      applicationData.push(newApplication);
      this.saveApplicationData(applicationData);
      
      return {
        success: true,
        message: '机构入驻申请提交成功',
        data: newApplication
      };
    } catch (error) {
      console.error('提交机构入驻申请失败:', error);
      throw new Error(`提交机构入驻申请失败: ${error.message}`);
    }
  }
  
  /**
   * 获取机构列表
   * @param {Object} params - 查询参数
   * @returns {Promise<Object>} 机构列表
   */
  async getInstitutionList(params) {
    try {
      const { type, status, page, pageSize } = params;
      let institutionData = this.readInstitutionData();
      
      // 过滤类型
      if (type) {
        institutionData = institutionData.filter(item => item.type === type);
      }
      
      // 过滤状态
      if (status) {
        institutionData = institutionData.filter(item => item.status === status);
      }
      
      // 分页
      const startIndex = (page - 1) * pageSize;
      const endIndex = startIndex + pageSize;
      const paginatedData = institutionData.slice(startIndex, endIndex);
      
      return {
        list: paginatedData,
        total: institutionData.length,
        page: page,
        pageSize: pageSize
      };
    } catch (error) {
      console.error('获取机构列表失败:', error);
      throw new Error(`获取机构列表失败: ${error.message}`);
    }
  }
  
  /**
   * 获取机构详情
   * @param {string} id - 机构ID
   * @returns {Promise<Object>} 机构详情
   */
  async getInstitutionDetails(id) {
    try {
      const institutionData = this.readInstitutionData();
      const institution = institutionData.find(item => item.id === id);
      
      if (!institution) {
        throw new Error('机构不存在');
      }
      
      return institution;
    } catch (error) {
      console.error('获取机构详情失败:', error);
      throw new Error(`获取机构详情失败: ${error.message}`);
    }
  }
  
  /**
   * 获取入驻申请列表
   * @param {Object} params - 查询参数
   * @returns {Promise<Object>} 申请列表
   */
  async getApplications(params) {
    try {
      const { status, page, pageSize } = params;
      let applicationData = this.readApplicationData();
      
      // 过滤状态
      if (status) {
        applicationData = applicationData.filter(item => item.status === status);
      }
      
      // 分页
      const startIndex = (page - 1) * pageSize;
      const endIndex = startIndex + pageSize;
      const paginatedData = applicationData.slice(startIndex, endIndex);
      
      return {
        list: paginatedData,
        total: applicationData.length,
        page: page,
        pageSize: pageSize
      };
    } catch (error) {
      console.error('获取入驻申请列表失败:', error);
      throw new Error(`获取入驻申请列表失败: ${error.message}`);
    }
  }
  
  /**
   * 获取入驻申请详情
   * @param {string} id - 申请ID
   * @returns {Promise<Object>} 申请详情
   */
  async getApplicationDetails(id) {
    try {
      const applicationData = this.readApplicationData();
      const application = applicationData.find(item => item.id === id);
      
      if (!application) {
        throw new Error('入驻申请不存在');
      }
      
      return application;
    } catch (error) {
      console.error('获取入驻申请详情失败:', error);
      throw new Error(`获取入驻申请详情失败: ${error.message}`);
    }
  }
  
  /**
   * 审批入驻申请
   * @param {Object} params - 审批参数
   * @returns {Promise<Object>} 审批结果
   */
  async approveApplication(params) {
    try {
      const { applicationId, status, comment, approvedBy } = params;
      
      const applicationData = this.readApplicationData();
      const applicationIndex = applicationData.findIndex(item => item.id === applicationId);
      
      if (applicationIndex === -1) {
        throw new Error('入驻申请不存在');
      }
      
      // 更新申请状态
      const application = applicationData[applicationIndex];
      application.status = status;
      application.updatedAt = new Date().toISOString();
      
      // 添加审批历史
      application.approvalHistory.push({
        approver: approvedBy,
        status,
        comment,
        approvedAt: new Date().toISOString()
      });
      
      // 保存更新后的申请数据
      applicationData[applicationIndex] = application;
      this.saveApplicationData(applicationData);
      
      // 如果审批通过，创建机构记录
      if (status === 'approved') {
        const institutionData = this.readInstitutionData();
        const newInstitution = {
          id: `institution-${Date.now()}`,
          type: application.type,
          name: application.name,
          contactPerson: application.contactPerson,
          contactPhone: application.contactPhone,
          contactEmail: application.contactEmail,
          address: application.address,
          businessLicense: application.businessLicense,
          serviceScope: application.serviceScope,
          description: application.description,
          status: 'active',
          applicationId: application.id,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };
        
        institutionData.push(newInstitution);
        this.saveInstitutionData(institutionData);
      }
      
      return {
        success: true,
        message: '入驻申请审批成功',
        data: application
      };
    } catch (error) {
      console.error('审批入驻申请失败:', error);
      throw new Error(`审批入驻申请失败: ${error.message}`);
    }
  }
  
  /**
   * 获取合作案例列表
   * @param {Object} params - 查询参数
   * @returns {Promise<Object>} 合作案例列表
   */
  async getCooperationCases(params) {
    try {
      const { institutionId, page, pageSize } = params;
      let cooperationCases = this.readCooperationCases();
      
      // 过滤机构
      if (institutionId) {
        cooperationCases = cooperationCases.filter(item => item.institutionId === institutionId);
      }
      
      // 分页
      const startIndex = (page - 1) * pageSize;
      const endIndex = startIndex + pageSize;
      const paginatedData = cooperationCases.slice(startIndex, endIndex);
      
      return {
        list: paginatedData,
        total: cooperationCases.length,
        page: page,
        pageSize: pageSize
      };
    } catch (error) {
      console.error('获取合作案例列表失败:', error);
      throw new Error(`获取合作案例列表失败: ${error.message}`);
    }
  }
}

module.exports = new InstitutionService();
