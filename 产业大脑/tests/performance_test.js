import http from 'k6/http';
import { check, sleep } from 'k6';
import { Rate } from 'k6/metrics';

// 自定义指标
const errorRate = new Rate('errors');

// 测试配置
export const options = {
  vus: 100, // 并发用户数
  duration: '30s', // 测试持续时间
  thresholds: {
    'http_req_duration': ['p(95)<500'], // 95%的请求应在500ms内完成
    'errors': ['rate<0.1'], // 错误率应低于10%
    'vus': ['max>=100'], // 确保达到100个并发用户
  },
};

// 模拟用户行为
export default function () {
  let response;
  let token;

  // 1. 登录获取令牌
  response = http.post('http://localhost:3000/api/auth/login', {
    username: 'enterprise',
    password: 'enterprise123'
  });

  check(response, {
    '登录成功': (r) => r.status === 200,
    '包含令牌': (r) => r.json('token') !== undefined,
  }) || errorRate.add(1);

  if (response.status === 200) {
    token = response.json('token');
  }

  // 2. 上传采购订单
  if (token) {
    response = http.post('http://localhost:3000/api/upload/purchase-order', {
      file: 'test_purchase_order.pdf',
      filename: 'test_purchase_order.pdf',
      contentType: 'application/pdf'
    }, {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });

    check(response, {
      '采购订单上传成功': (r) => r.status === 200,
    }) || errorRate.add(1);
  }

  // 3. 查询数据
  if (token) {
    response = http.get('http://localhost:3000/api/financing/applications', {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });

    check(response, {
      '查询融资申请成功': (r) => r.status === 200,
    }) || errorRate.add(1);
  }

  // 模拟用户思考时间
  sleep(Math.random() * 2);
}