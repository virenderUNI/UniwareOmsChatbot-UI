export interface DashboardStats {
  revenue: number;
  noOfItems: number;
}

export interface UniwareDashboardResponse {
  yesterday: DashboardStats;
  dayBeforeYesterday: DashboardStats;
  lastMonth: DashboardStats;
  thisMonth: DashboardStats;
  yesterdaySameDayLastWeek: DashboardStats;
  today: DashboardStats;
  createdAt: string;
}

export interface DashboardData {
  // Today's data
  completedToday: number;
  revenue: number;
  revenueChange: number;
  ordersChange: number;
  
  // Monthly data
  thisMonthRevenue: number;
  thisMonthOrders: number;
  thisMonthRevenueChange: number;
  thisMonthOrdersChange: number;
  
  // State
  isLoading: boolean;
  error: string | null;
  lastUpdated: Date | null;
}

export interface DashboardCardProps {
  title: string;
  value: string | number;
  change: string;
  icon: string;
  iconBgColor: string;
  iconColor: string;
  isLoading?: boolean;
}
