import { apiSlice } from "./apiSlice";

const USERS_URL = "/users";

export const userApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    login: builder.mutation({
      query: (data) => ({
        url: `${USERS_URL}/auth`,
        method: "POST",
        body: data,
      }),
    }),
    logout: builder.mutation({
      query: () => ({
        url: `${USERS_URL}/logout`,
        method: "POST",
      }),
    }),
    register: builder.mutation({
      query: (data) => ({
        url: USERS_URL,
        method: "POST",
        body: data,
      }),
    }),
    getUsers: builder.query({
      query: () => USERS_URL,
      providesTags: ["User"],
    }),
    getUserById: builder.query({
      query: (userId) => `${USERS_URL}/${userId}`,
      providesTags: (_result, _error, userId) => [
        { type: "User", id: userId },
      ],
    }),
    getProfile: builder.query({
      query: () => `${USERS_URL}/profile`,
      providesTags: ["Profile"],
    }),
    updateProfile: builder.mutation({
      query: (data) => ({
        url: `${USERS_URL}/profile`,
        method: "PUT",
        body: data,
      }),
      invalidatesTags: ["Profile", "User", "Article"],
    }),
  }),
});

export const {
  useLoginMutation,
  useLogoutMutation,
  useGetUsersQuery,
  useGetUserByIdQuery,
  useGetProfileQuery,
  useRegisterMutation,
  useUpdateProfileMutation,
} = userApiSlice;
