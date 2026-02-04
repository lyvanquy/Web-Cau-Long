import { api } from './api';

// Tracking API endpoints
export const trackingApi = api.injectEndpoints({
  endpoints: (builder) => ({
    // Get all orders for tracking management (admin only)
    getAllOrdersForTracking: builder.query<
      {
        status: string;
        data: {
          orders: any[];
          total: number;
          page: number;
          totalPages: number;
        };
      },
      { page?: number; limit?: number; status?: string; stepName?: string }
    >({
      query: ({ page = 1, limit = 10, status, stepName } = {}) => ({
        url: '/tracking/admin/orders',
        method: 'GET',
        params: { page, limit, status, stepName },
      }),
      providesTags: ['Tracking'],
    }),

    // Update tracking step (admin only)
    updateTrackingStep: builder.mutation<
      { status: string; message: string; data: any },
      {
        stepId: string;
        data: {
          status?: string;
          completedAt?: string;
          estimatedTime?: string;
          location?: string;
          description?: string;
          shipperName?: string;
          shipperPhone?: string;
          proofImages?: string[];
          hasIssue?: boolean;
          issueReason?: string;
          issueType?: string;
          estimatedResolution?: string;
          adminNotes?: string;
        };
      }
    >({
      query: ({ stepId, data }) => ({
        url: `/tracking/admin/steps/${stepId}`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: ['Tracking', 'Order'],
    }),

    // Initialize tracking for order (admin only)
    initializeOrderTracking: builder.mutation<
      { status: string; message: string; data: any },
      string
    >({
      query: (orderId) => ({
        url: `/tracking/admin/orders/${orderId}/initialize`,
        method: 'POST',
      }),
      invalidatesTags: ['Tracking', 'Order'],
    }),

    // Get tracking statistics (admin only)
    getTrackingStatistics: builder.query<
      {
        status: string;
        data: {
          stepStats: Array<{ stepName: string; status: string; count: number }>;
          issueStats: Array<{ issueType: string; count: number }>;
        };
      },
      void
    >({
      query: () => ({
        url: '/tracking/admin/statistics',
        method: 'GET',
      }),
      providesTags: ['Tracking'],
    }),
  }),
});

export const {
  useGetAllOrdersForTrackingQuery,
  useUpdateTrackingStepMutation,
  useInitializeOrderTrackingMutation,
  useGetTrackingStatisticsQuery,
} = trackingApi;