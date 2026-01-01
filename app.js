// ============================================
// Mesh Gradient 图片边框生成器
// ============================================

// 预设主题配置 - 惊艳的mesh gradient色彩
const presets = {
    sunset: {
        colors: ['#FF3CAC', '#FF9671', '#FFC75F', '#F9F871'],
        name: '日落'
    },
    ocean: {
        colors: ['#00C9FF', '#92FE9D', '#00D9F5', '#A8EDEA'],
        name: '海洋'
    },
    aurora: {
        colors: ['#667EEA', '#764BA2', '#F093FB', '#43E97B'],
        name: '极光'
    },
    candy: {
        colors: ['#FA709A', '#FEE140', '#A8EDEA', '#FED6E3'],
        name: '糖果'
    },
    forest: {
        colors: ['#11998E', '#38EF7D', '#C6FFDD', '#FBD786'],
        name: '森林'
    },
    neon: {
        colors: ['#F857A6', '#FF5858', '#00D2FF', '#3A7BD5'],
        name: '霓虹'
    },
    galaxy: {
        colors: ['#0F2027', '#9D50BB', '#6E48AA', '#43CEA2'],
        name: '银河'
    },
    fire: {
        colors: ['#F12711', '#F5AF19', '#FF416C', '#FF4B2B'],
        name: '烈焰'
    }
};

// DOM 元素
const elements = {
    uploadArea: document.getElementById('uploadArea'),
    imageInput: document.getElementById('imageInput'),
    previewImage: document.getElementById('previewImage'),
    placeholder: document.getElementById('placeholder'),
    frameWrapper: document.getElementById('frameWrapper'),
    meshGradient: document.getElementById('meshGradient'),
    imageContainer: document.getElementById('imageContainer'),
    imageDimensions: document.getElementById('imageDimensions'),
    exportCanvas: document.getElementById('exportCanvas'),
    exportBtn: document.getElementById('exportBtn'),

    // 控制元素
    borderWidth: document.getElementById('borderWidth'),
    borderWidthValue: document.getElementById('borderWidthValue'),
    borderRadius: document.getElementById('borderRadius'),
    borderRadiusValue: document.getElementById('borderRadiusValue'),
    animationSpeed: document.getElementById('animationSpeed'),

    // 颜色输入
    color1: document.getElementById('color1'),
    color2: document.getElementById('color2'),
    color3: document.getElementById('color3'),
    color4: document.getElementById('color4'),

    // 导出设置
    exportFormat: document.getElementById('exportFormat'),
    exportQuality: document.getElementById('exportQuality'),

    // 预设按钮
    presetBtns: document.querySelectorAll('.preset-btn')
};

// 当前状态
let currentImage = null;
let currentPreset = 'sunset';
let originalFileName = 'image'; // 原始文件名（不含扩展名）

// ============================================
// 初始化
// ============================================
function init() {
    setupEventListeners();
    applyPreset('sunset');
    updateMeshGradient();
}

// ============================================
// 事件监听器设置
// ============================================
function setupEventListeners() {
    // 文件选择 - label 的 for 属性会自动触发 input，无需手动绑定点击事件
    elements.imageInput.addEventListener('change', (e) => {
        console.log('文件选择事件触发', e.target.files);
        handleFileSelect(e);
    });

    // 上传区域拖拽事件
    elements.uploadArea.addEventListener('dragover', handleDragOver);
    elements.uploadArea.addEventListener('dragleave', handleDragLeave);
    elements.uploadArea.addEventListener('drop', handleDrop);

    // 预览区域也支持拖拽
    elements.frameWrapper.addEventListener('dragover', handlePreviewDragOver);
    elements.frameWrapper.addEventListener('dragleave', handlePreviewDragLeave);
    elements.frameWrapper.addEventListener('drop', handlePreviewDrop);

    // 全页面拖拽支持
    document.body.addEventListener('dragover', handleGlobalDragOver);
    document.body.addEventListener('dragleave', handleGlobalDragLeave);
    document.body.addEventListener('drop', handleGlobalDrop);

    // 阻止默认拖拽行为（防止浏览器打开图片）
    document.addEventListener('dragover', (e) => e.preventDefault());
    document.addEventListener('drop', (e) => e.preventDefault());

    // 预设按钮
    elements.presetBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const preset = btn.dataset.preset;
            setActivePreset(btn);
            applyPreset(preset);
        });
    });

    // 范围滑块
    elements.borderWidth.addEventListener('input', (e) => {
        elements.borderWidthValue.textContent = e.target.value;
        updateFrameStyle();
    });

    elements.borderRadius.addEventListener('input', (e) => {
        elements.borderRadiusValue.textContent = e.target.value;
        updateFrameStyle();
    });

    // 颜色选择器
    [elements.color1, elements.color2, elements.color3, elements.color4].forEach((input, index) => {
        input.addEventListener('input', () => {
            updateMeshGradient();
            clearActivePreset();
        });
    });

    // 导出按钮
    elements.exportBtn.addEventListener('click', exportImage);
}

