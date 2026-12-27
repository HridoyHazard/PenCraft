import { apiSlice } from "./apiSlice";

const ARTICLE_URL = "/articles";

export const articleApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    createArticle: builder.mutation({
      query: (data) => ({
        url: ARTICLE_URL,
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["Article", "Stats"],
    }),
    getArticles: builder.query({
      query: ({ page = 1, limit = 9, search = "" } = {}) => ({
        url: ARTICLE_URL,
        params: { page, limit, ...(search ? { search } : {}) },
      }),
      providesTags: ["Article"],
    }),
    getArticleById: builder.query({
      query: (articleId) => `${ARTICLE_URL}/${articleId}`,
      providesTags: (_result, _error, articleId) => [
        { type: "Article", id: articleId },
      ],
    }),
    getArticleByAuthorId: builder.query({
      query: ({ authorId, page = 1, limit = 6 }) => ({
        url: `${ARTICLE_URL}/author/${authorId}`,
        params: { page, limit },
      }),
      providesTags: ["Article"],
    }),
    getArticleStats: builder.query({
      query: () => `${ARTICLE_URL}/stats/overview`,
      providesTags: ["Stats"],
    }),
    updateArticle: builder.mutation({
      query: ({ id, ...data }) => ({
        url: `${ARTICLE_URL}/${id}`,
        method: "PUT",
        body: data,
      }),
      invalidatesTags: ["Article", "Stats"],
    }),
    deleteArticle: builder.mutation({
      query: (articleId) => ({
        url: `${ARTICLE_URL}/${articleId}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Article", "Stats"],
    }),
  }),
});

export const {
  useCreateArticleMutation,
  useGetArticlesQuery,
  useDeleteArticleMutation,
  useGetArticleByIdQuery,
  useUpdateArticleMutation,
  useGetArticleByAuthorIdQuery,
  useGetArticleStatsQuery,
} = articleApiSlice;
