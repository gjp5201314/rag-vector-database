import { useState } from 'react'
import { Search, Send, Loader } from 'lucide-react'
import { api } from '../api'
import { t } from '../i18n'

interface QueryInterfaceProps {
  collectionName: string | null
  showToast: (message: string, type: 'success' | 'error') => void
}

interface SourceDocument {
  content: string
  metadata: { filename?: string; chunk_index?: number }
  score: number
}

export default function QueryInterface({ collectionName, showToast }: QueryInterfaceProps) {
  const [query, setQuery] = useState('')
  const [topK, setTopK] = useState(5)
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<{
    answer: string
    sources: SourceDocument[]
  } | null>(null)

  const handleQuery = async () => {
    if (!collectionName) {
      showToast(t('selectCollectionQuery'), 'error')
      return
    }
    if (!query.trim()) {
      showToast(t('askQuestion'), 'error')
      return
    }

    setLoading(true)
    try {
      const response = await api.queryDocuments(collectionName, query, topK)
      setResult({
        answer: response.answer,
        sources: response.sources
      })
    } catch (error) {
      showToast(t('queryFailed'), 'error')
    } finally {
      setLoading(false)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && e.ctrlKey) {
      handleQuery()
    }
  }

  if (!collectionName) {
    return (
      <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '2rem' }}>
        {t('selectCollectionQuery')}
      </p>
    )
  }

  return (
    <div className="query-section">
      <div className="form-group">
        <label>{t('askQuestion')}</label>
        <textarea
          className="input query-input"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={t('queryPlaceholder')}
          disabled={loading}
        />
      </div>

      <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
        <div className="form-group" style={{ marginBottom: 0 }}>
          <label>{t('resultsCount')}</label>
          <input
            type="number"
            className="input"
            style={{ width: '100px' }}
            value={topK}
            onChange={(e) => setTopK(parseInt(e.target.value) || 5)}
            min={1}
            max={20}
            disabled={loading}
          />
        </div>
        <button
          className="button"
          onClick={handleQuery}
          disabled={loading}
          style={{ flex: 1 }}
        >
          {loading ? <Loader size={16} className="loading" /> : <Send size={16} />}
          {loading ? t('searching') : t('search')}
        </button>
      </div>

      {result && (
        <div className="results">
          <h3 style={{ marginTop: '1.5rem', marginBottom: '1rem' }}>{t('answer')}</h3>
          <div className="answer-box">{result.answer}</div>

          {result.sources.length > 0 && (
            <>
              <h3 style={{ marginBottom: '1rem' }}>
                {t('sources')} ({result.sources.length})
              </h3>
              <div className="sources">
                {result.sources.map((source, index) => (
                  <div key={index} className="source-card">
                    <h4>
                      {t('source')} {index + 1}
                      {source.metadata?.filename && (
                        <span className="badge" style={{ marginLeft: '0.5rem' }}>
                          {source.metadata.filename}
                        </span>
                      )}
                    </h4>
                    <p>{source.content}</p>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  )
}
