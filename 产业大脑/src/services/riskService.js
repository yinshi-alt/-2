const axios = require('axios');
const dotenv = require('dotenv');

dotenv.config();

class RiskService {
  constructor() {
    // 风控模型接口配置
    this.riskModelUrl = process.env.RISK_MODEL_URL || 'http://localhost:8080/risk-assess';
    this.apiKey = process.env.RISK_MODEL_API_KEY || 'demo_key';
  }
  
  // 评估融资申请风险
  async assessRisk(applicationData) {
    try {
      // 调用风控模型接口
      const response = await axios.post(this.riskModelUrl, {
        application_id: applicationData.application_id,
        company_reg_no: applicationData.company_reg_no,
        amount: applicationData.amount,
        term: applicationData.term,
        company_type: applicationData.company_type,
        // 可以添加更多需要的字段
      }, {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json'
        },
        timeout: 10000 // 10秒超时
      });
      
      // 解析风控评分结果
      const { score, risk_level, recommendation } = response.data;
      
      console.log(`风控评估结果: 评分=${score}, 风险等级=${risk_level}, 建议=${recommendation}`);
      
      return score;
    } catch (error) {
      console.error('调用风控模型失败:', error);
      
      // 返回模拟评分（在实际环境中应该抛出错误或使用备用方案）
      // 根据不同因素生成合理的模拟评分
      let baseScore = 70;
      
      // 金额越大，评分越低
      if (applicationData.amount > 1000000) {
        baseScore -= 10;
      }
      
      // 期限越长，评分越低
      if (applicationData.term > 180) {
        baseScore -= 5;
      }
      
      // 不同企业类型有不同基础评分
      if (applicationData.company_type === '中小企业') {
        baseScore += 0;
      } else if (applicationData.company_type === '核心企业') {
        baseScore += 15;
      } else if (applicationData.company_type === '银行') {
        baseScore += 20;
      }
      
      // 随机波动（±5分）
      const randomFactor = Math.floor(Math.random() * 11) - 5;
      const finalScore = Math.max(0, Math.min(100, baseScore + randomFactor));
      
      console.log(`使用模拟风控评分: ${finalScore}`);
      return finalScore;
    }
  }
  
  // 获取详细的风险报告
  async getRiskReport(applicationId) {
    try {
      // 调用风控模型接口获取详细报告
      const response = await axios.get(`${this.riskModelUrl}/report/${applicationId}`, {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`
        },
        timeout: 10000
      });
      
      return response.data;
    } catch (error) {
      console.error('获取风控报告失败:', error);
      
      // 返回模拟报告
      return {
        application_id: applicationId,
        score: Math.floor(Math.random() * 50) + 50, // 50-100分
        risk_level: '中等',
        factors: [
          { name: '企业信用', score: 85, description: '企业信用记录良好' },
          { name: '财务状况', score: 72, description: '财务状况稳定' },
          { name: '行业风险', score: 65, description: '行业整体风险中等' },
          { name: '还款能力', score: 78, description: '还款能力较强' }
        ],
        recommendation: '建议审批，但需关注资金用途',
        timestamp: new Date().toISOString()
      };
    }
  }
  
  // 检查企业信用记录
  async checkCompanyCredit(companyRegNo) {
    try {
      // 调用信用查询接口
      const response = await axios.get(`${this.riskModelUrl}/credit/${companyRegNo}`, {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`
        },
        timeout: 5000
      });
      
      return response.data;
    } catch (error) {
      console.error('查询企业信用记录失败:', error);
      
      // 返回模拟信用记录
      return {
        company_reg_no: companyRegNo,
        credit_score: Math.floor(Math.random() * 30) + 70, // 70-100分
        credit_level: '良好',
        has_default: false,
        default_history: [],
        credit_limit: Math.floor(Math.random() * 5000000) + 5000000, // 500-1000万
        timestamp: new Date().toISOString()
      };
    }
  }
  
  // 计算贷款额度建议
  async calculateLoanLimit(companyData) {
    try {
      // 调用额度计算接口
      const response = await axios.post(`${this.riskModelUrl}/calculate-limit`, companyData, {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`
        },
        timeout: 5000
      });
      
      return response.data;
    } catch (error) {
      console.error('计算贷款额度失败:', error);
      
      // 返回模拟额度建议
      const baseLimit = 1000000; // 基础额度100万
      let limitFactor = 1;
      
      // 根据企业类型调整
      if (companyData.company_type === '核心企业') {
        limitFactor = 5;
      } else if (companyData.company_type === '银行') {
        limitFactor = 10;
      } else if (companyData.company_type === '物流/税务机构') {
        limitFactor = 3;
      }
      
      // 随机波动（±20%）
      const randomFactor = 0.8 + Math.random() * 0.4;
      const recommendedLimit = Math.floor(baseLimit * limitFactor * randomFactor);
      
      return {
        recommended_limit: recommendedLimit,
        min_limit: Math.floor(recommendedLimit * 0.8),
        max_limit: Math.floor(recommendedLimit * 1.2),
        currency: 'CNY',
        term_suggestion: 90, // 建议期限90天
        interest_rate_suggestion: 0.05 // 建议利率5%
      };
    }
  }
  
  // 计算风险评分
  calculateRiskScore(data) {
    let totalScore = 100;
    
    // 检查交易数据与链上数据的一致性
    if (data.transactionData.transactionId !== data.chainData.transactionId) {
      totalScore -= 15;
    }
    if (data.transactionData.amount !== data.chainData.amount) {
      totalScore -= 20;
    }
    if (data.transactionData.sellerId !== data.chainData.sellerId) {
      totalScore -= 15;
    }
    if (data.transactionData.buyerId !== data.chainData.buyerId) {
      totalScore -= 15;
    }
    if (data.transactionData.date !== data.chainData.date) {
      totalScore -= 10;
    }
    
    // 根据企业信用评级调整分数
    if (data.enterpriseData.creditRating === 'AAA') {
      totalScore += 10;
    } else if (data.enterpriseData.creditRating === 'AA') {
      totalScore += 5;
    } else if (data.enterpriseData.creditRating === 'BBB') {
      // 不调整
    } else if (data.enterpriseData.creditRating === 'CCC') {
      totalScore -= 10;
    } else {
      totalScore -= 20;
    }
    
    // 根据应收账款比例调整分数
    const receivableRatio = data.receivableData.amount / data.receivableData.creditLimit;
    if (receivableRatio > 0.8) {
      totalScore -= 10;
    } else if (receivableRatio > 0.6) {
      totalScore -= 5;
    } else if (receivableRatio < 0.3) {
      totalScore += 5;
    }
    
    // 确保分数在0-100之间
    totalScore = Math.max(0, Math.min(100, totalScore));
    
    // 确定风险等级
    let riskLevel;
    if (totalScore >= 80) {
      riskLevel = 'LOW';
    } else if (totalScore >= 50) {
      riskLevel = 'MEDIUM';
    } else {
      riskLevel = 'HIGH';
    }
    
    return {
      totalScore: totalScore,
      riskLevel: riskLevel
    };
  }
  
  // 验证数据一致性
  verifyDataConsistency(applicationData, chainData) {
    const inconsistencies = [];
    
    // 比较所有字段
    for (const field in applicationData) {
      if (applicationData.hasOwnProperty(field)) {
        if (applicationData[field] !== chainData[field]) {
          inconsistencies.push({
            field: field,
            applicationValue: applicationData[field],
            chainValue: chainData[field]
          });
        }
      }
    }
    
    return {
      isConsistent: inconsistencies.length === 0,
      inconsistencies: inconsistencies
    };
  }
}

module.exports = new RiskService();