import { api } from './api';

export interface CreateSepayPaymentRequest {
  amount: number;
  orderId: string;
  customerName?: string;
}

export interface SepayPaymentInfo {
  qrUrl: string;
  bankAccount: string;
  bankName: string;
  accountHolder: string;
  amount: number;
  description: string;
  orderId: string;
  paymentMethod: string;
  instructions: string[];
  manualTransferInfo: {
    bankName: string;
    accountNumber: string;
    accountHolder: string;
    amount: string;
    description: string;
  };
  createdAt: string;
  expiresAt: string;
  status: string;
}

export interface CreateSepayPaymentResponse {
  status: string;
  data: SepayPaymentInfo;
}

export interface SepayPaymentStatusResponse {
  status: string;
  data: {
    orderId: string;
    paymentStatus: string;
    orderStatus: string;
    paymentMethod: string;
    transactionId?: string;
  };
}

export const sepayApi = api.injectEndpoints({
  endpoints: (builder) => ({
    // Tạo thanh toán SePay
    createSepayPayment: builder.mutation<
      CreateSepayPaymentResponse,
      CreateSepayPaymentRequest
    >({
      query: (data) => ({
        url: '/payment/sepay/create-payment',
        method: 'POST',
        body: data,
      }),
    }),

    // Kiểm tra trạng thái thanh toán SePay
    getSepayPaymentStatus: builder.query<SepayPaymentStatusResponse, string>({
      query: (orderId) => ({
        url: `/payment/sepay/status/${orderId}`,
        method: 'GET',
      }),
      // Polling mỗi 5 giây để check trạng thái
      pollingInterval: 5000,
      // Invalidate cache khi order được update
      providesTags: (result, error, orderId) => [
        { type: 'Order', id: orderId },
        { type: 'SepayPayment', id: orderId }
      ],
    }),
  }),
});

export const {
  useCreateSepayPaymentMutation,
  useGetSepayPaymentStatusQuery,
  useLazyGetSepayPaymentStatusQuery,
} = sepayApi;