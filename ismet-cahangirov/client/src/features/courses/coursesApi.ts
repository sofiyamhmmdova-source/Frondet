import { apiSlice } from '../../app/apiSlice'
import { courses as localCourses, type Course } from '../../data/courseData'

type AiMessage = { role: 'user' | 'assistant'; text: string }
type AiImage = { mimeType: string; data: string }

export const coursesApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getCourses: builder.query<Course[], void>({
      query: () => '/courses',
      transformResponse: (serverCourses: Course[]) => serverCourses.map((serverCourse) => {
        const localCourse = localCourses.find((course) => course.id === serverCourse.id)
        return localCourse
          ? { ...serverCourse, title: localCourse.title, category: localCourse.category }
          : serverCourse
      }),
    }),
    askAi: builder.mutation<{ answer: string }, { question: string; history: AiMessage[]; image?: AiImage }>({
      query: (body) => ({
        url: '/ai/chat',
        method: 'POST',
        body,
      }),
    }),
    login: builder.mutation({
      query: (credentials: { email: string; password: string }) => ({
        url: '/auth/login',
        method: 'POST',
        body: credentials,
      }),
    }),
    register: builder.mutation({
      query: (payload: { name: string; email: string; password: string }) => ({
        url: '/auth/register',
        method: 'POST',
        body: payload,
      }),
    }),
    getDashboard: builder.query({
      query: () => '/dashboard',
    }),
  }),
})

export const { useAskAiMutation, useGetCoursesQuery, useLoginMutation, useRegisterMutation, useGetDashboardQuery } = coursesApi
