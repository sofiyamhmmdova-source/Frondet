import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'

const configuredApiBaseUrl = import.meta.env.VITE_API_BASE_URL?.trim().replace(/\/+$/, '')
const apiBaseUrl = configuredApiBaseUrl
  ? configuredApiBaseUrl.endsWith('/api')
    ? configuredApiBaseUrl
    : `${configuredApiBaseUrl}/api`
  : '/api'

export const apiSlice = createApi({
  reducerPath: 'api',
  baseQuery: fetchBaseQuery({
    baseUrl: apiBaseUrl,
    prepareHeaders: (headers, { getState }) => {
      const token = (getState() as { auth: { token?: string } }).auth.token
      if (token) {
        headers.set('authorization', `Bearer ${token}`)
      }
      return headers
    },
  }),
  endpoints: () => ({}),
})
