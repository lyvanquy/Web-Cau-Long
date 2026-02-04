import { api } from './api';
import { VietnameseLocation } from '@/types/user.types';

export const locationApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getProvinces: builder.query<VietnameseLocation[], void>({
      query: () => ({
        url: '/locations/provinces',
        method: 'GET',
      }),
      transformResponse: (response: any) => {
        if (response?.status === 'success') {
          return response.data;
        }
        return [];
      },
      providesTags: ['Location'],
    }),

    getWardsByProvince: builder.query<VietnameseLocation[], number>({
      query: (provinceId) => ({
        url: `/locations/wards/${provinceId}`,
        method: 'GET',
      }),
      transformResponse: (response: any) => {
        if (response?.status === 'success') {
          return response.data;
        }
        return [];
      },
      providesTags: ['Location'],
    }),

    getLocationHierarchy: builder.query<VietnameseLocation[], void>({
      query: () => ({
        url: '/locations/hierarchy',
        method: 'GET',
      }),
      transformResponse: (response: any) => {
        if (response?.status === 'success') {
          return response.data;
        }
        return [];
      },
      providesTags: ['Location'],
    }),

    searchLocations: builder.query<
      VietnameseLocation[],
      { query: string; type?: 'province' | 'ward' }
    >({
      query: ({ query, type }) => ({
        url: '/locations/search',
        method: 'GET',
        params: { q: query, type },
      }),
      transformResponse: (response: any) => {
        if (response?.status === 'success') {
          return response.data;
        }
        return [];
      },
      providesTags: ['Location'],
    }),
  }),
  overrideExisting: false,
});

export const {
  useGetProvincesQuery,
  useGetWardsByProvinceQuery,
  useGetLocationHierarchyQuery,
  useSearchLocationsQuery,
} = locationApi;