// ============================================
// 文件处理
// ============================================
function handleFileSelect(e) {
    console.log('handleFileSelect 被调用');
    const file = e.target.files[0];
    console.log('选择的文件:', file);
    if (file) {
        loadImage(file);
    }
}

function handleDragOver(e) {
    e.preventDefault();
    e.stopPropagation();
    elements.uploadArea.classList.add('dragover');
}

function handleDragLeave(e) {
    e.preventDefault();
    e.stopPropagation();
    elements.uploadArea.classList.remove('dragover');
}

function handleDrop(e) {
    e.preventDefault();
    e.stopPropagation();
    elements.uploadArea.classList.remove('dragover');
    document.body.classList.remove('global-drag');

    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) {
        loadImage(file);
    } else if (file) {
        showToast('请上传图片文件！');
    }
}

// 预览区域拖拽处理
function handlePreviewDragOver(e) {
    e.preventDefault();
    e.stopPropagation();
    elements.frameWrapper.classList.add('drag-hover');
}

function handlePreviewDragLeave(e) {
    e.preventDefault();
    e.stopPropagation();
    elements.frameWrapper.classList.remove('drag-hover');
}

function handlePreviewDrop(e) {
    e.preventDefault();
    e.stopPropagation();
    elements.frameWrapper.classList.remove('drag-hover');
    document.body.classList.remove('global-drag');

    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) {
        loadImage(file);
    } else if (file) {
        showToast('请上传图片文件！');
    }
}

// 全页面拖拽处理
let dragCounter = 0;

function handleGlobalDragOver(e) {
    e.preventDefault();
    dragCounter++;
    if (dragCounter === 1) {
        document.body.classList.add('global-drag');
    }
}

function handleGlobalDragLeave(e) {
    e.preventDefault();
    dragCounter--;
    if (dragCounter === 0) {
        document.body.classList.remove('global-drag');
    }
}

function handleGlobalDrop(e) {
    e.preventDefault();
    dragCounter = 0;
    document.body.classList.remove('global-drag');

    // 如果不是特定区域的拖放，也处理图片
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) {
        loadImage(file);
    }
}

function loadImage(file) {
    console.log('loadImage 被调用，文件:', file.name, file.type, file.size);

    // 保存原始文件名（去掉扩展名）
    originalFileName = file.name.replace(/\.[^/.]+$/, '') || 'image';
    console.log('保存原始文件名:', originalFileName);

    const reader = new FileReader();

    reader.onload = (e) => {
        console.log('FileReader 加载完成');
        const img = new Image();
        img.onload = () => {
            console.log('图片加载完成，尺寸:', img.width, 'x', img.height);
            currentImage = img;
            elements.previewImage.src = e.target.result;
            elements.previewImage.style.display = 'block';
            elements.placeholder.style.display = 'none';
            elements.imageDimensions.textContent = `图片尺寸: ${img.width} × ${img.height} px`;
            showToast('图片加载成功！');
        };
        img.onerror = (err) => {
            console.error('图片加载失败:', err);
            showToast('图片加载失败！');
        };
        img.src = e.target.result;
    };

    reader.onerror = (err) => {
        console.error('FileReader 错误:', err);
        showToast('文件读取失败！');
    };

    reader.readAsDataURL(file);
}

// ============================================
// 预设主题
// ============================================
function applyPreset(presetName) {
    const preset = presets[presetName];
    if (preset) {
        currentPreset = presetName;
        elements.color1.value = preset.colors[0];
        elements.color2.value = preset.colors[1];
        elements.color3.value = preset.colors[2];
        elements.color4.value = preset.colors[3];
        updateMeshGradient();
    }
}

function setActivePreset(activeBtn) {
    elements.presetBtns.forEach(btn => btn.classList.remove('active'));
    activeBtn.classList.add('active');
}

function clearActivePreset() {
    elements.presetBtns.forEach(btn => btn.classList.remove('active'));
}

// ============================================
// 样式更新
// ============================================
function updateMeshGradient() {
    const colors = [
        elements.color1.value,
        elements.color2.value,
        elements.color3.value,
        elements.color4.value
    ];

    elements.meshGradient.style.setProperty('--mesh-color1', colors[0]);
    elements.meshGradient.style.setProperty('--mesh-color2', colors[1]);
    elements.meshGradient.style.setProperty('--mesh-color3', colors[2]);
    elements.meshGradient.style.setProperty('--mesh-color4', colors[3]);
}

