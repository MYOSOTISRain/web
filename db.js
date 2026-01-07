const sqlite3 = require('sqlite3').verbose();
const path = require('path');

// 连接数据库
const db = new sqlite3.Database(path.join(__dirname, 'treehole.db'), (err) => {
  if (err) {
    console.error('数据库连接失败:', err.message);
  } else {
    console.log('数据库连接成功');
    // 创建表（增加likes字段）
    db.run(`CREATE TABLE IF NOT EXISTS messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nickname TEXT NOT NULL,
      content TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      likes INTEGER DEFAULT 0
    )`, (createErr) => {
      if (!createErr) {
        // 检查是否已有数据，没有则插入测试数据
        db.get(`SELECT COUNT(*) as count FROM messages`, (countErr, row) => {
          if (!countErr && row.count === 0) {
            // 插入测试留言（带不同点赞数）
            const testMessages = [
              ['小太阳', '今天的天气真不错！', 12],
              ['匿名用户', '希望明天考试顺利🙏', 8],
              ['追梦人', '坚持就是胜利，加油！', 25],
              ['晚风', '分享一首好听的歌🎵', 18],
              ['星辰', '树洞真好用，终于有地方说心里话了', 36]
            ];
            
            // 批量插入
            const stmt = db.prepare(`INSERT INTO messages (nickname, content, likes) VALUES (?, ?, ?)`);
            testMessages.forEach(msg => {
              stmt.run(msg);
            });
            stmt.finalize(() => {
              console.log('测试留言初始化完成');
            });
          }
        });
      }
    });
  }
});

// 新增：更新点赞数
function updateLikes(id, callback) {
  db.run(`UPDATE messages SET likes = likes + 1 WHERE id = ?`, [id], function(err) {
    if (err) {
      callback(err);
    } else {
      callback(null, this.changes);
    }
  });
}

// 获取所有留言
function getAllMessages(callback) {
  db.all(`SELECT * FROM messages ORDER BY created_at DESC`, callback);
}

// 添加新留言
function addMessage(nickname, content, callback) {
  db.run(`INSERT INTO messages (nickname, content) VALUES (?, ?)`, [nickname, content], function(err) {
    if (err) {
      callback(err);
    } else {
      callback(null, this.lastID);
    }
  });
}

module.exports = {
  getAllMessages,
  addMessage,
  updateLikes  // 导出点赞更新函数
};