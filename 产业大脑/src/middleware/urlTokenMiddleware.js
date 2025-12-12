const jwt = require('jsonwebtoken');

/**
 * URL令牌处理中间件
 * 用于处理URL中的临时鉴权参数，将其转换为安全的JWT认证
 */
const urlTokenMiddleware = (req, res, next) => {
  try {
    // 检查URL中是否包含临时鉴权参数
    const { eo_token, eo_time } = req.query;
    
    if (eo_token && eo_time) {
      console.log(`[URL_TOKEN] Found temporary auth params in URL: ${req.originalUrl}`);
      
      // 验证临时参数的有效性
      const isValid = validateTemporaryAuthParams(eo_token, eo_time);
      
      if (isValid) {
        // 生成JWT令牌
        const jwtToken = generateJwtTokenFromTempParams(eo_token, eo_time);
        
        // 将JWT令牌添加到请求头中
        req.headers.authorization = `Bearer ${jwtToken}`;
        
        // 移除URL中的敏感参数，防止泄露
        delete req.query.eo_token;
        delete req.query.eo_time;
        
        console.log(`[URL_TOKEN] Successfully converted temporary params to JWT token`);
      } else {
        console.warn(`[URL_TOKEN] Invalid temporary auth params: ${req.originalUrl}`);
      }
    }
    
    next();
  } catch (error) {
    console.error(`[URL_TOKEN] Error processing temporary auth params:`, error);
    next();
  }
};

/**
 * 验证临时鉴权参数的有效性
 * @param {string} eo_token - 临时令牌
 * @param {string} eo_time - 时间戳
 * @returns {boolean} 验证结果
 */
function validateTemporaryAuthParams(eo_token, eo_time) {
  try {
    // 检查时间戳是否过期（1小时内有效）
    const currentTime = Date.now() / 1000;
    const tokenTime = parseInt(eo_time);
    const expireTime = 3600; // 1小时过期
    
    if (currentTime - tokenTime > expireTime) {
      console.warn(`[URL_TOKEN] Temporary token expired: ${eo_time}`);
      return false;
    }
    
    // 检查令牌格式是否正确
    if (!eo_token || eo_token.length < 10) {
      console.warn(`[URL_TOKEN] Invalid temporary token format: ${eo_token}`);
      return false;
    }
    
    // 这里可以添加更多的验证逻辑，比如签名验证等
    // 例如：检查eo_token是否使用正确的密钥签名
    
    return true;
  } catch (error) {
    console.error(`[URL_TOKEN] Error validating temporary params:`, error);
    return false;
  }
}

/**
 * 从临时参数生成JWT令牌
 * @param {string} eo_token - 临时令牌
 * @param {string} eo_time - 时间戳
 * @returns {string} JWT令牌
 */
function generateJwtTokenFromTempParams(eo_token, eo_time) {
  try {
    // 从临时令牌中提取用户信息（这里需要根据实际情况实现）
    // 假设eo_token包含了用户ID或其他身份信息
    const userId = extractUserIdFromTempToken(eo_token);
    const userRole = extractUserRoleFromTempToken(eo_token);
    
    // 生成JWT令牌
    const jwtToken = jwt.sign(
      {
        id: userId,
        role: userRole,
        // 添加其他必要的用户信息
        tempToken: true, // 标记为临时令牌生成的JWT
        originalToken: eo_token,
        originalTime: eo_time
      },
      process.env.JWT_SECRET,
      {
        expiresIn: '1h' // JWT令牌有效期为1小时
      }
    );
    
    return jwtToken;
  } catch (error) {
    console.error(`[URL_TOKEN] Error generating JWT from temporary params:`, error);
    throw error;
  }
}

/**
 * 从临时令牌中提取用户ID
 * @param {string} eo_token - 临时令牌
 * @returns {string} 用户ID
 */
function extractUserIdFromTempToken(eo_token) {
  // 这里需要根据实际的令牌生成逻辑来实现
  // 示例：假设令牌是Base64编码的，包含用户ID
  try {
    // 简单示例：返回令牌的前10个字符作为用户ID
    return eo_token.substring(0, 10);
  } catch (error) {
    console.error(`[URL_TOKEN] Error extracting user ID from temporary token:`, error);
    return 'anonymous';
  }
}

/**
 * 从临时令牌中提取用户角色
 * @param {string} eo_token - 临时令牌
 * @returns {string} 用户角色
 */
function extractUserRoleFromTempToken(eo_token) {
  // 这里需要根据实际的令牌生成逻辑来实现
  // 示例：根据令牌的某些特征判断用户角色
  try {
    // 简单示例：返回默认角色
    return 'user';
  } catch (error) {
    console.error(`[URL_TOKEN] Error extracting user role from temporary token:`, error);
    return 'user';
  }
}

module.exports = urlTokenMiddleware;