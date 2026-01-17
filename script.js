// DOM 元素
const formElements = {
    name: document.getElementById('name'),
    title: document.getElementById('title'),
    company: document.getElementById('company'),
    bio: document.getElementById('bio'),
    email: document.getElementById('email'),
    phone: document.getElementById('phone')
};

const displayElements = {
    name: document.getElementById('displayName'),
    title: document.getElementById('displayTitle'),
    company: document.getElementById('displayCompany'),
    bio: document.getElementById('displayBio'),
    email: document.getElementById('displayEmail'),
    phone: document.getElementById('displayPhone'),
    emailItem: document.getElementById('displayEmailItem'),
    phoneItem: document.getElementById('displayPhoneItem')
};

const cardPreview = document.getElementById('cardPreview');
const templateButtons = document.querySelectorAll('.template-btn');
const saveBtn = document.getElementById('saveBtn');
const downloadBtn = document.getElementById('downloadBtn');
const toast = document.getElementById('toast');

// 当前选择的模板
let currentTemplate = 'template1';

// 初始化
function init() {
    // 加载保存的数据
    loadUserData();

    // 绑定输入事件监听器 - 实时预览
    Object.keys(formElements).forEach(key => {
        formElements[key].addEventListener('input', updateCard);
    });

    // 绑定模板切换事件
    templateButtons.forEach(btn => {
        btn.addEventListener('click', () => switchTemplate(btn.dataset.template));
    });

    // 绑定保存按钮
    saveBtn.addEventListener('click', saveUserData);

    // 绑定下载按钮
    downloadBtn.addEventListener('click', downloadCard);

    // 初始化卡片显示
    updateCard();
}

// 更新卡片显示
function updateCard() {
    // 更新文本内容
    displayElements.name.textContent = formElements.name.value || '您的姓名';
    displayElements.title.textContent = formElements.title.value || '您的职位';
    displayElements.company.textContent = formElements.company.value || '公司名称';
    displayElements.bio.textContent = formElements.bio.value || '这里是个人简介,展示您的专业背景和特长...';

    // 邮箱和电话始终显示,如果没有填写则显示默认值
    displayElements.email.textContent = formElements.email.value || 'your.email@example.com';
    displayElements.phone.textContent = formElements.phone.value || '+86 138 0000 0000';

    // 始终显示联系信息项
    displayElements.emailItem.style.display = 'flex';
    displayElements.phoneItem.style.display = 'flex';
}

// 切换模板
function switchTemplate(templateName) {
    currentTemplate = templateName;

    // 移除所有模板类
    cardPreview.classList.remove('template1', 'template2', 'template3');

    // 添加新模板类
    cardPreview.classList.add(templateName);

    // 更新按钮状态
    templateButtons.forEach(btn => {
        if (btn.dataset.template === templateName) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });

    // 保存模板选择
    localStorage.setItem('cardTemplate', templateName);
}

// 保存用户数据到本地存储
function saveUserData() {
    const userData = {
        name: formElements.name.value,
        title: formElements.title.value,
        company: formElements.company.value,
        bio: formElements.bio.value,
        email: formElements.email.value,
        phone: formElements.phone.value,
        template: currentTemplate
    };

    try {
        localStorage.setItem('cardUserData', JSON.stringify(userData));
        showToast('✅ 信息已保存成功!');
    } catch (error) {
        showToast('❌ 保存失败,请重试');
        console.error('Save error:', error);
    }
}

// 从本地存储加载用户数据
function loadUserData() {
    try {
        // 加载用户输入的数据
        const savedData = localStorage.getItem('cardUserData');
        if (savedData) {
            const userData = JSON.parse(savedData);

            // 填充表单
            formElements.name.value = userData.name || '';
            formElements.title.value = userData.title || '';
            formElements.company.value = userData.company || '';
            formElements.bio.value = userData.bio || '';
            formElements.email.value = userData.email || '';
            formElements.phone.value = userData.phone || '';

            // 切换到保存的模板
            if (userData.template) {
                switchTemplate(userData.template);
            }
        }

        // 加载模板选择(如果没有保存的用户数据)
        const savedTemplate = localStorage.getItem('cardTemplate');
        if (savedTemplate && !localStorage.getItem('cardUserData')) {
            switchTemplate(savedTemplate);
        }
    } catch (error) {
        console.error('Load error:', error);
    }
}

// 下载卡片为PNG图片
async function downloadCard() {
    // 检查是否填写了必填字段
    if (!formElements.name.value || !formElements.title.value || !formElements.bio.value) {
        showToast('⚠️ 请先填写姓名、职位和个人简介');
        return;
    }

    try {
        // 显示加载状态
        downloadBtn.classList.add('loading');
        downloadBtn.disabled = true;
        downloadBtn.innerHTML = '<span class="icon">⏳</span> 正在生成...';

        // 等待一下以确保UI更新
        await new Promise(resolve => setTimeout(resolve, 100));

        // 使用 html2canvas 生成图片,使用高scale确保清晰度
        const canvas = await html2canvas(cardPreview, {
            scale: 3, // 提高清晰度
            useCORS: true,
            allowTaint: true,
            backgroundColor: null, // 使用卡片的背景色
            logging: false
        });

        // 转换为blob
        canvas.toBlob((blob) => {
            // 创建下载链接
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.download = `${formElements.name.value || '个人介绍'}_卡片_${Date.now()}.png`;
            link.href = url;
            link.click();

            // 清理
            URL.revokeObjectURL(url);

            // 恢复按钮状态
            downloadBtn.classList.remove('loading');
            downloadBtn.disabled = false;
            downloadBtn.innerHTML = '<span class="icon">⬇️</span> 下载卡片 (PNG)';

            showToast('🎉 卡片下载成功!');
        }, 'image/png', 1.0);

    } catch (error) {
        console.error('Download error:', error);

        // 恢复按钮状态
        downloadBtn.classList.remove('loading');
        downloadBtn.disabled = false;
        downloadBtn.innerHTML = '<span class="icon">⬇️</span> 下载卡片 (PNG)';

        showToast('❌ 下载失败,请重试');
    }
}

// 显示提示消息
function showToast(message) {
    toast.textContent = message;
    toast.classList.add('show');

    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

// 页面加载完成后初始化
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}
