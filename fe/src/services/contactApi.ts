import { api } from './api';

// Contact form data interface
export interface ContactFormData {
  name: string;
  email: string;
  subject: 'general' | 'support' | 'feedback' | 'partnership';
  message: string;
}

// Contact response interface
export interface Contact {
  id: string;
  name: string;
  email: string;
  subject: 'general' | 'support' | 'feedback' | 'partnership';
  message: string;
  status: 'pending' | 'in_progress' | 'resolved' | 'closed';
  adminNotes?: string;
  respondedAt?: string;
  isRead: boolean;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  createdAt: string;
  updatedAt: string;
}

// API response interfaces
export interface ContactResponse {
  status: 'success';
  message: string;
  data: {
    contact: Contact;
  };
}

export interface ContactListResponse {
  status: 'success';
  data: {
    contacts: Contact[];
    pagination: {
      currentPage: number;
      totalPages: number;
      totalItems: number;
      hasNextPage: boolean;
      hasPrevPage: boolean;
    };
  };
}

export interface ContactStatsResponse {
  status: 'success';
  data: {
    overview: {
      total: number;
      pending: number;
      inProgress: number;
      resolved: number;
      unread: number;
      recent: number;
    };
    bySubject: Array<{
      subject: string;
      count: number;
    }>;
  };
}

export const contactApi = api.injectEndpoints({
  endpoints: (builder) => ({
    // Public endpoint - Create new contact message
    createContact: builder.mutation<ContactResponse, ContactFormData>({
      query: (contactData) => ({
        url: '/contact',
        method: 'POST',
        body: contactData,
      }),
      invalidatesTags: ['Contact'],
    }),

    // Admin endpoints - Get all contacts with filters
    getAllContacts: builder.query<ContactListResponse, {
      page?: number;
      limit?: number;
      status?: 'pending' | 'in_progress' | 'resolved' | 'closed';
      subject?: 'general' | 'support' | 'feedback' | 'partnership';
      search?: string;
      sortBy?: 'createdAt' | 'name' | 'email' | 'subject' | 'status' | 'priority';
      sortOrder?: 'ASC' | 'DESC';
    } | void>({
      query: (params = {}) => {
        const queryParams = new URLSearchParams();
        if (params.page) queryParams.append('page', params.page.toString());
        if (params.limit) queryParams.append('limit', params.limit.toString());
        if (params.status) queryParams.append('status', params.status);
        if (params.subject) queryParams.append('subject', params.subject);
        if (params.search) queryParams.append('search', params.search);
        if (params.sortBy) queryParams.append('sortBy', params.sortBy);
        if (params.sortOrder) queryParams.append('sortOrder', params.sortOrder);

        return {
          url: `/contact?${queryParams.toString()}`,
          method: 'GET',
        };
      },
      providesTags: ['Contact'],
    }),

    // Admin endpoint - Get single contact by ID
    getContactById: builder.query<ContactResponse, string>({
      query: (id) => ({
        url: `/contact/${id}`,
        method: 'GET',
      }),
      providesTags: (result, error, id) => [{ type: 'Contact', id }],
    }),

    // Admin endpoint - Update contact status
    updateContactStatus: builder.mutation<ContactResponse, {
      id: string;
      status?: 'pending' | 'in_progress' | 'resolved' | 'closed';
      adminNotes?: string;
      priority?: 'low' | 'medium' | 'high' | 'urgent';
    }>({
      query: ({ id, ...updateData }) => ({
        url: `/contact/${id}/status`,
        method: 'PUT',
        body: updateData,
      }),
      invalidatesTags: (result, error, { id }) => [
        { type: 'Contact', id },
        'Contact',
      ],
    }),

    // Admin endpoint - Delete contact
    deleteContact: builder.mutation<{ status: 'success'; message: string }, string>({
      query: (id) => ({
        url: `/contact/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Contact'],
    }),

    // Admin endpoint - Get contact statistics
    getContactStats: builder.query<ContactStatsResponse, void>({
      query: () => ({
        url: '/contact/stats',
        method: 'GET',
      }),
      providesTags: ['Contact'],
    }),
  }),
});

// Export hooks for use in components
export const {
  useCreateContactMutation,
  useGetAllContactsQuery,
  useGetContactByIdQuery,
  useUpdateContactStatusMutation,
  useDeleteContactMutation,
  useGetContactStatsQuery,
} = contactApi;