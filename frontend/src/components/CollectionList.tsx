interface CollectionListProps {
  collections: Array<{ name: string; count: number }>
  selectedCollection: string | null
  onSelect: (name: string) => void
  onDelete: (name: string) => void
  loading: boolean
}

export default function CollectionList({ 
  collections, 
  selectedCollection, 
  onSelect, 
  onDelete,
  loading 
}: CollectionListProps) {
  if (collections.length === 0) {
    return (
      <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '2rem' }}>
        No collections yet
      </p>
    )
  }

  return (
    <div className="collection-list">
      {collections.map((collection) => (
        <div
          key={collection.name}
          className={`collection-item ${selectedCollection === collection.name ? 'active' : ''}`}
          onClick={() => onSelect(collection.name)}
        >
          <div className="collection-info">
            <div className="collection-name">{collection.name}</div>
            <div className="collection-count">{collection.count} documents</div>
          </div>
          <button
            className="button button-danger"
            style={{ padding: '0.5rem' }}
            onClick={(e) => {
              e.stopPropagation()
              onDelete(collection.name)
            }}
            disabled={loading}
          >
            Delete
          </button>
        </div>
      ))}
    </div>
  )
}
