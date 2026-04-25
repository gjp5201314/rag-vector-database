import { useState, useEffect, useCallback } from 'react'
import { api } from './api'
import FileUpload from './components/FileUpload'
import QueryInterface from './components/QueryInterface'
import { Database, Search, Plus, Trash2, Globe } from 'lucide-react'
import { t, getLang, setLang, Language } from './i18n'

interface Collection {
  name: string
  count: number
}

function App() {
  const [collections, setCollections] = useState<Collection[]>([])
  const [selectedCollection, setSelectedCollection] = useState<string | null>(null)
  const [newCollectionName, setNewCollectionName] = useState('')
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [loading, setLoading] = useState(false)
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null)
  const [lang, setLangState] = useState<Language>(getLang())

  useEffect(() => {
    fetchCollections()
    const handler = () => setLangState(getLang())
    window.addEventListener('langChange', handler)
    return () => window.removeEventListener('langChange', handler)
  }, [])

  const fetchCollections = async () => {
    try {
      const data = await api.getCollections()
      setCollections(data)
    } catch {
      showToast(t('queryFailed'), 'error')
    }
  }

  const handleLangChange = useCallback(() => {
    const newLang = lang === 'zh' ? 'en' : 'zh'
    setLang(newLang)
    setLangState(newLang)
  }, [lang])

  const createCollection = async () => {
    if (!newCollectionName.trim()) {
      showToast(t('enterName'), 'error')
      return
    }
    if (!/^[a-zA-Z0-9_]+$/.test(newCollectionName.trim())) {
      showToast(t('invalidCollectionName'), 'error')
      return
    }
    setLoading(true)
    try {
      await api.createCollection(newCollectionName)
      setNewCollectionName('')
      setShowCreateForm(false)
      await fetchCollections()
      showToast(t('createSuccess'), 'success')
    } catch {
      showToast(t('createFailed'), 'error')
    } finally {
      setLoading(false)
    }
  }

  const deleteCollection = async (name: string, e: React.MouseEvent) => {
    e.stopPropagation()
    const msg = t('confirmDelete').replace('{name}', name)
    if (!confirm(msg)) return
    setLoading(true)
    try {
      await api.deleteCollection(name)
      if (selectedCollection === name) setSelectedCollection(null)
      await fetchCollections()
      showToast(t('deleteSuccess'), 'success')
    } catch {
      showToast(t('deleteFailed'), 'error')
    } finally {
      setLoading(false)
    }
  }

  const showToast = (message: string, type: 'success' | 'error') => {
    setToast({ message, type })
    setTimeout(() => setToast(null), 3000)
  }

  return (
    <div className="app">
      <header className="header">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
          <div></div>
          <button
            className="button button-secondary"
            onClick={handleLangChange}
            style={{ padding: '0.5rem 1rem', fontSize: '0.85rem', background: 'rgba(255,255,255,0.2)' }}
          >
            <Globe size={16} /> {lang === 'zh' ? 'English' : '中文'}
          </button>
        </div>
        <h1>{t('title')}</h1>
        <p>{t('subtitle')}</p>
      </header>

      <div className="main-grid">
        <div className="sidebar">
          <div className="card">
            <h2><Database size={20} /> {t('collections')}</h2>

            <div className="actions">
              <button className="button" onClick={() => setShowCreateForm(true)}>
                <Plus size={16} /> {t('newCollection')}
              </button>
            </div>

            {showCreateForm && (
              <div style={{ marginTop: '1rem' }}>
                <div className="form-group">
                  <label>{t('collectionName')}</label>
                  <input
                    type="text"
                    className="input"
                    value={newCollectionName}
                    onChange={(e) => setNewCollectionName(e.target.value)}
                    placeholder={t('collectionPlaceholder')}
                  />
                </div>
                <div className="actions">
                  <button className="button" onClick={createCollection} disabled={loading}>
                    {t('create')}
                  </button>
                  <button className="button button-secondary" onClick={() => setShowCreateForm(false)}>
                    {t('cancel')}
                  </button>
                </div>
              </div>
            )}

            <div className="collection-list" style={{ marginTop: '1rem' }}>
              {collections.length === 0 ? (
                <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '2rem' }}>
                  {t('noCollections')}
                </p>
              ) : (
                collections.map((collection) => (
                  <div
                    key={collection.name}
                    className={`collection-item ${selectedCollection === collection.name ? 'active' : ''}`}
                    onClick={() => setSelectedCollection(collection.name)}
                  >
                    <div className="collection-info">
                      <div className="collection-name">{collection.name}</div>
                      <div className="collection-count">{collection.count} {t('documents')}</div>
                    </div>
                    <button
                      className="button button-danger"
                      style={{ padding: '0.5rem' }}
                      onClick={(e) => deleteCollection(collection.name, e)}
                      disabled={loading}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="card" style={{ marginTop: '1rem' }}>
            <h2><Search size={20} /> {t('uploadTitle')}</h2>
            <FileUpload
              collectionName={selectedCollection}
              onUploadSuccess={fetchCollections}
              showToast={showToast}
            />
          </div>
        </div>

        <div className="main-content">
          <div className="card">
            <h2><Database size={20} /> {t('queryTitle')}</h2>
            <QueryInterface
              collectionName={selectedCollection}
              showToast={showToast}
            />
          </div>
        </div>
      </div>

      {toast && (
        <div className={`toast ${toast.type}`}>
          {toast.message}
        </div>
      )}
    </div>
  )
}

export default App
