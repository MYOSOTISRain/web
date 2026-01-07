// 学号前缀（与后端保持一致）
const STUDENT_ID = '239210111';
const API_BASE = `/${STUDENT_ID}/api/messages`;

// DOM元素
const nicknameInput = document.getElementById('nickname');
const contentInput = document.getElementById('content');
const submitBtn = document.getElementById('submit-btn');
const errorTip = document.getElementById('error-tip');
const messagesList = document.getElementById('messages-list');

// 页面加载时获取所有留言
document.addEventListener('DOMContentLoaded', () => {
  loadMessages();
  
  // 绑定提交事件
  submitBtn.addEventListener('click', submitMessage);
});

// 加载所有留言
function loadMessages() {
  fetch(API_BASE)
    .then(response => response.json())
    .then(messages => {
      renderMessages(messages);
    })
    .catch(error => {
      console.error('加载留言失败:', error);
      showError('加载留言失败，请刷新页面重试');
    });
}

// 渲染留言列表
function renderMessages(messages) {
  if (messages.length === 0) {
    messagesList.innerHTML = '<div class="empty-tip">暂无留言，快来成为第一个留言的人吧！</div>';
    return;
  }

  let html = '';
  messages.forEach(message => {
    // 格式化时间
    const time = new Date(message.created_at).toLocaleString();
    
    html += `
      <div class="message-item" data-id="${message.id}">
        <div class="message-header">
          <span class="nickname">${message.nickname}</span>
          <span class="time">${time}</span>
        </div>
        <div class="message-content">${message.content}</div>
        <div class="like-btn" onclick="likeMessage(${message.id})">
          <span>👍</span>
          <span class="like-count">${message.likes || 0}</span>
        </div>
      </div>
    `;
  });
  
  messagesList.innerHTML = html;
}

// 提交留言
function submitMessage() {
  const nickname = nicknameInput.value.trim();
  const content = contentInput.value.trim();
  
  // 输入校验
  if (!nickname || !content) {
    showError('昵称和留言内容不能为空！');
    return;
  }
  
  // 隐藏错误提示
  hideError();
  
  // 发送请求
  fetch(API_BASE, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ nickname, content })
  })
  .then(response => response.json())
  .then(data => {
    if (data.success) {
      // 清空输入框
      nicknameInput.value = '';
      contentInput.value = '';
      // 重新加载留言
      loadMessages();
    } else {
      showError(data.error || '发布失败，请重试');
    }
  })
  .catch(error => {
    console.error('发布留言失败:', error);
    showError('发布失败，请检查网络连接');
  });
}

// 点赞功能
function likeMessage(id) {
  fetch(`${API_BASE}/${id}/like`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    }
  })
  .then(response => response.json())
  .then(data => {
    if (data.success) {
      // 更新点赞数（无需刷新页面）
      const likeCountEl = document.querySelector(`.message-item[data-id="${id}"] .like-count`);
      likeCountEl.textContent = data.likes;
    } else {
      alert(data.error || '点赞失败，请重试');
    }
  })
  .catch(error => {
    console.error('点赞失败:', error);
    alert('点赞失败，请检查网络连接');
  });
}

// 显示错误提示
function showError(text) {
  errorTip.textContent = text;
  errorTip.style.display = 'block';
  
  // 3秒后自动隐藏
  setTimeout(() => {
    hideError();
  }, 3000);
}

// 隐藏错误提示
function hideError() {
  errorTip.textContent = '';
  errorTip.style.display = 'none';
}