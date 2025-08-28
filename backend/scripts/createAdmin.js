const mongoose = require('mongoose');
const User = require('../models/User');
require('dotenv').config();

const createDefaultAdmin = async () => {
  try {
    // 连接数据库
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('数据库连接成功');

    // 检查是否已存在管理员账户
    const existingAdmin = await User.findOne({ role: 'admin' });
    if (existingAdmin) {
      console.log('管理员账户已存在:', existingAdmin.username);
      process.exit(0);
    }

    // 创建默认管理员账户
    const defaultAdmin = new User({
      username: 'admin',
      email: 'admin@example.com',
      password: 'admin123456',
      role: 'admin'
    });

    await defaultAdmin.save();
    console.log('默认管理员账户创建成功！');
    console.log('用户名: admin');
    console.log('邮箱: admin@example.com');
    console.log('密码: admin123456');
    console.log('');
    console.log('⚠️  请登录后立即修改默认密码和邮箱！');

  } catch (error) {
    console.error('创建管理员账户失败:', error.message);
  } finally {
    await mongoose.connection.close();
    console.log('数据库连接已关闭');
  }
};

createDefaultAdmin();