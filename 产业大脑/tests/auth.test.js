const { chai, app, setAdminToken, setBankToken, setEnterpriseToken } = require('./testConfig');

describe('认证接口测试', () => {
  // 测试登录功能
  describe('POST /api/auth/login', () => {
    it('管理员登录应该返回有效的JWT令牌', (done) => {
      chai.request(app)
        .post('/api/auth/login')
        .send({ username: 'admin', password: 'admin123' })
        .end((err, res) => {
          res.should.have.status(200);
          res.body.should.be.a('object');
          res.body.should.have.property('token');
          res.body.should.have.property('refreshToken');
          res.body.should.have.property('user');
          res.body.user.should.have.property('role').eql('admin');
          setAdminToken(res.body.token);
          done();
        });
    });

    it('银行登录应该返回有效的JWT令牌', (done) => {
      chai.request(app)
        .post('/api/auth/login')
        .send({ username: 'bank', password: 'bank123' })
        .end((err, res) => {
          res.should.have.status(200);
          res.body.should.be.a('object');
          res.body.should.have.property('token');
          res.body.should.have.property('refreshToken');
          res.body.user.should.have.property('role').eql('bank');
          setBankToken(res.body.token);
          done();
        });
    });

    it('企业登录应该返回有效的JWT令牌', (done) => {
      chai.request(app)
        .post('/api/auth/login')
        .send({ username: 'enterprise', password: 'enterprise123' })
        .end((err, res) => {
          res.should.have.status(200);
          res.body.should.be.a('object');
          res.body.should.have.property('token');
          res.body.should.have.property('refreshToken');
          res.body.user.should.have.property('role').eql('enterprise');
          setEnterpriseToken(res.body.token);
          done();
        });
    });

    it('无效的用户名密码应该返回401错误', (done) => {
      chai.request(app)
        .post('/api/auth/login')
        .send({ username: 'invalid', password: 'invalid' })
        .end((err, res) => {
          res.should.have.status(401);
          res.body.should.be.a('object');
          res.body.should.have.property('success').eql(false);
          res.body.should.have.property('message');
          done();
        });
    });
  });

  // 测试刷新令牌功能
  describe('POST /api/auth/refresh', () => {
    it('应该使用有效刷新令牌获取新的访问令牌', (done) => {
      // 先获取一个刷新令牌
      chai.request(app)
        .post('/api/auth/login')
        .send({ username: 'admin', password: 'admin123' })
        .end((err, res) => {
          const refreshToken = res.body.refreshToken;
          
          // 使用刷新令牌获取新的访问令牌
          chai.request(app)
            .post('/api/auth/refresh')
            .send({ refreshToken })
            .end((err, res) => {
              res.should.have.status(200);
              res.body.should.have.property('token');
              done();
            });
        });
    });
  });

  // 测试登出功能
  describe('POST /api/auth/logout', () => {
    it('应该成功登出并使令牌失效', (done) => {
      chai.request(app)
        .post('/api/auth/logout')
        .send({ refreshToken: 'test-refresh-token' })
        .end((err, res) => {
          res.should.have.status(200);
          res.body.should.have.property('message').eql('登出成功');
          done();
        });
    });
  });
});
