const mongoose = require('mongoose');
const User = require('../models/User');
require('dotenv').config();

const resetAdminPassword = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('数据库连接成功');

    const admin = await User.findOne({ username: 'admin' });
    if (!admin) {
      console.log('未找到admin用户');
      return;
    }

    // 直接设置新密码，让模型的pre save钩子处理哈希
    admin.password = 'admin123456';
    await admin.save();

    console.log('Admin密码重置成功');
    console.log('用户名: admin');
    console.log('新密码: admin123456');

    // 验证新密码
    const isValid = await admin.comparePassword('admin123456');
    console.log('密码验证结果:', isValid);

  } catch (error) {
    console.error('重置密码失败:', error.message);
  } finally {
    await mongoose.connection.close();
  }
};

resetAdminPassword();