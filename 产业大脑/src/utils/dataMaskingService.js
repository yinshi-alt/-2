/**
 * 数据脱敏服务类
 * 负责对敏感数据进行脱敏处理，保护数据安全
 */
class DataMaskingService {
  /**
   * 隐藏手机号中间4位
   * @param {string} phone - 手机号
   * @returns {string} 脱敏后的手机号
   */
  maskPhone(phone) {
    if (!phone || typeof phone !== 'string') {
      return phone;
    }
    return phone.replace(/(\d{3})\d{4}(\d{4})/, '$1****$2');
  }
  
  /**
   * 隐藏邮箱中间部分
   * @param {string} email - 邮箱
   * @returns {string} 脱敏后的邮箱
   */
  maskEmail(email) {
    if (!email || typeof email !== 'string') {
      return email;
    }
    const [username, domain] = email.split('@');
    if (username.length <= 2) {
      return `${username}***@${domain}`;
    }
    const maskedUsername = `${username.slice(0, 2)}***${username.slice(-1)}`;
    return `${maskedUsername}@${domain}`;
  }
  
  /**
   * 隐藏身份证号中间8位
   * @param {string} idCard - 身份证号
   * @returns {string} 脱敏后的身份证号
   */
  maskIdCard(idCard) {
    if (!idCard || typeof idCard !== 'string') {
      return idCard;
    }
    return idCard.replace(/(\d{4})\d{8}(\d{4})/, '$1********$2');
  }
  
  /**
   * 隐藏银行卡号中间部分
   * @param {string} bankCard - 银行卡号
   * @returns {string} 脱敏后的银行卡号
   */
  maskBankCard(bankCard) {
    if (!bankCard || typeof bankCard !== 'string') {
      return bankCard;
    }
    return bankCard.replace(/(\d{4})\d*(\d{4})/, '$1****$2');
  }
  
  /**
   * 隐藏企业名称中间部分
   * @param {string} companyName - 企业名称
   * @returns {string} 脱敏后的企业名称
   */
  maskCompanyName(companyName) {
    if (!companyName || typeof companyName !== 'string') {
      return companyName;
    }
    if (companyName.length <= 3) {
      return companyName;
    }
    if (companyName.length <= 5) {
      return `${companyName.slice(0, 2)}**${companyName.slice(-1)}`;
    }
    return `${companyName.slice(0, 2)}***${companyName.slice(-2)}`;
  }
  
  /**
   * 金额脱敏，转换为区间
   * @param {number} amount - 金额
   * @param {string} currency - 货币类型
   * @returns {string} 脱敏后的金额区间
   */
  maskAmount(amount, currency = 'CNY') {
    if (amount === null || amount === undefined) {
      return amount;
    }
    const numAmount = Number(amount);
    if (isNaN(numAmount)) {
      return amount;
    }
    
    let range;
    if (numAmount < 10000) {
      range = '1万元以下';
    } else if (numAmount < 50000) {
      range = '1-5万元';
    } else if (numAmount < 100000) {
      range = '5-10万元';
    } else if (numAmount < 500000) {
      range = '10-50万元';
    } else if (numAmount < 1000000) {
      range = '50-100万元';
    } else if (numAmount < 5000000) {
      range = '100-500万元';
    } else if (numAmount < 10000000) {
      range = '500-1000万元';
    } else {
      range = '1000万元以上';
    }
    
    return `${range} ${currency}`;
  }
  
  /**
   * 地址脱敏，只显示省和市
   * @param {string} address - 完整地址
   * @returns {string} 脱敏后的地址
   */
  maskAddress(address) {
    if (!address || typeof address !== 'string') {
      return address;
    }
    // 匹配省和市
    const match = address.match(/^(\S+[省市自治区])(\S+[市区县])(.*)$/);
    if (match) {
      return `${match[1]}${match[2]}`;
    }
    return address;
  }
  
  /**
   * 统一社会信用代码脱敏
   * @param {string} creditCode - 统一社会信用代码
   * @returns {string} 脱敏后的统一社会信用代码
   */
  maskCreditCode(creditCode) {
    if (!creditCode || typeof creditCode !== 'string') {
      return creditCode;
    }
    return creditCode.replace(/(\w{8})\w*(\w{4})/, '$1********$2');
  }
  
  /**
   * 企业财务数据脱敏
   * @param {Object} financialData - 企业财务数据
   * @returns {Object} 脱敏后的财务数据
   */
  maskFinancialData(financialData) {
    if (!financialData || typeof financialData !== 'object') {
      return financialData;
    }
    
    const maskedData = { ...financialData };
    
    // 脱敏处理各个字段
    if (maskedData.revenue) {
      maskedData.revenue = this.maskAmount(maskedData.revenue);
    }
    if (maskedData.profit) {
      maskedData.profit = this.maskAmount(maskedData.profit);
    }
    if (maskedData.assets) {
      maskedData.assets = this.maskAmount(maskedData.assets);
    }
    if (maskedData.liabilities) {
      maskedData.liabilities = this.maskAmount(maskedData.liabilities);
    }
    if (maskedData.taxAmount) {
      maskedData.taxAmount = this.maskAmount(maskedData.taxAmount);
    }
    
    return maskedData;
  }
  
  /**
   * 企业信息脱敏
   * @param {Object} enterpriseData - 企业数据
   * @returns {Object} 脱敏后的企业数据
   */
  maskEnterpriseData(enterpriseData) {
    if (!enterpriseData || typeof enterpriseData !== 'object') {
      return enterpriseData;
    }
    
    const maskedData = { ...enterpriseData };
    
    // 脱敏处理各个字段
    if (maskedData.name) {
      maskedData.name = this.maskCompanyName(maskedData.name);
    }
    if (maskedData.contactPhone) {
      maskedData.contactPhone = this.maskPhone(maskedData.contactPhone);
    }
    if (maskedData.email) {
      maskedData.email = this.maskEmail(maskedData.email);
    }
    if (maskedData.address) {
      maskedData.address = this.maskAddress(maskedData.address);
    }
    if (maskedData.unifiedSocialCreditCode) {
      maskedData.unifiedSocialCreditCode = this.maskCreditCode(maskedData.unifiedSocialCreditCode);
    }
    if (maskedData.bankAccount) {
      maskedData.bankAccount = this.maskBankCard(maskedData.bankAccount);
    }
    if (maskedData.financialData) {
      maskedData.financialData = this.maskFinancialData(maskedData.financialData);
    }
    
    return maskedData;
  }
  
  /**
   * 根据数据类型自动选择脱敏方法
   * @param {any} data - 要脱敏的数据
   * @param {string} type - 数据类型
   * @returns {any} 脱敏后的数据
   */
  autoMask(data, type) {
    switch (type) {
      case 'phone':
        return this.maskPhone(data);
      case 'email':
        return this.maskEmail(data);
      case 'idCard':
        return this.maskIdCard(data);
      case 'bankCard':
        return this.maskBankCard(data);
      case 'companyName':
        return this.maskCompanyName(data);
      case 'amount':
        return this.maskAmount(data);
      case 'address':
        return this.maskAddress(data);
      case 'creditCode':
        return this.maskCreditCode(data);
      case 'financialData':
        return this.maskFinancialData(data);
      case 'enterpriseData':
        return this.maskEnterpriseData(data);
      default:
        return data;
    }
  }
}

module.exports = new DataMaskingService();
