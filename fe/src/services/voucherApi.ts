import { api } from './api';

export interface Voucher {
  id: string;
  code: string;
  name: string;
  description: string;
  type: 'percentage' | 'fixed_amount' | 'free_shipping';
  value: number;
  minOrderValue?: number;
  maxDiscount?: number;
  startDate: string;
  endDate: string;
  isActive: boolean;
  usageLimit?: number;
  usedCount: number;
  userLimit: 'all' | 'first_time' | 'existing';
  potentialDiscount?: number;
  canUse?: boolean;
}

export interface VoucherValidationRequest {
  code: string;
  orderValue: number;
  shippingCost?: number;
}

export interface VoucherValidationResponse {
  success: boolean;
  data?: {
    voucher: Voucher;
    discount: number;
    message: string;
  };
  error?: string;
}

export interface AvailableVouchersParams {
  orderValue?: number;
  shippingCost?: number;
}

export interface CreateVoucherRequest {
  code: string;
  name: string;
  description?: string;
  type: 'percentage' | 'fixed_amount' | 'free_shipping';
  value: number;
  minOrderValue?: number;
  maxDiscount?: number;
  startDate: string;
  endDate: string;
  isActive?: boolean;
  usageLimit?: number;
  userLimit?: 'all' | 'first_time' | 'existing';
  applicableCategories?: string[];
}

export const voucherApi = api.injectEndpoints({
  endpoints: (builder) => ({
    // Customer endpoints
    validateVoucher: builder.mutation<VoucherValidationResponse, VoucherValidationRequest>({
      query: (data) => ({
        url: '/vouchers/validate',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['Order'], // Invalidate orders if voucher affects pricing
    }),

    getAvailableVouchers: builder.query<{ success: boolean; data: Voucher[] }, AvailableVouchersParams>({
      query: (params) => {
        const searchParams = new URLSearchParams();
        if (params.orderValue) searchParams.append('orderValue', params.orderValue.toString());
        if (params.shippingCost) searchParams.append('shippingCost', params.shippingCost.toString());
        
        return {
          url: `/vouchers/available${searchParams.toString() ? `?${searchParams.toString()}` : ''}`,
          method: 'GET',
        };
      },
      providesTags: ['Voucher'],
    }),

    getNewUserVoucher: builder.query<{ success: boolean; data: Voucher | null; message: string }, void>({
      query: () => ({
        url: '/vouchers/new-user',
        method: 'GET',
      }),
      providesTags: ['Voucher'],
    }),

    // Admin endpoints
    getAllVouchers: builder.query<
      { 
        success: boolean; 
        data: { 
          vouchers: Voucher[]; 
          pagination: {
            total: number;
            page: number;
            limit: number;
            totalPages: number;
          };
        };
      }, 
      {
        page?: number;
        limit?: number;
        search?: string;
        isActive?: boolean;
        type?: string;
        sortBy?: string;
        sortOrder?: 'ASC' | 'DESC';
      }
    >({
      query: (params) => {
        const searchParams = new URLSearchParams();
        if (params.page) searchParams.append('page', params.page.toString());
        if (params.limit) searchParams.append('limit', params.limit.toString());
        if (params.search) searchParams.append('search', params.search);
        if (params.isActive !== undefined) searchParams.append('isActive', params.isActive.toString());
        if (params.type) searchParams.append('type', params.type);
        if (params.sortBy) searchParams.append('sortBy', params.sortBy);
        if (params.sortOrder) searchParams.append('sortOrder', params.sortOrder);

        return {
          url: `/vouchers/admin?${searchParams.toString()}`,
          method: 'GET',
        };
      },
      providesTags: ['Voucher'],
    }),

    createVoucher: builder.mutation<{ success: boolean; data: Voucher; message: string }, CreateVoucherRequest>({
      query: (data) => ({
        url: '/vouchers/admin',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['Voucher'],
    }),

    updateVoucher: builder.mutation<
      { success: boolean; data: Voucher; message: string }, 
      { id: string; data: Partial<CreateVoucherRequest> }
    >({
      query: ({ id, data }) => ({
        url: `/vouchers/admin/${id}`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: ['Voucher'],
    }),

    deleteVoucher: builder.mutation<{ success: boolean; message: string }, string>({
      query: (id) => ({
        url: `/vouchers/admin/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Voucher'],
    }),

    getVoucherStats: builder.query<
      {
        success: boolean;
        data: {
          totalVouchers: number;
          activeVouchers: number;
          expiredVouchers: number;
          mostUsedVouchers: Array<{
            code: string;
            name: string;
            usedCount: number;
            usageLimit?: number;
          }>;
        };
      },
      void
    >({
      query: () => ({
        url: '/vouchers/admin/stats',
        method: 'GET',
      }),
      providesTags: ['Voucher'],
    }),
  }),
});

export const {
  // Customer hooks
  useValidateVoucherMutation,
  useGetAvailableVouchersQuery,
  useGetNewUserVoucherQuery,
  
  // Admin hooks
  useGetAllVouchersQuery,
  useCreateVoucherMutation,
  useUpdateVoucherMutation,
  useDeleteVoucherMutation,
  useGetVoucherStatsQuery,
} = voucherApi;