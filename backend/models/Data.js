const mongoose = require('mongoose');

const dataSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, '姓名不能为空'],
    trim: true,
    maxlength: [50, '姓名不能超过50个字符']
  },
  phone: {
    type: String,
    required: [true, '电话号码不能为空'],
    trim: true,
    validate: {
      validator: function(v) {
        return /^1[3-9]\d{9}$/.test(v);
      },
      message: '请输入有效的手机号码'
    }
  },
  amount: {
    type: Number,
    required: [true, '金额不能为空'],
    min: [0, '金额不能为负数']
  },
  isRepaid: {
    type: Boolean,
    required: true,
    default: false
  }
}, {
  timestamps: true
});

dataSchema.index({ name: 1 });
dataSchema.index({ phone: 1 });
dataSchema.index({ isRepaid: 1 });

module.exports = mongoose.model('Data', dataSchema);