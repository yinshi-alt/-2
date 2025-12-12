/**
 * CDN适配和服务器响应优化中间件
 * 用于处理CDN适配和优化服务器响应
 */
const cdnMiddleware = (req, res, next) => {
  try {
    // 1. CDN适配处理
    // 检查是否来自CDN的请求
    const isCdnRequest = checkIfCdnRequest(req);
    
    if (isCdnRequest) {
      console.log(`[CDN] Request from CDN: ${req.originalUrl}`);
      // 设置CDN相关响应头
      setCdnResponseHeaders(res);
    }
    
    // 2. 响应优化
    optimizeResponse(res);
    
    // 3. 处理客户端IP获取（考虑CDN转发）
    setRealClientIp(req);
    
    next();
  } catch (error) {
    console.error(`[CDN_MIDDLEWARE] Error:`, error);
    next();
  }
};

/**
 * 检查是否来自CDN的请求
 * @param {Object} req - 请求对象
 * @returns {boolean} 是否来自CDN
 */
function checkIfCdnRequest(req) {
  // 检查常见的CDN请求头
  const cdnHeaders = [
    'x-forwarded-for',
    'x-real-ip',
    'cf-connecting-ip', // Cloudflare
    'true-client-ip', // Akamai
    'x-cluster-client-ip' // AWS CloudFront
  ];
  
  for (const header of cdnHeaders) {
    if (req.headers[header.toLowerCase()]) {
      return true;
    }
  }
  
  return false;
}

/**
 * 设置CDN相关响应头
 * @param {Object} res - 响应对象
 */
function setCdnResponseHeaders(res) {
  // 设置缓存控制头，适用于CDN缓存
  res.setHeader('Cache-Control', 'public, max-age=3600'); // 1小时缓存
  
  // 设置CDN友好的响应头
  res.setHeader('Vary', 'Accept-Encoding'); // 告诉CDN根据Accept-Encoding缓存不同版本
  
  // 启用CDN压缩
  res.setHeader('Content-Encoding', 'gzip'); // 假设服务器支持gzip压缩
}

/**
 * 优化服务器响应
 * @param {Object} res - 响应对象
 */
function optimizeResponse(res) {
  // 重写send方法，优化响应
  const originalSend = res.send;
  res.send = function(body) {
    // 确保响应头已设置
    if (!this.getHeader('Content-Type')) {
      this.setHeader('Content-Type', 'application/json; charset=utf-8');
    }
    
    // 优化JSON响应
    if (typeof body === 'object') {
      body = JSON.stringify(body);
      this.setHeader('Content-Length', Buffer.byteLength(body));
    }
    
    return originalSend.call(this, body);
  };
  
  // 重写json方法，优化JSON响应
  const originalJson = res.json;
  res.json = function(body) {
    // 添加响应时间头
    this.setHeader('X-Response-Time', `${Date.now() - this._startTime}ms`);
    
    return originalJson.call(this, body);
  };
}

/**
 * 设置真实客户端IP（考虑CDN转发）
 * @param {Object} req - 请求对象
 */
function setRealClientIp(req) {
  // 尝试从各种CDN转发头中获取真实IP
  const realIpHeaders = [
    'x-forwarded-for',
    'x-real-ip',
    'cf-connecting-ip', // Cloudflare
    'true-client-ip', // Akamai
    'x-cluster-client-ip' // AWS CloudFront
  ];
  
  for (const header of realIpHeaders) {
    const headerValue = req.headers[header.toLowerCase()];
    if (headerValue) {
      // 对于x-forwarded-for，可能包含多个IP，取第一个
      const realIp = headerValue.split(',')[0].trim();
      req.clientIp = realIp;
      console.log(`[CDN] Real client IP: ${realIp} (from ${header})`);
      return;
    }
  }
  
  // 如果没有CDN转发头，使用请求的IP
  req.clientIp = req.ip;
}

module.exports = cdnMiddleware;