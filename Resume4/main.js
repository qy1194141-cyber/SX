// 确保 js-yaml 库已加载
let jsYamlPromise = null;
let jsYamlLoaded = false;

function ensureJsYaml() {
  // 如果已经加载，直接返回
  if (window.jsyaml) {
    console.log('js-yaml 已加载');
    jsYamlLoaded = true;
    return Promise.resolve();
  }

  // 如果正在加载中，返回现有的Promise
  if (jsYamlPromise) {
    console.log('js-yaml 正在加载中...');
    return jsYamlPromise;
  }

  console.log('开始加载 js-yaml...');

  // 定义多个CDN源作为备选，优先使用本地
  const cdnSources = [
    './lib/js-yaml.min.js',
    'https://cdn.jsdelivr.net/npm/js-yaml@4.1.0/dist/js-yaml.min.js',
    'https://unpkg.com/js-yaml@4.1.0/dist/js-yaml.min.js',
    'https://cdn.staticfile.org/js-yaml/4.1.0/js-yaml.min.js',
    'https://cdn.bootcdn.net/ajax/libs/js-yaml/4.1.0/js-yaml.min.js'
  ];

  jsYamlPromise = new Promise((resolve, reject) => {
    let currentSourceIndex = 0;
    let script = null;
    let timeoutId = null;

    // 超时处理（15秒）
    timeoutId = setTimeout(() => {
      cleanup();
      reject(new Error('js-yaml 加载超时，请检查网络连接'));
    }, 15000);

    function cleanup() {
      if (timeoutId) clearTimeout(timeoutId);
      if (script && script.parentNode) {
        script.parentNode.removeChild(script);
      }
    }

    function tryNextSource() {
      if (currentSourceIndex >= cdnSources.length) {
        cleanup();
        reject(new Error('所有CDN源都加载失败，请检查网络连接'));
        return;
      }

      const source = cdnSources[currentSourceIndex];
      console.log(`尝试加载 js-yaml 从: ${source}`);

      script = document.createElement('script');
      script.src = source;

      script.onload = () => {
        console.log(`js-yaml 从 ${source} 加载完成`);
        if (window.jsyaml) {
          console.log('window.jsyaml 可用');
          jsYamlLoaded = true;
          cleanup();
          resolve();
        } else {
          console.error(`window.jsyaml 未定义，尝试下一个源`);
          currentSourceIndex++;
          tryNextSource();
        }
      };

      script.onerror = (err) => {
        console.error(`从 ${source} 加载失败:`, err);
        currentSourceIndex++;
        tryNextSource();
      };

      document.head.appendChild(script);
    }

    // 开始尝试第一个源
    tryNextSource();
  });

  return jsYamlPromise;
}

// 安全地使用 js-yaml 函数
function safeYamlLoad(text) {
  if (!window.jsyaml) {
    throw new Error('js-yaml 库未加载，请刷新页面重试');
  }
  return window.jsyaml.load(text);
}

function safeYamlDump(doc, options) {
  if (!window.jsyaml) {
    throw new Error('js-yaml 库未加载，请刷新页面重试');
  }
  return window.jsyaml.dump(doc, options);
}

const defaultYaml = `cv:
  name: John Doe
  location: San Francisco, CA
  email: john.doe@email.com
  headline: PhD Candidate in Computer Science
  website: https://rendercv.com/
  social_networks:
    - network: LinkedIn
      username: rendercv
    - network: GitHub
      username: rendercv
  sections:
    Welcome to RenderCV:
      - RenderCV 读取 YAML 简历并生成具有专业排版的 PDF。
      - 此站点是基于 RenderCV 的 ResumeCraft 实时编辑器雏形。
    education:
      - institution: Princeton University
        area: Computer Science
        degree: PhD
        start_date: 2018-09
        end_date: 2023-05
        location: Princeton, NJ
        highlights:
          - "Thesis: Efficient Neural Architecture Search for Resource-Constrained Deployment"
          - NSF Graduate Research Fellowship
      - institution: MIT
        area: Computer Science
        degree: BS
        start_date: 2014-09
        end_date: 2018-05
        location: Cambridge, MA
        highlights:
          - "GPA: 4.0/4.0"
          - Dean's Honor List
    experience:
      - company: Google
        position: Software Engineer
        start_date: 2023-06
        end_date: present
        location: Mountain View, CA
        summary: Working on large-scale distributed systems
        highlights:
          - Led the design and implementation of a new microservice architecture
          - Improved system latency by 40%
      - company: Microsoft
        position: Software Engineering Intern
        start_date: 2022-05
        end_date: 2022-08
        location: Redmond, WA
        highlights:
          - Developed a new feature for Azure DevOps
    projects:
      - name: Open Source Project
        start_date: 2021-01
        end_date: present
        url: https://github.com/example/project
        summary: A popular open source library
        highlights:
          - 500+ GitHub stars
          - Used by 100+ companies
`;

