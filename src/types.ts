export type Language = 'id' | 'en' | 'zh';

export type SubscriptionPlanId = 'trial' | 'murah' | 'sedang' | 'lengkap';

export type TransactionCategory =
  | 'revenue'
  | 'cogs'
  | 'expense'
  | 'asset'
  | 'liability'
  | 'equity'
  | 'drawing';

export interface UserProfile {
  id: string;
  ownerName: string;
  companyName: string;
  email: string;
  personalPhone: string;
  officePhone?: string;
  address: string;
  businessType: string;
  plan: SubscriptionPlanId;
  trialExpiresAt: string;
  paymentStatus: 'trial' | 'active';
  paymentMethod?: 'qris_barcode';
  consultCallsUsed?: number;
  loginCount?: number;
  lastLoginAt?: string;
  hasCompletedTour: boolean;
  createdAt: string;
}

export interface Transaction {
  id: string;
  userId: string;
  date: string; // YYYY-MM-DD
  presetKey: string;
  description: string;
  category: TransactionCategory;
  debitAccount: string;
  creditAccount: string;
  amount: number;
  paymentMethod: 'cash' | 'bank' | 'credit';
  notes?: string;
  createdAt: string;
}

export interface BookkeepingAdjustments {
  depreciation: number;
  accruedExpense: number;
  updatedAt?: string;
}

export interface Appointment {
  id: string;
  userId: string;
  companyName: string;
  ownerName: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  topic: string;
  consultantName: string;
  status: 'requested' | 'confirmed' | 'completed' | 'rejected';
  roomId: string;
  createdAt: string;
}

export interface ConsultMessage {
  id: string;
  roomId: string;
  senderRole: 'client' | 'consultant';
  senderName: string;
  text: string;
  timestamp: string;
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface ModuleSection {
  heading: string;
  paragraphs: string[];
  howToSteps?: {
    stepTitle: string;
    detail: string;
  }[];
  example?: string;
}

export interface ModuleText {
  title: string;
  rpsLink: string;
  summary: string;
  sections: ModuleSection[];
  keyTakeaway: string;
}

export type ModuleDiagramType =
  | 'swot'
  | 'supply_demand'
  | 'global_trade'
  | 'sdg_stakeholders'
  | 'legal_forms'
  | 'poac'
  | 'motivation'
  | 'hrm_cycle'
  | 'four_p'
  | 'distribution_kpi'
  | 'it_pipeline'
  | 'accounting_6step'
  | 'central_bank'
  | 'personal_split';

export interface BusinessModule {
  id: string;
  number: number;
  imagePath: string;
  diagramType: ModuleDiagramType;
  idContent: ModuleText;
  enContent: ModuleText;
  zhContent: ModuleText;
}

export type QuestionDifficulty = 'mudah' | 'menengah' | 'sulit';

export type QuestionType = 'pilihan_ganda' | 'isian_singkat' | 'studi_kasus';

export interface GeneratedQuestionItem {
  id: number;
  question: string;
  options: string[];
  correctIndex: number;
  answerKey: string;
  steps: string[];
  hint?: string;
}

export interface StudyChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: string;
}

export interface FounderOverviewStats {
  totalUsers: number;
  payingCustomersCount: number;
  trialUsersCount: number;
  totalTransactions: number;
  totalCashFlowVolume: number;
  totalAppointments: number;
  pendingAppointments: number;
  confirmedAppointments: number;
  completedAppointments: number;
  onlineUsersCount: number;
  activeCallRoomsCount: number;
  connectedDevicesCount?: number;
  connectedFoundersCount?: number;
}

export interface PlanBreakdownItem {
  plan: SubscriptionPlanId;
  count: number;
  percentage: number;
}

export interface BusinessTypeStat {
  businessType: string;
  count: number;
  percentage: number;
}

export interface RegisteredBusinessSummary {
  id: string;
  companyName: string;
  ownerName: string;
  businessType: string;
  plan: SubscriptionPlanId;
  paymentStatus: 'trial' | 'active';
  transactionCount: number;
  totalVolume: number;
  appointmentCount: number;
  roomId: string;
  isOnline: boolean;
  inCall: boolean;
  connectedDeviceCount?: number;
  consultCallsUsed?: number;
  consultCallLimit?: number | null;
  loginCount?: number;
  lastLoginAt?: string;
  createdAt: string;
}

export interface LiveRoomPeer {
  peerId: string;
  role: string;
  name: string;
  inCall: boolean;
  camActive?: boolean;
  micActive?: boolean;
  roleLabel?: string;
}

export interface FounderSession {
  token: string;
  founderName: string;
  roleTitle: string;
}

export interface SafetyReport {
  id: string;
  roomId: string;
  reporterName: string;
  targetName: string;
  reason: string;
  actionType: 'report' | 'block';
  createdAt: string;
}

export interface LiveRoomMonitor {
  roomId: string;
  companyName: string;
  ownerName: string;
  plan?: SubscriptionPlanId;
  consultCallsUsed?: number;
  consultCallLimit?: number | null;
  peers: LiveRoomPeer[];
  inCallCount: number;
  messageCount: number;
  lastMessage?: ConsultMessage;
}

export type AuthActivityType =
  | 'register'
  | 'login'
  | 'login_failed'
  | 'logout'
  | 'password_reset';

export interface AuthActivityRecord {
  id: string;
  userId?: string;
  activityType: AuthActivityType;
  ownerName: string;
  companyName: string;
  email: string;
  businessType?: string;
  plan?: SubscriptionPlanId;
  identifierUsed?: string;
  status: 'success' | 'failed';
  notes?: string;
  deviceLabel?: string;
  ipAddress?: string;
  timestamp: string;
}

export interface FounderOverviewResponse {
  stats: FounderOverviewStats;
  planBreakdown: PlanBreakdownItem[];
  businessTypeBreakdown: BusinessTypeStat[];
  businesses: RegisteredBusinessSummary[];
  appointments: Appointment[];
  liveRooms: LiveRoomMonitor[];
  authActivities: AuthActivityRecord[];
}


