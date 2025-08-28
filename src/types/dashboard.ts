export type TimeRange = 'TODAY' | 'LAST_7_DAYS' | 'LAST_30_DAYS';
export type DashboardTab = 'overview' | 'analytics' | 'operations';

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

// Widget data types
export interface WidgetDatasetItem {
  title: string;
  failedOrderCount?: string;
  unverifiedOrderCount?: string;
  pendingOrderCount?: string;
  SlaBreachCount?: string;
  nearSlaBreachCount?: string;
  shipmentErrorCount?: string;
  failedNotificationCount?: string;
  channelPendencyCount?: string;
}

export interface WidgetResponse {
  generatedTime: string;
  dataset: WidgetDatasetItem[];
  createdAt: string;
}

// Top Performing Channels Widget types
export interface ChannelPerformanceRow {
  channelName: string;
  revenue: number;
  percentage: number;
}

export interface ChannelColumn {
  name: string;
  displayName: string;
  align?: string;
  dataType?: string;
}

export interface TopChannelsWidgetResponse {
  generatedTime: string;
  rows: ChannelPerformanceRow[];
  title: string;
  type: string;
  columns: ChannelColumn[];
  createdAt: string;
}

// Revenue by Days Widget types
export interface RevenueDataset {
  name: string;
  colorCode: string;
  values: number[];
}

export interface RevenueByDaysWidgetResponse {
  name: string;
  generatedTime: string;
  categories: string[];
  datasets: RevenueDataset[];
  type: string;
  yTitle: string;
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
  
  // Widget data
  widgetData: WidgetDatasetItem[];
  topChannelsData: ChannelPerformanceRow[];
  revenueByDaysData: RevenueByDaysWidgetResponse | null;
  overviewConnectorsData: OverviewConnectorsWidgetResponse | null;
  
  // API timestamps
  dashboardDataTimestamp: string | null;
  widgetDataTimestamp: string | null;
  topChannelsTimestamp: string | null;
  revenueByDaysTimestamp: string | null;
  overviewConnectorsTimestamp: string | null;
  
  // Time range selection
  selectedTimeRange: TimeRange;
  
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

export interface WidgetCardProps {
  title: string;
  value: string | number;
  icon: string;
  iconBgColor: string;
  iconColor: string;
  isLoading?: boolean;
}

// Overview Connectors Widget types
export interface ConnectorItem {
  channel: string;
  count: string;
  sourceCode?: string;
  colorCode?: string;
  code?: string;
  shortName?: string;
}

export interface ConnectorDataset {
  totalCount?: string;
  title: string;
  channelCount?: string;
  dataset: ConnectorItem[];
}

export interface OverviewConnectorsWidgetResponse {
  generatedTime: string;
  dataset: ConnectorDataset[];
  createdAt: string;
}

// Facility types
export interface Facility {
  code: string;
  name: string;
  displayName: string;
  type: 'WAREHOUSE' | 'STORE' | 'THIRD_PARTY_WAREHOUSE';
}

export interface FacilitiesResponse {
  successful: boolean;
  message: string | null;
  errors: string[] | null;
  warnings: string[] | null;
  facilityDTOList: Facility[];
  currentFacilityCode: string;
  accessibleAllFacilities: boolean;
}

export interface SwitchFacilityRequest {
  facilityCode: string;
}

export interface SwitchFacilityResponse {
  successful: boolean;
  message: string | null;
  errors: string[] | null;
  warnings: string[] | null;
}