const translations = {
  zh: {
    // 页面标题
    'app.title': 'ResumeCraft',

    // 按钮
    'btn.new_cv': '新建简历',
    'btn.download_yaml': '下载 YAML',
    'btn.render_pdf': '导出 PDF',
    'btn.format_yaml': '格式化 YAML',

    // 侧边栏标题
    'sidebar.basic_info': '基本信息',
    'sidebar.design': '设计',
    'sidebar.language': '语言',
    'sidebar.education': '教育经历',
    'sidebar.experience': '工作经历',
    'sidebar.projects': '项目经验',

    // 字段标签
    'field.name': '姓名',
    'field.headline': '标题',
    'field.location': '所在地',
    'field.email': '邮箱',
    'field.phone': '电话',
    'field.theme': '主题',
    'field.page_size': '纸张大小',
    'field.language': '语言',
    'field.font': '字体',
    'field.ui_language': '界面语言',
    
    // 教育经历
    'field.institution': '学校名称',
    'field.area': '专业',
    'field.degree': '学位',
    'field.start_date': '开始日期',
    'field.end_date': '结束日期',
    'field.summary': '简介',
    'field.company': '公司名称',
    'field.position': '职位',
    'field.project_name': '项目名称',
    'field.url': '链接',
    'field.highlights': '亮点',
    'field.highlight_item': '亮点条目',

    // 按钮
    'btn.add_education': '+ 添加教育经历',
    'btn.add_experience': '+ 添加工作经历',
    'btn.add_project': '+ 添加项目',
    'btn.add_highlight': '+ 添加亮点',
    'btn.remove': '删除',

    // 占位符
    'placeholder.name': '例如：John Doe',
    'placeholder.headline': '例如：软件工程师 / 博士生',
    'placeholder.location': '城市，国家或地区',
    'placeholder.email': 'you@example.com',
    'placeholder.phone': '+86 ...',
    'placeholder.institution': '例如：清华大学',
    'placeholder.area': '例如：计算机科学',
    'placeholder.degree': '例如：学士、硕士、博士',
    'placeholder.start_date': '例如：2018-09',
    'placeholder.end_date': '例如：2023-06 或 present',
    'placeholder.company': '例如：阿里巴巴',
    'placeholder.position': '例如：软件工程师',
    'placeholder.project_name': '例如：个人博客系统',
    'placeholder.url': '例如：https://github.com/...',
    'placeholder.summary': '简要描述...',
    'placeholder.highlight': '输入亮点内容...',

    // 预览区域
    'preview.title': '实时预览',
    'preview.empty': '在左侧编辑 YAML，预览会自动更新。',
    'preview.error': '无法解析 YAML，请检查语法。',

    // Toast消息
    'toast.yaml_formatted': 'YAML 已格式化',
    'toast.no_content': '没有可格式化的内容',
    'toast.format_failed': '格式化失败：',
    'toast.sync_failed': '同步到 YAML 失败：',
    'toast.loaded_example': '已载入示例简历 YAML',
    'toast.yaml_downloaded': 'YAML 已下载',
    'toast.pdf_placeholder': 'PDF 渲染暂为占位，后续可集成 RenderCV / Typst 管线。',
  },
  en: {
    // Page title
    'app.title': 'ResumeCraft',

    // Buttons
    'btn.new_cv': 'New CV',
    'btn.download_yaml': 'Download YAML',
    'btn.render_pdf': 'Export PDF',
    'btn.format_yaml': 'Format YAML',

    // Sidebar titles
    'sidebar.basic_info': 'Basic Info',
    'sidebar.design': 'Design',
    'sidebar.language': 'Language',
    'sidebar.education': 'Education',
    'sidebar.experience': 'Experience',
    'sidebar.projects': 'Projects',

    // Field labels
    'field.name': 'Name',
    'field.headline': 'Headline',
    'field.location': 'Location',
    'field.email': 'Email',
    'field.phone': 'Phone',
    'field.theme': 'Theme',
    'field.page_size': 'Page Size',
    'field.language': 'Language',
    'field.font': 'Font',
    'field.ui_language': 'UI Language',
    
    // Education
    'field.institution': 'Institution',
    'field.area': 'Area',
    'field.degree': 'Degree',
    'field.start_date': 'Start Date',
    'field.end_date': 'End Date',
    'field.summary': 'Summary',
    'field.company': 'Company',
    'field.position': 'Position',
    'field.project_name': 'Project Name',
    'field.url': 'URL',
    'field.highlights': 'Highlights',
    'field.highlight_item': 'Highlight',

    // Buttons
    'btn.add_education': '+ Add Education',
    'btn.add_experience': '+ Add Experience',
    'btn.add_project': '+ Add Project',
    'btn.add_highlight': '+ Add Highlight',
    'btn.remove': 'Remove',

    // Placeholders
    'placeholder.name': 'e.g., John Doe',
    'placeholder.headline': 'e.g., Software Engineer / PhD Candidate',
    'placeholder.location': 'City, Country/Region',
    'placeholder.email': 'you@example.com',
    'placeholder.phone': '+86 ...',
    'placeholder.institution': 'e.g., MIT',
    'placeholder.area': 'e.g., Computer Science',
    'placeholder.degree': 'e.g., BS, MS, PhD',
    'placeholder.start_date': 'e.g., 2018-09',
    'placeholder.end_date': 'e.g., 2023-06 or present',
    'placeholder.company': 'e.g., Google',
    'placeholder.position': 'e.g., Software Engineer',
    'placeholder.project_name': 'e.g., Personal Blog',
    'placeholder.url': 'e.g., https://github.com/...',
    'placeholder.summary': 'Brief description...',
    'placeholder.highlight': 'Enter highlight...',

    // Preview area
    'preview.title': 'Live Preview',
    'preview.empty': 'Edit YAML on the left, preview updates automatically.',
    'preview.error': 'Unable to parse YAML, please check syntax.',

    // Toast messages
    'toast.yaml_formatted': 'YAML formatted',
    'toast.no_content': 'No content to format',
    'toast.format_failed': 'Format failed: ',
    'toast.sync_failed': 'Sync to YAML failed: ',
    'toast.loaded_example': 'Example resume YAML loaded',
    'toast.yaml_downloaded': 'YAML downloaded',
    'toast.pdf_placeholder': 'PDF rendering is a placeholder; future RenderCV/Typst pipeline.',
  },
};

