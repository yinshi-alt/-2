/**
 * 风险评分控制器
 * 处理风险评估API请求
 */

const riskService = require('../services/riskService');

/**
 * 计算风险评分
 * @param {Object} req - Express请求对象
 * @param {Object} res - Express响应对象
 */
const calculateRiskScore = async (req, res) => {
  try {
    // 验证请求数据
    const { transactionData, chainData, enterpriseData, receivableData } = req.body;
    
    if (!transactionData || !chainData || !enterpriseData || !receivableData) {
      return res.status(400).json({
        success: false,
        message: '缺少必要的请求参数'
      });
    }
    
    // 调用风险评分服务
    const result = riskService.calculateRiskScore({
      transactionData,
      chainData,
      enterpriseData,
      receivableData
    });
    
    // 返回结果
    res.status(200).json({
      success: true,
      data: result,
      message: '风险评分计算成功'
    });
  } catch (error) {
    console.error('Risk score calculation error:', error);
    res.status(500).json({
      success: false,
      message: '风险评分计算失败',
      error: error.message
    });
  }
};

/**
 * 验证数据一致性
 * @param {Object} req - Express请求对象
 * @param {Object} res - Express响应对象
 */
const verifyDataConsistency = async (req, res) => {
  try {
    // 验证请求数据
    const { applicationData, chainData } = req.body;
    
    if (!applicationData || !chainData) {
      return res.status(400).json({
        success: false,
        message: '缺少必要的请求参数'
      });
    }
    
    // 调用数据一致性验证服务
    const result = riskService.verifyDataConsistency(applicationData, chainData);
    
    // 返回结果
    res.status(200).json({
      success: true,
      data: result,
      message: '数据一致性验证成功'
    });
  } catch (error) {
    console.error('Data consistency verification error:', error);
    res.status(500).json({
      success: false,
      message: '数据一致性验证失败',
      error: error.message
    });
  }
};

/**
 * 获取风险评分配置
 * @param {Object} req - Express请求对象
 * @param {Object} res - Express响应对象
 */
const getRiskConfiguration = async (req, res) => {
  try {
    // 返回风险评分配置
    res.status(200).json({
      success: true,
      data: {
        thresholds: riskService.RISK_THRESHOLDS,
        weights: riskService.WEIGHTS
      },
      message: '风险评分配置获取成功'
    });
  } catch (error) {
    console.error('Get risk configuration error:', error);
    res.status(500).json({
      success: false,
      message: '风险评分配置获取失败',
      error: error.message
    });
  }
};

module.exports = {
  calculateRiskScore,
  verifyDataConsistency,
  getRiskConfiguration
};
