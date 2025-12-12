// 测试配置文件
const chai = require('chai');
const chaiHttp = require('chai-http');
const app = require('../src/index');

// 配置Chai
chai.use(chaiHttp);
chai.should();
chai.expect;

// 全局变量
let adminToken = '';
let bankToken = '';
let enterpriseToken = '';

// 测试用文件路径
const testFiles = {
  purchaseOrder: './tests/fixtures/test-purchase-order.pdf',
  logisticsVoucher: './tests/fixtures/test-logistics-voucher.jpg',
  invoice: './tests/fixtures/test-invoice.json'
};

module.exports = {
  chai,
  app,
  adminToken,
  bankToken,
  enterpriseToken,
  testFiles,
  setAdminToken: (token) => { adminToken = token; },
  setBankToken: (token) => { bankToken = token; },
  setEnterpriseToken: (token) => { enterpriseToken = token; }
};