function translate(key) {
  const lang = localStorage.getItem('resumecraft-ui-language') || 'zh';
  const dict = translations[lang] || translations.zh;
  return dict[key] || key;
}

function updateUIText(lang) {
  const dict = translations[lang] || translations.zh;

  // 更新所有带有 data-i18n-key 属性的元素
  document.querySelectorAll('[data-i18n-key]').forEach(el => {
    const key = el.getAttribute('data-i18n-key');
    if (dict[key]) {
      if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
        el.placeholder = dict[key];
      } else {
        el.textContent = dict[key];
      }
    }
  });

  // 更新页面语言属性
  document.documentElement.lang = lang;

  // 保存到 localStorage
  localStorage.setItem('resumecraft-ui-language', lang);
}

function initUILanguage() {
  // 设置默认语言为中文，不提供语言切换功能
  const lang = 'zh';
  updateUIText(lang);
  // 设置页面语言属性
  document.documentElement.lang = lang;
}

function applyFontFamily(fontValue) {
  document.documentElement.style.setProperty('--font-family', fontValue);
}

function showToast(message, options = {}) {
  const toast = document.getElementById('toast');
  if (!toast) return;

  toast.textContent = message;
  toast.classList.remove('hidden', 'error');
  if (options.type === 'error') {
    toast.classList.add('error');
  }
  void toast.offsetWidth;
  toast.classList.add('visible');

  const duration = options.duration ?? 2600;
  setTimeout(() => {
    toast.classList.remove('visible');
  }, duration);
}

function readYamlFromEditor() {
  const textarea = document.getElementById('yaml-editor');
  return textarea ? textarea.value : '';
}

function writeYamlToEditor(text) {
  const textarea = document.getElementById('yaml-editor');
  if (textarea) {
    textarea.value = text;
  }
}

function syncSidebarFromYaml(doc) {
  const cv = doc?.cv || {};
  const nameInput = document.getElementById('name-input');
  const headlineInput = document.getElementById('headline-input');
  const locationInput = document.getElementById('location-input');
  const emailInput = document.getElementById('email-input');
  const phoneInput = document.getElementById('phone-input');
  const themeSelect = document.getElementById('theme-select');
  const pageSizeSelect = document.getElementById('page-size-select');
  const fontSelect = document.getElementById('font-select');

  if (nameInput) nameInput.value = cv.name || '';
  if (headlineInput) headlineInput.value = cv.headline || '';
  if (locationInput) locationInput.value = cv.location || '';
  if (emailInput) emailInput.value = cv.email || '';
  if (phoneInput) phoneInput.value = cv.phone || '';

  const design = doc?.design || {};
  if (themeSelect && design.theme) themeSelect.value = design.theme;
  if (pageSizeSelect && design.page?.size) pageSizeSelect.value = design.page.size;
  if (fontSelect && design.font_family) {
    fontSelect.value = design.font_family;
    applyFontFamily(design.font_family);
  }

  renderEducationForm(doc);
  renderExperienceForm(doc);
  renderProjectsForm(doc);
}

function renderEducationForm(doc) {
  const container = document.querySelector('#education-section .section-content');
  if (!container) return;
  
  const cv = doc?.cv || {};
  const sections = cv.sections || {};
  const educationList = sections['education'] || [];
  
  container.innerHTML = '';
  
  educationList.forEach((edu, index) => {
    const card = createEducationCard(edu, index);
    container.appendChild(card);
  });
  
  updateSectionCount('education-section', educationList.length);
}

