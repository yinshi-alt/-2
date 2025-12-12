const financingService = require('../services/financingService');

// 提交融资申请
const submitApplication = async (req, res) => {
  try {
    const result = await financingService.submitApplication(req.user.id, req.body);
    
    res.status(201).json({
      success: true,
      message: result.message,
      data: {
        applicationId: result.applicationId
      }
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// 获取当前用户的融资申请列表
const getUserApplications = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    
    const filters = {
      status: req.query.status,
      start_date: req.query.start_date,
      end_date: req.query.end_date
    };
    
    const result = await financingService.getApplicationList(page, limit, filters, req.user.id);
    
    res.status(200).json({
      success: true,
      data: result
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// 获取融资申请详情
const getApplicationById = async (req, res) => {
  try {
    let application;
    
    // 如果是普通用户，只能查看自己的申请
    if (req.user.level === 1) {
      application = await financingService.getApplicationById(req.params.applicationId, req.user.id);
    } else {
      // 高权限用户可以查看所有申请
      application = await financingService.getApplicationById(req.params.applicationId);
    }
    
    res.status(200).json({
      success: true,
      data: application
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// 获取所有融资申请列表（高权限）
const getAllApplications = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    
    const filters = {
      status: req.query.status,
      company_type: req.query.company_type,
      amount_min: req.query.amount_min,
      amount_max: req.query.amount_max,
      start_date: req.query.start_date,
      end_date: req.query.end_date
    };
    
    const result = await financingService.getApplicationList(page, limit, filters);
    
    res.status(200).json({
      success: true,
      data: result
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// 审批融资申请（银行权限）
const approveApplication = async (req, res) => {
  try {
    const result = await financingService.approveApplication(
      req.user.id,
      req.params.applicationId,
      req.body.status,
      req.body.notes
    );
    
    res.status(200).json({
      success: true,
      message: result.message
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// 取消融资申请
const cancelApplication = async (req, res) => {
  try {
    const result = await financingService.cancelApplication(req.params.applicationId, req.user.id);
    
    res.status(200).json({
      success: true,
      message: result.message
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// 手动触发链上核验（高权限）
const verifyBlockchain = async (req, res) => {
  try {
    await financingService.verifyOnBlockchain(req.params.applicationId);
    
    res.status(200).json({
      success: true,
      message: '链上核验已触发'
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// 手动触发风控评估（高权限）
const performRiskAssessment = async (req, res) => {
  try {
    await financingService.performRiskAssessment(req.params.applicationId);
    
    res.status(200).json({
      success: true,
      message: '风控评估已触发'
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// 手动触发放款（银行权限）
const disburseFunds = async (req, res) => {
  try {
    await financingService.disburseFunds(req.user.id, req.params.applicationId);
    
    res.status(200).json({
      success: true,
      message: '放款操作已触发'
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

module.exports = {
  submitApplication,
  getUserApplications,
  getApplicationById,
  getAllApplications,
  approveApplication,
  cancelApplication,
  verifyBlockchain,
  performRiskAssessment,
  disburseFunds
};