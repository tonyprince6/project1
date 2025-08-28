const express = require('express');
const multer = require('multer');
const xlsx = require('xlsx');
const { body, validationResult, query } = require('express-validator');
const path = require('path');
const fs = require('fs');
const Data = require('../models/Data');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();

router.use(authMiddleware);

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + '-' + file.originalname);
  }
});

const upload = multer({
  storage: storage,
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (ext !== '.xlsx' && ext !== '.xls') {
      return cb(new Error('只支持Excel文件'));
    }
    cb(null, true);
  }
});

router.get('/data', [
  query('page').optional().isInt({ min: 1 }).withMessage('页码必须是正整数'),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('每页数量必须在1-100之间'),
  query('search').optional().isString().withMessage('搜索关键字必须是字符串'),
  query('isRepaid').optional().custom((value) => {
    if (value === '' || value === undefined || value === null || value === 'true' || value === 'false') {
      return true;
    }
    throw new Error('还款状态参数无效');
  }),
  query('minAmount').optional().custom((value) => {
    if (value === '' || value === undefined || value === null || (!isNaN(value) && parseFloat(value) >= 0)) {
      return true;
    }
    throw new Error('最小金额必须是非负数');
  }),
  query('maxAmount').optional().custom((value) => {
    if (value === '' || value === undefined || value === null || (!isNaN(value) && parseFloat(value) >= 0)) {
      return true;
    }
    throw new Error('最大金额必须是非负数');
  })
], async (req, res) => {
  try {
    console.log('接收到的查询参数:', req.query);
    
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      console.log('参数验证错误:', errors.array());
      return res.status(400).json({
        success: false,
        message: '参数验证失败',
        errors: errors.array()
      });
    }

    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const search = req.query.search || '';
    const isRepaid = req.query.isRepaid;
    const minAmount = req.query.minAmount;
    const maxAmount = req.query.maxAmount;
    const skip = (page - 1) * limit;

    let filter = {};

    if (search) {
      filter.$or = [
        { name: new RegExp(search, 'i') },
        { phone: new RegExp(search, 'i') }
      ];
    }

    if (isRepaid !== undefined && isRepaid !== '') {
      filter.isRepaid = isRepaid === 'true';
    }

    // 金额范围筛选
    if (minAmount || maxAmount) {
      filter.amount = {};
      if (minAmount && minAmount !== '') {
        const min = parseFloat(minAmount);
        if (!isNaN(min) && min >= 0) {
          filter.amount.$gte = min;
        }
      }
      if (maxAmount && maxAmount !== '') {
        const max = parseFloat(maxAmount);
        if (!isNaN(max) && max >= 0) {
          filter.amount.$lte = max;
        }
      }
      // 如果没有有效的金额条件，则移除金额筛选
      if (Object.keys(filter.amount).length === 0) {
        delete filter.amount;
      }
    }

    console.log('最终的筛选条件:', JSON.stringify(filter, null, 2));

    const total = await Data.countDocuments(filter);
    const data = await Data.find(filter)
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      data: {
        items: data,
        pagination: {
          current: page,
          pageSize: limit,
          total: total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: '获取数据失败',
      error: error.message
    });
  }
});

router.post('/data', [
  body('name').notEmpty().withMessage('姓名不能为空').trim().isLength({ max: 50 }).withMessage('姓名不能超过50个字符'),
  body('phone').notEmpty().withMessage('电话号码不能为空').matches(/^1[3-9]\d{9}$/).withMessage('请输入有效的手机号码'),
  body('amount').isNumeric().withMessage('金额必须是数字').isFloat({ min: 0 }).withMessage('金额不能为负数'),
  body('isRepaid').isBoolean().withMessage('还款状态必须是布尔值')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: '数据验证失败',
        errors: errors.array()
      });
    }

    const { name, phone, amount, isRepaid } = req.body;

    const existingData = await Data.findOne({ phone });
    if (existingData) {
      return res.status(400).json({
        success: false,
        message: '该手机号已存在'
      });
    }

    const newData = new Data({
      name,
      phone,
      amount: parseFloat(amount),
      isRepaid
    });

    await newData.save();

    res.status(201).json({
      success: true,
      message: '数据添加成功',
      data: newData
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: '添加数据失败',
      error: error.message
    });
  }
});