function createEducationCard(edu = {}, index) {
  const card = document.createElement('div');
  card.className = 'entry-card';
  card.dataset.index = index;
  card.dataset.type = 'education';
  
  card.innerHTML = `
    <button class="delete-btn" title="${translate('btn.remove')}">×</button>
    <div class="field">
      <label>${translate('field.institution')}</label>
      <input type="text" class="edu-institution" value="${edu.institution || ''}" placeholder="${translate('placeholder.institution')}">
    </div>
    <div class="field">
      <label>${translate('field.area')}</label>
      <input type="text" class="edu-area" value="${edu.area || ''}" placeholder="${translate('placeholder.area')}">
    </div>
    <div class="field">
      <label>${translate('field.degree')}</label>
      <input type="text" class="edu-degree" value="${edu.degree || ''}" placeholder="${translate('placeholder.degree')}">
    </div>
    <div class="field">
      <label>${translate('field.start_date')}</label>
      <input type="text" class="edu-start_date" value="${edu.start_date || ''}" placeholder="${translate('placeholder.start_date')}">
    </div>
    <div class="field">
      <label>${translate('field.end_date')}</label>
      <input type="text" class="edu-end_date" value="${edu.end_date || ''}" placeholder="${translate('placeholder.end_date')}">
    </div>
    <div class="field">
      <label>${translate('field.location')}</label>
      <input type="text" class="edu-location" value="${edu.location || ''}" placeholder="${translate('placeholder.location')}">
    </div>
    <div class="field">
      <label>${translate('field.highlights')}</label>
      <div class="highlights-list">
        ${(edu.highlights || []).map((h, i) => `
          <div class="highlight-item">
            <input type="text" value="${h}" placeholder="${translate('placeholder.highlight')}">
            <button class="remove-highlight">×</button>
          </div>
        `).join('')}
      </div>
      <button class="add-highlight-btn">${translate('btn.add_highlight')}</button>
    </div>
  `;
  
  return card;
}

function renderExperienceForm(doc) {
  const container = document.querySelector('#experience-section .section-content');
  if (!container) return;
  
  const cv = doc?.cv || {};
  const sections = cv.sections || {};
  const experienceList = sections['experience'] || [];
  
  container.innerHTML = '';
  
  experienceList.forEach((exp, index) => {
    const card = createExperienceCard(exp, index);
    container.appendChild(card);
  });
  
  updateSectionCount('experience-section', experienceList.length);
}

function createExperienceCard(exp = {}, index) {
  const card = document.createElement('div');
  card.className = 'entry-card';
  card.dataset.index = index;
  card.dataset.type = 'experience';
  
  card.innerHTML = `
    <button class="delete-btn" title="${translate('btn.remove')}">×</button>
    <div class="field">
      <label>${translate('field.company')}</label>
      <input type="text" class="exp-company" value="${exp.company || ''}" placeholder="${translate('placeholder.company')}">
    </div>
    <div class="field">
      <label>${translate('field.position')}</label>
      <input type="text" class="exp-position" value="${exp.position || ''}" placeholder="${translate('placeholder.position')}">
    </div>
    <div class="field">
      <label>${translate('field.start_date')}</label>
      <input type="text" class="exp-start_date" value="${exp.start_date || ''}" placeholder="${translate('placeholder.start_date')}">
    </div>
    <div class="field">
      <label>${translate('field.end_date')}</label>
      <input type="text" class="exp-end_date" value="${exp.end_date || ''}" placeholder="${translate('placeholder.end_date')}">
    </div>
    <div class="field">
      <label>${translate('field.location')}</label>
      <input type="text" class="exp-location" value="${exp.location || ''}" placeholder="${translate('placeholder.location')}">
    </div>
    <div class="field">
      <label>${translate('field.summary')}</label>
      <input type="text" class="exp-summary" value="${exp.summary || ''}" placeholder="${translate('placeholder.summary')}">
    </div>
    <div class="field">
      <label>${translate('field.highlights')}</label>
      <div class="highlights-list">
        ${(exp.highlights || []).map((h, i) => `
          <div class="highlight-item">
            <input type="text" value="${h}" placeholder="${translate('placeholder.highlight')}">
            <button class="remove-highlight">×</button>
          </div>
        `).join('')}
      </div>
      <button class="add-highlight-btn">${translate('btn.add_highlight')}</button>
    </div>
  `;
  
  return card;
}

function renderProjectsForm(doc) {
  const container = document.querySelector('#projects-section .section-content');
  if (!container) return;
  
  const cv = doc?.cv || {};
  const sections = cv.sections || {};
  const projectsList = sections['projects'] || [];
  
  container.innerHTML = '';
  
  projectsList.forEach((proj, index) => {
    const card = createProjectCard(proj, index);
    container.appendChild(card);
  });
  
  updateSectionCount('projects-section', projectsList.length);
}

