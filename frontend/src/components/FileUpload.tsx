import { useState, useCallback } from 'react'
import { Upload, FileText, X } from 'lucide-react'
import { api } from '../api'
import { t } from '../i18n'

interface FileUploadProps {
  collectionName: string | null
  onUploadSuccess: () => void
  showToast: (message: string, type: 'success' | 'error') => void
}

interface UploadedFile {
  name: string
  status: 'pending' | 'uploading' | 'success' | 'error'
}

export default function FileUpload({ collectionName, onUploadSuccess, showToast }: FileUploadProps) {
  const [files, setFiles] = useState<File[]>([])
  const [uploading, setUploading] = useState(false)
  const [isDragging, setIsDragging] = useState(false)
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([])

  const handleFiles = useCallback((newFiles: File[]) => {
    const validFiles = newFiles.filter(file => {
      const ext = file.name.split('.').pop()?.toLowerCase()
      return ext && ['txt', 'pdf', 'docx'].includes(ext)
    })
    setFiles(prev => [...prev, ...validFiles])
    setUploadedFiles(prev => [
      ...prev,
      ...validFiles.map(f => ({ name: f.name, status: 'pending' as const }))
    ])
  }, [])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    handleFiles(Array.from(e.dataTransfer.files))
  }, [handleFiles])

  const handleFileInput = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      handleFiles(Array.from(e.target.files))
    }
  }, [handleFiles])

  const removeFile = (index: number) => {
    setFiles(prev => prev.filter((_, i) => i !== index))
    setUploadedFiles(prev => prev.filter((_, i) => i !== index))
  }

  const handleUpload = async () => {
    if (!collectionName) {
      showToast(t('selectCollectionFirst'), 'error')
      return
    }
    if (files.length === 0) {
      showToast(t('selectFiles'), 'error')
      return
    }

    setUploading(true)
    setUploadedFiles(prev => prev.map(f => ({ ...f, status: 'uploading' as const })))

    try {
      await api.uploadDocuments(collectionName, files)
      setUploadedFiles(prev => prev.map(f => ({ ...f, status: 'success' as const })))
      setFiles([])
      onUploadSuccess()
      showToast(t('uploadSuccess'), 'success')
      setTimeout(() => setUploadedFiles([]), 3000)
    } catch (error) {
      setUploadedFiles(prev => prev.map(f => ({ ...f, status: 'error' as const })))
      showToast(t('uploadFailed'), 'error')
    } finally {
      setUploading(false)
    }
  }

  if (!collectionName) {
    return (
      <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '1rem' }}>
        {t('selectCollectionFirst')}
      </p>
    )
  }

  return (
    <div>
      <div
        className={`dropzone ${isDragging ? 'dragging' : ''}`}
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true) }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        onClick={() => document.getElementById('file-input')?.click()}
      >
        <Upload size={40} color="var(--primary)" />
        <p>{t('dragDrop')}</p>
        <p style={{ fontSize: '0.85rem', marginTop: '0.5rem' }}>
          {t('supportedFormats')}
        </p>
        <input
          id="file-input"
          type="file"
          multiple
          accept=".txt,.pdf,.docx"
          style={{ display: 'none' }}
          onChange={handleFileInput}
        />
      </div>

      {files.length > 0 && (
        <div className="file-list">
          {uploadedFiles.map((file, index) => (
            <div key={index} className="file-item">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <FileText size={16} />
                <span className="file-name">{file.name}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span className={`file-status ${file.status}`}>
                  {file.status === 'uploading' && t('uploading')}
                  {file.status === 'success' && '✓'}
                  {file.status === 'error' && '✗'}
                </span>
                <button
                  className="button button-secondary"
                  style={{ padding: '0.25rem' }}
                  onClick={() => removeFile(index)}
                  disabled={uploading}
                >
                  <X size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <button
        className="button"
        style={{ width: '100%', marginTop: '1rem' }}
        onClick={handleUpload}
        disabled={uploading || files.length === 0}
      >
        <Upload size={16} />
        {uploading ? t('uploading') : `${t('upload')} ${files.length} ${t('files')}`}
      </button>
    </div>
  )
}
