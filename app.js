const express = require('express');
const bodyParser = require('body-parser');
const path = require('path');
const db = require('./db');

const app = express();
const PORT = process.env.PORT || 3000;

// 替换为你的学号（选做要求）
const STUDENT_ID = '239210111'; 

// 中间件
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());
// 静态文件服务
app.use(`/${STUDENT_ID}/public`, express.static(path.join(__dirname, 'public')));

// 首页路由（使用学号前缀）
app.get(`/${STUDENT_ID}`, (req, res) => {
  res.sendFile(path.join(__dirname, 'views', 'index.html'));
});

// 获取所有留言
app.get(`/${STUDENT_ID}/api/messages`, (req, res) => {
  db.getAllMessages((err, messages) => {
    if (err) {
      res.status(500).json({ error: err.message });
    } else {
      res.json(messages);
    }
  });
});

// 添加留言
app.post(`/${STUDENT_ID}/api/messages`, (req, res) => {
  const { nickname, content } = req.body;
  if (!nickname || !content) {
    return res.status(400).json({ error: '昵称和内容不能为空' });
  }
  db.addMessage(nickname, content, (err, id) => {
    if (err) {
      res.status(500).json({ error: err.message });
    } else {
      res.json({ success: true, id });
    }
  });
});

// 新增：点赞接口
app.post(`/${STUDENT_ID}/api/messages/:id/like`, (req, res) => {
  const id = req.params.id;
  db.updateLikes(id, (err, changes) => {
    if (err) {
      res.status(500).json({ error: err.message });
    } else if (changes === 0) {
      res.status(404).json({ error: '留言不存在' });
    } else {
      // 更新后获取最新点赞数
      db.getAllMessages((err, messages) => {
        if (err) {
          res.status(500).json({ error: err.message });
        } else {
          const message = messages.find(m => m.id == id);
          res.json({ success: true, likes: message.likes });
        }
      });
    }
  });
});

// 启动服务
app.listen(PORT, () => {
  console.log(`服务器运行在 http://localhost:${PORT}/${STUDENT_ID}`);
});