function createProjectCard(proj = {}, index) {
  const card = document.createElement('div');
  card.className = 'entry-card';
  card.dataset.index = index;
  card.dataset.type = 'projects';
  
  card.innerHTML = `
    <button class="delete-btn" title="${translate('btn.remove')}">×</button>
    <div class="field">
      <label>${translate('field.project_name')}</label>
      <input type="text" class="proj-name" value="${proj.name || ''}" placeholder="${translate('placeholder.project_name')}">
    </div>
    <div class="field">
      <label>${translate('field.start_date')}</label>
      <input type="text" class="proj-start_date" value="${proj.start_date || ''}" placeholder="${translate('placeholder.start_date')}">
    </div>
    <div class="field">
      <label>${translate('field.end_date')}</label>
      <input type="text" class="proj-end_date" value="${proj.end_date || ''}" placeholder="${translate('placeholder.end_date')}">
    </div>
    <div class="field">
      <label>${translate('field.url')}</label>
      <input type="text" class="proj-url" value="${proj.url || ''}" placeholder="${translate('placeholder.url')}">
    </div>
    <div class="field">
      <label>${translate('field.summary')}</label>
      <input type="text" class="proj-summary" value="${proj.summary || ''}" placeholder="${translate('placeholder.summary')}">
    </div>
    <div class="field">
      <label>${translate('field.highlights')}</label>
      <div class="highlights-list">
        ${(proj.highlights || []).map((h, i) => `
          <div class="highlight-item">
            <input type="text" value="${h}" placeholder="${translate('placeholder.highlight')}">
            <button class="remove-highlight">×</button>
          </div>
        `).join('')}
      </div>
      <button class="add-highlight-btn">${translate('btn.add_highlight')}</button>
    </div>
  `;
  
  return card;
}

function updateSectionCount(sectionId, count) {
  const section = document.getElementById(sectionId);
  if (section) {
    const countEl = section.querySelector('.section-count');
    if (countEl) {
      countEl.textContent = count;
      countEl.dataset.count = count;
    }
  }
}

function buildPreviewHtml(doc) {
  if (!doc || typeof doc !== 'object') {
    return `<div class="preview-card">${translate('preview.error')}</div>`;
  }

  const cv = doc.cv || {};
  const sections = cv.sections || {};

  const name = cv.name || '姓名';
  const headline = cv.headline || '';
  const location = cv.location || '';
  const email = cv.email || '';
  const phone = cv.phone || '';
  const website = cv.website || '';

  let connections = [];
  if (location) connections.push(location);
  if (email) connections.push(email);
  if (phone) connections.push(phone);
  if (website) connections.push(website);

  const socialNetworks =
    Array.isArray(cv.social_networks) && cv.social_networks.length > 0
      ? cv.social_networks
      : [];

  let sectionsHtml = '';
  for (const [sectionTitle, value] of Object.entries(sections)) {
    sectionsHtml += `<div class="preview-section">`;
    sectionsHtml += `<div class="preview-section-title">${sectionTitle}</div>`;

    if (Array.isArray(value)) {
      value.forEach((item) => {
        if (typeof item === 'string') {
          sectionsHtml += `<div class="preview-bullet">${item}</div>`;
        } else if (item && typeof item === 'object') {
          const title = item.institution || item.title || item.position || '';
          const area = item.area || item.company || '';
          const location = item.location || '';
          const startDate = item.date?.start_date || item.start_date || '';
          const endDate =
            item.date?.end_date || item.end_date || doc?.locale?.present || '';
          const highlights = Array.isArray(item.highlights) ? item.highlights : [];

          sectionsHtml += `<div class="preview-entry">`;
          if (title) {
            sectionsHtml += `<div class="preview-entry-title">${title}</div>`;
          }
          if (area || location) {
            sectionsHtml += `<div class="preview-entry-subtitle">${[area, location]
              .filter(Boolean)
              .join(' · ')}</div>`;
          }
          if (startDate || endDate) {
            sectionsHtml += `<div class="preview-entry-meta">${[
              startDate,
              endDate,
            ]
              .filter(Boolean)
              .join(' – ')}</div>`;
          }
          if (highlights.length > 0) {
            sectionsHtml += `<div class="preview-entry-highlights">`;
            highlights.forEach((h) => {
              sectionsHtml += `<div class="preview-entry-highlight">${h}</div>`;
            });
            sectionsHtml += `</div>`;
          }
          sectionsHtml += `</div>`;
        }
      });
    }

    sectionsHtml += `</div>`;
  }

  const socialHtml =
    socialNetworks.length > 0
      ? `<div class="preview-entry-meta">
  ${socialNetworks
    .map((sn) => {
      const n = sn.network || '';
      const u = sn.username || '';
      return [n, u].filter(Boolean).join(': ');
    })
    .join(' · ')}
</div>`
      : '';

  const connectionsHtml =
    connections.length > 0
      ? `<div class="preview-meta">
  ${connections
    .map((item) => `<div>${item}</div>`)
    .join('')}
  ${socialHtml}
</div>`
      : socialHtml
      ? `<div class="preview-meta">${socialHtml}</div>`
      : '';

  return `
<div class="preview-card">
  <div class="preview-header">
    <div>
      <div class="preview-name">${name}</div>
      ${
        headline
          ? `<div class="preview-headline">${headline}</div>`
          : ''
      }
    </div>
    ${connectionsHtml}
  </div>
  ${sectionsHtml}
</div>
`;
}

