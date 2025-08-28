const mongoose = require('mongoose');
const User = require('../models/User');
require('dotenv').config();

const checkUsers = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('数据库连接成功');

    const users = await User.find({});
    console.log('数据库中的用户:');
    users.forEach(user => {
      console.log(`- 用户名: ${user.username}, 邮箱: ${user.email}, 角色: ${user.role}, 激活状态: ${user.isActive}`);
    });

    // 尝试验证admin密码
    const admin = await User.findOne({ username: 'admin' });
    if (admin) {
      console.log('\nAdmin用户详情:');
      console.log('用户名:', admin.username);
      console.log('邮箱:', admin.email);
      console.log('密码哈希:', admin.password.substring(0, 20) + '...');
      
      // 测试密码
      const isValid = await admin.comparePassword('admin123456');
      console.log('密码验证结果:', isValid);
    }

  } catch (error) {
    console.error('检查用户失败:', error.message);
  } finally {
    await mongoose.connection.close();
  }
};

checkUsers();