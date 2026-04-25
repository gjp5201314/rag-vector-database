import axios from 'axios'

const API_BASE = '/api'

const apiClient = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json',
  },
})

export const api = {
  async getCollections() {
    const response = await apiClient.get('/collections')
    return response.data
  },

  async createCollection(name: string) {
    const response = await apiClient.post('/collections', null, {
      params: { name }
    })
    return response.data
  },

  async deleteCollection(name: string) {
    const response = await apiClient.delete(`/collections/${name}`)
    return response.data
  },

  async uploadDocuments(collectionName: string, files: File[]) {
    const formData = new FormData()
    files.forEach(file => {
      formData.append('files', file)
    })

    const response = await apiClient.post(
      `/collections/${collectionName}/upload`,
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    )
    return response.data
  },

  async queryDocuments(collectionName: string, query: string, topK: number = 5) {
    const response = await apiClient.post(`/collections/${collectionName}/query`, {
      query,
      top_k: topK
    })
    return response.data
  },

  async healthCheck() {
    const response = await apiClient.get('/health')
    return response.data
  }
}

export default api