function updateFrameStyle() {
    const padding = elements.borderWidth.value + 'px';
    const radius = elements.borderRadius.value + 'px';

    elements.frameWrapper.style.padding = padding;
    elements.frameWrapper.style.borderRadius = radius;
    elements.imageContainer.style.borderRadius = Math.max(0, elements.borderRadius.value - 10) + 'px';
}

// ============================================
// 图片导出
// ============================================
async function exportImage() {
    if (!currentImage) {
        showToast('请先上传图片！');
        return;
    }

    elements.exportBtn.classList.add('loading');

    try {
        await new Promise(resolve => setTimeout(resolve, 100));

        const canvas = elements.exportCanvas;
        const ctx = canvas.getContext('2d');

        const borderWidth = parseInt(elements.borderWidth.value);
        const borderRadius = parseInt(elements.borderRadius.value);
        const innerRadius = Math.max(0, borderRadius - 10);

        // 设置画布尺寸
        const imgWidth = currentImage.width;
        const imgHeight = currentImage.height;
        canvas.width = imgWidth + borderWidth * 2;
        canvas.height = imgHeight + borderWidth * 2;

        // 绘制 mesh gradient 背景
        drawMeshGradient(ctx, canvas.width, canvas.height, borderRadius);

        // 绘制内部图片区域（带圆角裁剪）
        ctx.save();
        roundRect(ctx, borderWidth, borderWidth, imgWidth, imgHeight, innerRadius);
        ctx.clip();
        ctx.drawImage(currentImage, borderWidth, borderWidth, imgWidth, imgHeight);
        ctx.restore();

        // 导出
        const format = elements.exportFormat.value;
        const quality = parseInt(elements.exportQuality.value) / 100;
        const mimeType = format === 'png' ? 'image/png' :
            format === 'jpeg' ? 'image/jpeg' : 'image/webp';

        const dataUrl = canvas.toDataURL(mimeType, quality);

        // 下载 - 使用原文件名 + _Framed 后缀
        const link = document.createElement('a');
        link.download = `${originalFileName}_Framed.${format}`;
        link.href = dataUrl;
        link.click();

        showToast('图片导出成功！');
    } catch (error) {
        console.error('导出失败:', error);
        showToast('导出失败，请重试');
    } finally {
        elements.exportBtn.classList.remove('loading');
    }
}

// 绘制 Mesh Gradient
function drawMeshGradient(ctx, width, height, radius) {
    const colors = [
        elements.color1.value,
        elements.color2.value,
        elements.color3.value,
        elements.color4.value
    ];

    // 创建圆角路径
    ctx.save();
    roundRect(ctx, 0, 0, width, height, radius);
    ctx.clip();

    // 填充基础背景色
    ctx.fillStyle = colors[0];
    ctx.fillRect(0, 0, width, height);

    // 绘制多个径向渐变层来模拟 mesh gradient
    const gradientConfigs = [
        { x: 0.4, y: 0.2, color: colors[0], size: 0.6 },
        { x: 0.8, y: 0.0, color: colors[1], size: 0.5 },
        { x: 0.0, y: 0.5, color: colors[2], size: 0.6 },
        { x: 0.8, y: 0.5, color: colors[3], size: 0.5 },
        { x: 0.0, y: 1.0, color: colors[0], size: 0.5 },
        { x: 0.8, y: 1.0, color: colors[1], size: 0.5 },
        { x: 0.0, y: 0.0, color: colors[2], size: 0.5 },
        { x: 0.5, y: 0.5, color: colors[3], size: 0.4 }
    ];

    gradientConfigs.forEach(config => {
        const gradient = ctx.createRadialGradient(
            config.x * width, config.y * height, 0,
            config.x * width, config.y * height, Math.max(width, height) * config.size
        );
        gradient.addColorStop(0, config.color);
        gradient.addColorStop(1, 'transparent');

        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, width, height);
    });

    ctx.restore();
}

// 绘制圆角矩形路径
function roundRect(ctx, x, y, width, height, radius) {
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + width - radius, y);
    ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
    ctx.lineTo(x + width, y + height - radius);
    ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
    ctx.lineTo(x + radius, y + height);
    ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.closePath();
}

// ============================================
// Toast 通知
// ============================================
function showToast(message) {
    // 移除现有的 toast
    const existingToast = document.querySelector('.toast');
    if (existingToast) {
        existingToast.remove();
    }

    // 创建新的 toast
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    document.body.appendChild(toast);

    // 显示动画
    requestAnimationFrame(() => {
        toast.classList.add('show');
    });

    // 3秒后隐藏
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 400);
    }, 3000);
}

// ============================================
// 启动应用
// ============================================
init();
