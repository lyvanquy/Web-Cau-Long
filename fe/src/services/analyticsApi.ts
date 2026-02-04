import { api } from './api';

// Analytics types
export interface AnalyticsOverview {
  totalUsers: number;
  totalProducts: number;
  totalOrders: number;
  totalRevenue: number;
}

export interface AnalyticsMonthly {
  orders: number;
  revenue: number;
}

export interface AnalyticsTopProduct {
  product: {
    id: string;
    name: string;
    images: string[];
    price: number;
  };
  totalSold: number;
  totalRevenue: number;
}

export interface BasicAnalyticsData {
  overview: AnalyticsOverview;
  monthly: AnalyticsMonthly;
  topProducts: AnalyticsTopProduct[];
  timestamp: string;
}

export interface BasicAnalyticsResponse {
  status: string;
  message: string;
  data: BasicAnalyticsData;
}

export interface ChartDataPoint {
  date: string;
  dateFormatted: string;
  orderCount: number;
  revenue: number;
  deliveredOrders: number;
}

export interface ChartPeriod {
  startDate: string;
  endDate: string;
  days: number;
}

export interface ChartSummary {
  totalOrders: number;
  totalRevenue: number;
  totalDeliveredOrders: number;
  avgDailyOrders: string;
  avgDailyRevenue: string;
}

export interface ChartAnalyticsData {
  chartData: ChartDataPoint[];
  period: ChartPeriod;
  summary: ChartSummary;
  timestamp: string;
}

export interface ChartAnalyticsResponse {
  status: string;
  message: string;
  data: ChartAnalyticsData;
}

export interface ChartDataQuery {
  startDate?: string;
  endDate?: string;
}

// Enhanced chart types
export interface MonthlyChartData {
  month: string;
  monthKey: string;
  orderCount: number;
  revenue: number;
}

export interface StatusChartData {
  status: string;
  count: number;
  value: number;
  percentage: string;
}

export interface HeatmapChartData {
  week: number;
  day: string;
  dayIndex: number;
  activity: number;
  date: string | null;
}

export interface EnhancedChartData {
  period: {
    startDate: string;
    endDate: string;
  };
  monthlyChart: MonthlyChartData[];
  statusChart: StatusChartData[];
  heatmapChart: HeatmapChartData[];
  summary: {
    totalMonths: number;
    totalStatuses: number;
    heatmapDays: number;
  };
  timestamp: string;
}

export interface EnhancedChartResponse {
  status: string;
  message: string;
  data: EnhancedChartData;
}

// Customer Analytics types
export interface CustomerLTVData {
  id: string;
  name: string;
  email: string;
  joinDate: string;
  totalSpent: number;
  totalOrders: number;
  averageOrderValue: number;
  ltv: number;
}

export interface CustomerSegment {
  segment: 'VIP' | 'Premium' | 'Regular' | 'New';
  customerCount: number;
  avgLTV: number;
}

export interface CustomerGrowth {
  newCustomers: number;
  returningCustomers: number;
  totalActive: number;
}

export interface PurchaseFrequency {
  frequency: string;
  customerCount: number;
}

export interface MonthlyGrowth {
  month: string;
  newCustomers: number;
}

export interface CustomerAnalyticsData {
  customerLTV: CustomerLTVData[];
  customerSegments: CustomerSegment[];
  customerGrowth: CustomerGrowth;
  purchaseFrequency: PurchaseFrequency[];
  monthlyGrowth: MonthlyGrowth[];
  summary: {
    totalCustomers: number;
    totalSegments: number;
    analysisDate: string;
  };
}

export interface CustomerAnalyticsResponse {
  status: string;
  message: string;
  data: CustomerAnalyticsData;
}

// Cohort Analysis types
export interface CohortData {
  cohort: string;
  cohortDate: string;
  cohortSize: number;
  retentionCounts: number[];
  retentionPercentages: string[];
  users: Array<{
    id: string;
    name: string;
    email: string;
    joinDate: string;
    firstOrderDate: string | null;
  }>;
}

export interface CohortOverallMetrics {
  totalCohorts: number;
  totalUsers: number;
  avgRetentionMonth1: string;
  avgRetentionMonth3: string;
  avgRetentionMonth6: string;
  avgRetentionMonth12: string;
}

export interface CohortHeatmapData {
  cohort: string;
  period: number;
  value: number;
  displayValue: string;
  users: number;
}

export interface CohortAnalysisData {
  cohorts: CohortData[];
  overallMetrics: CohortOverallMetrics;
  heatmapData: CohortHeatmapData[];
  analysisConfig: {
    startDate: string;
    endDate: string;
    period: string;
    periodsAnalyzed: number;
  };
  summary: {
    totalCohorts: number;
    totalUsersAnalyzed: number;
    analysisDate: string;
  };
}

export interface CohortAnalysisResponse {
  status: string;
  message: string;
  data: CohortAnalysisData;
}

export interface CohortAnalysisQuery {
  startDate?: string;
  endDate?: string;
  period?: 'month' | 'week';
}

export const analyticsApi = api.injectEndpoints({
  endpoints: (builder) => ({
    // Get basic analytics overview
    getBasicAnalytics: builder.query<BasicAnalyticsResponse, void>({
      query: () => ({
        url: '/admin/analytics/basic',
        method: 'GET',
      }),
      providesTags: ['Analytics'],
    }),

    // Get chart data with optional date range
    getChartData: builder.query<ChartAnalyticsResponse, ChartDataQuery | void>({
      query: (params = {}) => ({
        url: '/admin/analytics/charts',
        method: 'GET',
        params,
      }),
      providesTags: ['AnalyticsChart'],
    }),

    // Get enhanced chart data (bar, pie, heatmap)
    getEnhancedChartData: builder.query<EnhancedChartResponse, ChartDataQuery | void>({
      query: (params = {}) => ({
        url: '/admin/analytics/enhanced-charts',
        method: 'GET',
        params,
      }),
      providesTags: ['EnhancedAnalyticsChart'],
    }),

    // Get customer analytics and LTV data
    getCustomerAnalytics: builder.query<CustomerAnalyticsResponse, void>({
      query: () => ({
        url: '/admin/analytics/customers',
        method: 'GET',
      }),
      providesTags: ['CustomerAnalytics'],
    }),

    // Get cohort analysis data
    getCohortAnalysis: builder.query<CohortAnalysisResponse, CohortAnalysisQuery | void>({
      query: (params = {}) => ({
        url: '/admin/analytics/cohort',
        method: 'GET',
        params,
      }),
      providesTags: ['CohortAnalysis'],
    }),

    // Test analytics permission
    testAnalyticsPermission: builder.query<any, void>({
      query: () => ({
        url: '/admin/analytics/test',
        method: 'GET',
      }),
      providesTags: ['Analytics'],
    }),
  }),
});

export const { 
  useGetBasicAnalyticsQuery, 
  useGetChartDataQuery,
  useGetEnhancedChartDataQuery,
  useGetCustomerAnalyticsQuery,
  useGetCohortAnalysisQuery,
  useTestAnalyticsPermissionQuery
} = analyticsApi;