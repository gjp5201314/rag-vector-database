export type Language = 'zh' | 'en'

export const translations = {
  zh: {
    title: 'RAG 向量数据库',
    subtitle: '本地语义搜索与文档问答系统',
    collections: '知识库管理',
    newCollection: '新建知识库',
    collectionName: '知识库名称',
    collectionPlaceholder: '输入知识库名称...',
    create: '创建',
    cancel: '取消',
    noCollections: '暂无知识库，创建一个开始吧！',
    documents: '个文档',
    delete: '删除',
    uploadTitle: '上传文档',
    selectCollectionFirst: '请选择一个知识库来上传文档',
    dragDrop: '拖拽文件到此处或点击选择',
    supportedFormats: '支持格式：TXT、PDF、DOCX',
    upload: '上传',
    files: '个文件',
    uploading: '上传中...',
    queryTitle: '查询知识库',
    selectCollectionQuery: '请选择一个知识库开始查询',
    askQuestion: '请输入您的问题',
    queryPlaceholder: '输入您的问题... (Ctrl+Enter 提交)',
    resultsCount: '结果数量',
    search: '搜索',
    searching: '搜索中...',
    answer: 'AI 回答',
    sources: '参考来源',
    source: '来源',
    noResults: '未找到相关文档，请尝试其他查询。',
    createSuccess: '知识库创建成功',
    createFailed: '创建知识库失败',
    deleteSuccess: '知识库已删除',
    deleteFailed: '删除知识库失败',
    uploadSuccess: '文件上传成功',
    uploadFailed: '文件上传失败',
    queryFailed: '查询失败',
    enterName: '请输入知识库名称',
    selectFiles: '请选择要上传的文件',
    confirmDelete: '确定要删除知识库 "{name}" 吗？此操作不可撤销。',
    language: '语言',
    chinese: '中文',
    english: 'English',
    emptyCollection: '该知识库暂无文档',
    loading: '加载中...',
    invalidCollectionName: '知识库名称只能包含英文字母、数字和下划线'
  },
  en: {
    title: 'RAG Vector Database',
    subtitle: 'Local Semantic Search & Document Q&A System',
    collections: 'Collections',
    newCollection: 'New Collection',
    collectionName: 'Collection Name',
    collectionPlaceholder: 'Enter collection name...',
    create: 'Create',
    cancel: 'Cancel',
    noCollections: 'No collections yet. Create one to get started!',
    documents: 'documents',
    delete: 'Delete',
    uploadTitle: 'Upload Documents',
    selectCollectionFirst: 'Select a collection to upload documents',
    dragDrop: 'Drag & drop files here or click to select',
    supportedFormats: 'Supported formats: TXT, PDF, DOCX',
    upload: 'Upload',
    files: 'files',
    uploading: 'Uploading...',
    queryTitle: 'Query Knowledge Base',
    selectCollectionQuery: 'Select a collection to start querying',
    askQuestion: 'Ask a question',
    queryPlaceholder: 'Type your question... (Ctrl+Enter to submit)',
    resultsCount: 'Results count',
    search: 'Search',
    searching: 'Searching...',
    answer: 'AI Answer',
    sources: 'Sources',
    source: 'Source',
    noResults: 'No relevant documents found. Please try a different query.',
    createSuccess: 'Collection created successfully',
    createFailed: 'Failed to create collection',
    deleteSuccess: 'Collection deleted successfully',
    deleteFailed: 'Failed to delete collection',
    uploadSuccess: 'Files uploaded successfully',
    uploadFailed: 'Failed to upload files',
    queryFailed: 'Query failed',
    enterName: 'Please enter a collection name',
    selectFiles: 'Please select files to upload',
    confirmDelete: 'Are you sure you want to delete "{name}"? This action cannot be undone.',
    language: 'Language',
    chinese: '中文',
    english: 'English',
    emptyCollection: 'No documents in this collection yet',
    loading: 'Loading...',
    invalidCollectionName: 'Collection name can only contain English letters, numbers, and underscores'
  }
}

let currentLang: Language = (localStorage.getItem('lang') as Language) || 'zh'

export function getLang(): Language {
  return currentLang
}

export function setLang(lang: Language): void {
  currentLang = lang
  localStorage.setItem('lang', lang)
  window.dispatchEvent(new CustomEvent('langChange', { detail: lang }))
}

export function t(key: keyof typeof translations.zh): string {
  return translations[currentLang][key] || translations.en[key] || key
}