router.put('/data/:id', [
  body('name').notEmpty().withMessage('姓名不能为空').trim().isLength({ max: 50 }).withMessage('姓名不能超过50个字符'),
  body('phone').notEmpty().withMessage('电话号码不能为空').matches(/^1[3-9]\d{9}$/).withMessage('请输入有效的手机号码'),
  body('amount').isNumeric().withMessage('金额必须是数字').isFloat({ min: 0 }).withMessage('金额不能为负数'),
  body('isRepaid').isBoolean().withMessage('还款状态必须是布尔值')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: '数据验证失败',
        errors: errors.array()
      });
    }

    const { id } = req.params;
    const { name, phone, amount, isRepaid } = req.body;

    const existingData = await Data.findOne({ phone, _id: { $ne: id } });
    if (existingData) {
      return res.status(400).json({
        success: false,
        message: '该手机号已被其他记录使用'
      });
    }

    const updatedData = await Data.findByIdAndUpdate(
      id,
      {
        name,
        phone,
        amount: parseFloat(amount),
        isRepaid
      },
      { new: true, runValidators: true }
    );

    if (!updatedData) {
      return res.status(404).json({
        success: false,
        message: '数据不存在'
      });
    }

    res.json({
      success: true,
      message: '数据更新成功',
      data: updatedData
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: '更新数据失败',
      error: error.message
    });
  }
});

router.delete('/data/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const deletedData = await Data.findByIdAndDelete(id);

    if (!deletedData) {
      return res.status(404).json({
        success: false,
        message: '数据不存在'
      });
    }

    res.json({
      success: true,
      message: '数据删除成功'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: '删除数据失败',
      error: error.message
    });
  }
});

router.post('/uploadExcel', upload.single('excel'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: '请选择Excel文件'
      });
    }

    const filePath = req.file.path;
    const workbook = xlsx.readFile(filePath);
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];
    const data = xlsx.utils.sheet_to_json(worksheet);

    if (data.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Excel文件没有数据'
      });
    }

    const validData = [];
    const errors = [];

    for (let i = 0; i < data.length; i++) {
      const row = data[i];
      const rowNum = i + 2;

      if (!row['姓名'] || !row['电话'] || row['金额'] === undefined) {
        errors.push(`第${rowNum}行: 姓名、电话、金额不能为空`);
        continue;
      }

      if (!/^1[3-9]\d{9}$/.test(row['电话'])) {
        errors.push(`第${rowNum}行: 手机号格式不正确`);
        continue;
      }

      if (isNaN(row['金额']) || parseFloat(row['金额']) < 0) {
        errors.push(`第${rowNum}行: 金额必须是非负数字`);
        continue;
      }

      const existingData = await Data.findOne({ phone: row['电话'] });
      if (existingData) {
        errors.push(`第${rowNum}行: 手机号${row['电话']}已存在`);
        continue;
      }

      validData.push({
        name: row['姓名'].toString().trim(),
        phone: row['电话'].toString().trim(),
        amount: parseFloat(row['金额']),
        isRepaid: row['是否还款'] === '是' || row['是否还款'] === true || row['是否还款'] === '已还款'
      });
    }

    if (validData.length === 0) {
      return res.status(400).json({
        success: false,
        message: '没有有效的数据可以导入',
        errors: errors
      });
    }

    const insertedData = await Data.insertMany(validData);

    fs.unlinkSync(filePath);

    res.json({
      success: true,
      message: `成功导入${insertedData.length}条数据`,
      data: {
        imported: insertedData.length,
        errors: errors
      }
    });
  } catch (error) {
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }

    res.status(500).json({
      success: false,
      message: '导入失败',
      error: error.message
    });
  }
});

router.get('/exportExcel', async (req, res) => {
  try {
    const data = await Data.find({}).sort({ createdAt: -1 });

    const excelData = data.map(item => ({
      '姓名': item.name,
      '电话': item.phone,
      '金额': item.amount,
      '是否还款': item.isRepaid ? '是' : '否',
      '创建时间': new Date(item.createdAt).toLocaleString('zh-CN')
    }));

    const workbook = xlsx.utils.book_new();
    const worksheet = xlsx.utils.json_to_sheet(excelData);

    const columnWidths = [
      { wch: 15 },
      { wch: 15 },
      { wch: 10 },
      { wch: 10 },
      { wch: 20 }
    ];
    worksheet['!cols'] = columnWidths;

    xlsx.utils.book_append_sheet(workbook, worksheet, '数据列表');

    const fileName = `数据导出_${new Date().toISOString().slice(0, 10)}.xlsx`;
    const filePath = path.join(__dirname, '../uploads', fileName);

    xlsx.writeFile(workbook, filePath);

    res.download(filePath, fileName, (err) => {
      if (err) {
        console.error('文件下载错误:', err);
      }
      
      setTimeout(() => {
        if (fs.existsSync(filePath)) {
          fs.unlinkSync(filePath);
        }
      }, 5000);
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: '导出失败',
      error: error.message
    });
  }
});

module.exports = router;