function updatePreview() {
  console.log('=== updatePreview 开始 ===');
  let preview = document.getElementById('preview-content');
  if (!preview) {
    console.error('预览容器 #preview-content 未找到');
    // 尝试通过其他选择器查找
    const altPreview = document.querySelector('.preview-content');
    if (altPreview) {
      console.log('通过类名找到预览容器');
      preview = altPreview;
    } else {
      console.error('无法找到任何预览容器');
      return;
    }
  }
  console.log('找到预览容器');

  const yamlText = readYamlFromEditor();
  console.log('YAML 文本长度:', yamlText.length, '前100字符:', yamlText.substring(0, 100));

  if (!yamlText.trim()) {
    console.log('YAML 文本为空，显示空状态');
    preview.innerHTML =
      `<div class="preview-card">${translate('preview.empty')}</div>`;
    return;
  }

  try {
    if (!window.jsyaml) {
      console.warn('window.jsyaml 未定义');
      preview.innerHTML = `<div class="preview-card">正在加载 YAML 解析器...</div>`;
      // 尝试加载库
      ensureJsYaml().then(() => {
        console.log('js-yaml 加载完成，重试预览');
        updatePreview(); // 重试
      }).catch(err => {
        console.error('js-yaml 加载失败:', err);
        preview.innerHTML = `<div class="preview-card">YAML 解析器加载失败: ${err.message}</div>`;
      });
      return;
    }

    console.log('开始解析 YAML...');
    const doc = safeYamlLoad(yamlText);
    console.log('YAML 解析成功，doc:', doc);

    console.log('生成预览 HTML...');
    const html = buildPreviewHtml(doc);
    console.log('生成的 HTML 长度:', html.length);

    preview.innerHTML = html;
    console.log('预览 HTML 已设置');

    syncSidebarFromYaml(doc);
    console.log('侧边栏同步完成');
  } catch (err) {
    console.error('预览更新错误:', err);
    preview.innerHTML = `<div class="preview-card">YAML 解析错误：${
      err?.message || String(err)
    }</div>`;
  }
  console.log('=== updatePreview 结束 ===');
}

function updatePreviewDirectly(doc) {
  console.log('updatePreviewDirectly 被调用');
  let preview = document.getElementById('preview-content');
  if (!preview) {
    preview = document.querySelector('.preview-content');
  }
  if (!preview) {
    console.error('无法找到预览容器');
    return;
  }

  try {
    const html = buildPreviewHtml(doc);
    preview.innerHTML = html;
    console.log('直接预览更新完成');
  } catch (err) {
    console.error('直接预览更新错误:', err);
    preview.innerHTML = `<div class="preview-card">预览生成错误: ${err?.message || String(err)}</div>`;
  }
}

function formatYaml() {
  const text = readYamlFromEditor();
  if (!text.trim()) {
    showToast(translate('toast.no_content'));
    return;
  }

  try {
    if (!window.jsyaml) {
      showToast('YAML 解析器未加载', { type: 'error' });
      return;
    }

    const doc = safeYamlLoad(text);
    const formatted = safeYamlDump(doc, {
      indent: 2,
      lineWidth: 80,
    });
    writeYamlToEditor(formatted);
    updatePreview();
    showToast(translate('toast.yaml_formatted'));
  } catch (err) {
    showToast(translate('toast.format_failed') + (err?.message || String(err)), { type: 'error' });
  }
}

function initSidebarBindings() {
  const bind = (id, updater) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener('input', () => {
      try {
        if (!window.jsyaml) {
          showToast('YAML 解析器未加载，请稍后重试', { type: 'error' });
          // 仍然尝试更新预览
          updatePreview();
          return;
        }

        const text = readYamlFromEditor();
        const doc = safeYamlLoad(text) || {};
        updater(doc, el.value);

        // 直接更新预览，避免重新渲染表单
        updatePreviewDirectly(doc);

        // 更新YAML编辑器
        const updated = safeYamlDump(doc, { indent: 2, lineWidth: 80 });
        writeYamlToEditor(updated);
      } catch (err) {
        showToast(translate('toast.sync_failed') + (err?.message || String(err)), { type: 'error' });
        // 错误发生后仍然尝试更新预览
        updatePreview();
      }
    });
  };

  bind('name-input', (doc, value) => {
    doc.cv = doc.cv || {};
    doc.cv.name = value;
  });
  bind('headline-input', (doc, value) => {
    doc.cv = doc.cv || {};
    doc.cv.headline = value;
  });
  bind('location-input', (doc, value) => {
    doc.cv = doc.cv || {};
    doc.cv.location = value;
  });
  bind('email-input', (doc, value) => {
    doc.cv = doc.cv || {};
    doc.cv.email = value;
  });
  bind('phone-input', (doc, value) => {
    doc.cv = doc.cv || {};
    doc.cv.phone = value;
  });

  bind('theme-select', (doc, value) => {
    doc.design = doc.design || {};
    doc.design.theme = value;
  });
  bind('page-size-select', (doc, value) => {
    doc.design = doc.design || {};
    doc.design.page = doc.design.page || {};
    doc.design.page.size = value;
  });
  bind('font-select', (doc, value) => {
    doc.design = doc.design || {};
    doc.design.font_family = value;

    // 实时应用字体到预览
    applyFontFamily(value);
  });
}

function switchTab(tabName) {
  // 更新标签按钮状态
  document.querySelectorAll('.tab-btn').forEach(btn => {
    if (btn.dataset.tab === tabName) {
      btn.classList.add('active');
    } else {
      btn.classList.remove('active');
    }
  });

  // 显示对应的面板
  document.querySelectorAll('.center-input-body > [data-tab]').forEach(pane => {
    if (pane.dataset.tab === tabName) {
      pane.classList.add('active');
    } else {
      pane.classList.remove('active');
    }
  });

  // 如果切换到YAML标签，确保YAML编辑器更新
  if (tabName === 'yaml') {
    // 可选：同步表单数据到YAML
    // 暂时不需要，因为实时同步已经存在
  }
}

function setupButtons() {
  // 标签切换功能
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const tab = btn.dataset.tab;
      switchTab(tab);
    });
  });

  const formatBtn = document.getElementById('format-yaml-btn');
  if (formatBtn) {
    formatBtn.addEventListener('click', (e) => {
      e.preventDefault();
      formatYaml();
    });
  }

  const newCvBtn = document.getElementById('new-cv-btn');
  if (newCvBtn) {
    newCvBtn.addEventListener('click', (e) => {
      e.preventDefault();
      writeYamlToEditor(defaultYaml);
      updatePreview();
      showToast(translate('toast.loaded_example'));
    });
  }

  const downloadYamlBtn = document.getElementById('download-yaml-btn');
  if (downloadYamlBtn) {
    downloadYamlBtn.addEventListener('click', (e) => {
      e.preventDefault();
      const blob = new Blob([readYamlFromEditor() || ''], {
        type: 'text/yaml;charset=utf-8;',
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'ResumeCraft_CV.yaml';
      a.click();
      URL.revokeObjectURL(url);
      showToast(translate('toast.yaml_downloaded'));
    });
  }

  const renderPdfBtn = document.getElementById('render-pdf-btn');
  if (renderPdfBtn) {
    renderPdfBtn.addEventListener('click', (e) => {
      e.preventDefault();
      showToast(translate('toast.pdf_placeholder'));
    });
  }

  initSectionAddButtons();
  initEntryCardEvents();
}

function initSectionAddButtons() {
  document.querySelectorAll('.add-entry-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const section = btn.dataset.section;
      addNewEntry(section);
    });
  });
}

function addNewEntry(section) {
  try {
    if (!window.jsyaml) {
      showToast('YAML 解析器未加载，请稍后重试', { type: 'error' });
      return;
    }

    const text = readYamlFromEditor();
    const doc = safeYamlLoad(text) || {};
    doc.cv = doc.cv || {};
    doc.cv.sections = doc.cv.sections || {};

    if (!Array.isArray(doc.cv.sections[section])) {
      doc.cv.sections[section] = [];
    }

    let newEntry = {};
    if (section === 'education') {
      newEntry = { institution: '', area: '', degree: '', start_date: '', end_date: '', location: '', highlights: [] };
    } else if (section === 'experience') {
      newEntry = { company: '', position: '', start_date: '', end_date: '', location: '', summary: '', highlights: [] };
    } else if (section === 'projects') {
      newEntry = { name: '', start_date: '', end_date: '', url: '', summary: '', highlights: [] };
    }

    doc.cv.sections[section].push(newEntry);

    const updated = safeYamlDump(doc, { indent: 2, lineWidth: 80 });
    writeYamlToEditor(updated);
    updatePreview();
  } catch (err) {
    showToast(translate('toast.sync_failed') + (err?.message || String(err)), { type: 'error' });
  }
}

function initEntryCardEvents() {
  document.addEventListener('click', (e) => {
    if (e.target.classList.contains('delete-btn')) {
      const card = e.target.closest('.entry-card');
      const section = card.dataset.type;
      const index = parseInt(card.dataset.index);
      deleteEntry(section, index);
    }
    
    if (e.target.classList.contains('add-highlight-btn')) {
      const card = e.target.closest('.entry-card');
      const highlightsList = card.querySelector('.highlights-list');
      const div = document.createElement('div');
      div.className = 'highlight-item';
      div.innerHTML = `
        <input type="text" value="" placeholder="${translate('placeholder.highlight')}">
        <button class="remove-highlight">×</button>
      `;
      highlightsList.appendChild(div);
    }
    
    if (e.target.classList.contains('remove-highlight')) {
      const item = e.target.closest('.highlight-item');
      item.remove();
      syncFromEntryCard();
    }
  });
  
  document.addEventListener('input', (e) => {
    if (e.target.closest('.entry-card') && e.target.tagName === 'INPUT') {
      syncFromEntryCard();
    }
  });
}

function deleteEntry(section, index) {
  try {
    if (!window.jsyaml) {
      showToast('YAML 解析器未加载，请稍后重试', { type: 'error' });
      return;
    }

    const text = readYamlFromEditor();
    const doc = safeYamlLoad(text) || {};
    doc.cv = doc.cv || {};
    doc.cv.sections = doc.cv.sections || {};

    if (Array.isArray(doc.cv.sections[section])) {
      doc.cv.sections[section].splice(index, 1);
    }

    const updated = safeYamlDump(doc, { indent: 2, lineWidth: 80 });
    writeYamlToEditor(updated);
    updatePreview();
  } catch (err) {
    showToast(translate('toast.sync_failed') + (err?.message || String(err)), { type: 'error' });
  }
}

function syncFromEntryCard() {
  console.log('syncFromEntryCard 被调用');

  try {
    const text = readYamlFromEditor();
    let doc = {};

    // 尝试解析YAML，如果失败则使用空对象
    if (window.jsyaml) {
      try {
        doc = safeYamlLoad(text) || {};
      } catch (parseErr) {
        console.error('YAML解析失败:', parseErr);
        doc = {};
      }
    }

    doc.cv = doc.cv || {};
    doc.cv.sections = doc.cv.sections || {};

    document.querySelectorAll('#education-section .entry-card').forEach((card, index) => {
      if (!doc.cv.sections.education) doc.cv.sections.education = [];
      if (!doc.cv.sections.education[index]) doc.cv.sections.education[index] = {};

      const edu = doc.cv.sections.education[index];
      edu.institution = card.querySelector('.edu-institution')?.value || '';
      edu.area = card.querySelector('.edu-area')?.value || '';
      edu.degree = card.querySelector('.edu-degree')?.value || '';
      edu.start_date = card.querySelector('.edu-start_date')?.value || '';
      edu.end_date = card.querySelector('.edu-end_date')?.value || '';
      edu.location = card.querySelector('.edu-location')?.value || '';
      edu.highlights = [];
      card.querySelectorAll('.highlight-item input').forEach(input => {
        if (input.value) edu.highlights.push(input.value);
      });
    });

    document.querySelectorAll('#experience-section .entry-card').forEach((card, index) => {
      if (!doc.cv.sections.experience) doc.cv.sections.experience = [];
      if (!doc.cv.sections.experience[index]) doc.cv.sections.experience[index] = {};

      const exp = doc.cv.sections.experience[index];
      exp.company = card.querySelector('.exp-company')?.value || '';
      exp.position = card.querySelector('.exp-position')?.value || '';
      exp.start_date = card.querySelector('.exp-start_date')?.value || '';
      exp.end_date = card.querySelector('.exp-end_date')?.value || '';
      exp.location = card.querySelector('.exp-location')?.value || '';
      exp.summary = card.querySelector('.exp-summary')?.value || '';
      exp.highlights = [];
      card.querySelectorAll('.highlight-item input').forEach(input => {
        if (input.value) exp.highlights.push(input.value);
      });
    });

    document.querySelectorAll('#projects-section .entry-card').forEach((card, index) => {
      if (!doc.cv.sections.projects) doc.cv.sections.projects = [];
      if (!doc.cv.sections.projects[index]) doc.cv.sections.projects[index] = {};

      const proj = doc.cv.sections.projects[index];
      proj.name = card.querySelector('.proj-name')?.value || '';
      proj.start_date = card.querySelector('.proj-start_date')?.value || '';
      proj.end_date = card.querySelector('.proj-end_date')?.value || '';
      proj.url = card.querySelector('.proj-url')?.value || '';
      proj.summary = card.querySelector('.proj-summary')?.value || '';
      proj.highlights = [];
      card.querySelectorAll('.highlight-item input').forEach(input => {
        if (input.value) proj.highlights.push(input.value);
      });
    });

    // 直接更新预览区域
    updatePreviewDirectly(doc);

    // 如果js-yaml可用，更新YAML编辑器
    if (window.jsyaml) {
      try {
        const updated = safeYamlDump(doc, { indent: 2, lineWidth: 80 });
        writeYamlToEditor(updated);
      } catch (dumpErr) {
        console.error('YAML序列化失败:', dumpErr);
      }
    }
  } catch (err) {
    console.error('Sync failed:', err);
    // 显示错误状态
    let preview = document.getElementById('preview-content') || document.querySelector('.preview-content');
    if (preview) {
      preview.innerHTML = `<div class="preview-card">同步失败: ${err?.message || String(err)}</div>`;
    }
  }
}

window.addEventListener('DOMContentLoaded', async () => {
  writeYamlToEditor(defaultYaml);

  // 初始化UI组件，不依赖js-yaml
  initUILanguage();
  setupButtons();
  initEntryCardEvents();
  initSidebarBindings();
  switchTab('form');

  // 尝试加载js-yaml，但即使失败也更新预览
  try {
    await ensureJsYaml();
  } catch (err) {
    console.error('js-yaml 加载失败:', err);
    showToast('YAML 解析器加载失败，部分功能受限', { type: 'error' });
  }

  // 无论如何都更新预览（预览函数会处理js-yaml缺失的情况）
  updatePreview();
});

