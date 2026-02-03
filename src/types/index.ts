// User Roles
export type UserRole = "admin" | "supervisor" | "cashier";

export interface Role {
  id: string;
  name: string;
  createdAt: Date;
  updatedAt: Date;
  menus: Menu[];
}

export interface Menu {
  id: string;
  title:string;
  path: string;
  category: string;
  description: string;
  icon:string;
  createdAt: Date;
  updatedAt: Date;
}

// User Entity
export interface User {
  id: string;
  email: string;
  fullName?: string;
  pseudo: string;
  role?: Role;
  phone?: string;
  active: boolean;
  createdAt: Date;
  updatedAt: Date;
  loginAt?: null;
  logoutAt?: null;
  emailVerifiedAt?: null;
  firstLogin: boolean;
  verificationToken?: null;
}

// Cashier Entity
export interface Cashier {
  id: string;
  email: string;
  fullName: string;
  pseudo: string;
  role?: Role;
  loginAt?: null;
  logoutAt?: null;
  emailVerifiedAt?: null;
  verificationToken?: null;
  phone?: string;
  active: boolean;
  createdAt: Date;
  updatedAt: Date;
}

// Lane Entity
export interface Lane {
  id?: string;
  name: string;
  siteId?: string;
  toll?: Site;
  code: string;
  type: "manual" | "automatic" | "mixed";
  status: "open" | "offline" | "maintenance" | "closed" | "online" |"approved";
  direction?: "entry" | "exit";
  createdAt?: Date;
  updatedAt?: Date;
}
// Site Entity
export interface Site {
  id: string;
  name: string;
  code: string;
  status: string;
}


// Vehicle Category Entity
export interface VehicleCategory {
  id: string;
  label: string;
  code: string;
  amount: number;
  axle?: number;
  type?: string;
  icon?: string;
  createdAt: Date;
}

// Vehicle Detection (for automatic mode)
export interface VehicleDetection {
  id: string;
  imageUrl?: string;
  detectedCategory: string;
  confidence: number;
  timestamp: Date;
  plate?: string;
}

export interface VehicleDetections {
  id: string;
  createdAt: string; // ISO string
  updatedAt: string; // ISO string;
  vehicleType: string;
  axleCount: number;
  vehicleClass: string;
  tarrif: number;
  imageBase64?: string | null;
  toTreat: boolean;
  device: string;
}

export interface TransactionPage {
  content: Transaction[];
  totalElements: number;
  totalPages: number;
  currentPage: number;
  size: number;
  first: boolean;
  last: boolean;
}
// Transaction Entity
export interface Transaction {
  id: string;
  laneId?: string;
  lane?: Lane;
  cashierId?: string;
  caissier?: Cashier;
  vacationId: string;
  session?: Vacation;
  vehicleCategoryId: string;
  category?: VehicleCategory;
  amount: number;
  paymentMethod: "cash" | "card" | "exonore" | "gopass";
  plateNumber: string,
  mode: "automatic" | "manual";
  vehicleDetection?: VehicleDetection;
  autoDetectCategoryId?: string | null;
  imageUrl?: string | null;
  plate?: string | null;
  ticketNumber: string;
  status: "completed" | "cancelled" | "pending";
  timestamp: Date;
  createdAt: Date;
  currency?: string;
}

// Vacation Type Entity
export interface VacationType {
  id: string;
  name: string;
  code: string;
  description?: string;
  startTime: string; // HH:mm format
  endTime: string; // HH:mm format
  createdAt: Date;
}

// Vacation Entity (Work Shift)
export interface Vacation {
  id: string;
  vacationTypeId: string;
  vacationType?: VacationType;
  laneId: string;
  lane?: Lane;
  caissierId: string;
  caissier?: Cashier;
  date: Date;
  startDatetime: Date;
  endDatetime?: Date;
  status: "open" | "closed" | "cancelled" | "scheduled" | "active" |"ACTIVE" |"close";
  openingBalance: number;
  closingBalance?: number;
  totalRevenue?: number;
  transactionCount?: number;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

// Real-time Lane Status
export interface LaneStatus {
  laneId: string;
  lane: Lane;
  status: "online" | "occupied" | "idle" | "error" | "closed";
  currentCashier?: Cashier;
  currentVacation?: Vacation;
  todayRevenue: number;
  todayTransactions: number;
  lastTransaction?: Date;
}

// Dashboard Statistics
export interface DashboardStats {
  totalRevenue: number;
  totalTransactions: number;
  activeLanes: number;
  activeVacations: number;
  revenueByCategory: {
    categoryId: string;
    categoryName: string;
    amount: number;
    count: number;
  }[];
  revenueByLane: {
    laneId: string;
    laneName: string;
    amount: number;
    count: number;
  }[];
  revenueByHour: { hour: number; amount: number; count: number }[];
}

// Report Filters
export interface ReportFilters {
   date?: string;
  //startDate?: string;
  //endDate?: string;
  laneId?: string;
  cashierId?: string;
  vacationId?: string;
  vehicleCategoryId?: string;
  paymentMethod?: Transaction["paymentMethod"];
  page?: number,
  size?: number,
}

// Cashier Report
export interface CashierReport {
  sessionId: string;
  session: Vacation;
  totalPassages: number;
  totalAmount :  number;
  categories: Category[]; 
  /* cashier : User,
  reddition: Settlement,
  lane: Lane,
  toll: Site 
  vacationType: VacationType,*/
    
}

export interface Category {
  categoryName: string,
  count: number,
  totalAmount :number
}


// Settlement (Reddition Percepteur)
export interface Settlement {
  id: string;
  surrenderNumber:string;
  vacationId: string;
  vacation?: Vacation;
  cashierId: string;
  cashier?: Cashier;
  systemRevenue: number;
  declaredRevenue: number;
  difference: number;
  cashAmount?: number;
  cardAmount?: number;
  electronicAmount?: number;
  notes?: string;
  noteController?:string; 
  status: "close" | "approved" | "disputed";
  createdAt: Date;
  approvedBy?: string;
  approvedAt?: Date;
}

export interface SettlementStats {
  approved: number;
  disputed?: number;
}

export interface ReponseSaveSettlement {
 
   id: string;
  createdAt: string;
  updatedAt: string;
  redditionId: string;
  note10000: number;
  note5000: number;
  note2000: number;
  note1000: number;
  note500: number;
  piece200: number;
  piece100: number;
  piece50: number;
  piece25: number;
  piece10: number;
  piece5: number;
  totalDeclared: number;
}

// Cash Counting (Billetterie)
export interface CashCount {
  bills: {
    b10000: number;
    b5000: number;
    b2000: number;
    b1000: number;
    b500: number;
  };
  coins: {
    c200: number;
    c100: number;
    c50: number;
    c25: number;
    c10: number;
    c5: number;
  };
  checks: number;
  cards: number;
}

// Cashier Declaration
export interface CashierDeclaration {
  totalAmount: number;
  observations?: string;
  amountRemitted: number;
  amountMissing?: number;
}

// Complete Settlement Detail
export interface SettlementDetail extends Settlement {
  cashCount: CashCount;
  cashierDeclaration: CashierDeclaration;
  transactionsByCategory: {
    category: VehicleCategory;
    count: number;
    amount: number;
  }[];
  transactionsByPaymentMethod: {
    paymentMethod: string;
    count: number;
    amount: number;
  }[];
  percepteurRemarks?: string;
  percepteurSignature?: boolean;
  qrCode?: string;
}

// Vacation Coupon (for printing)
export interface VacationCoupon {
  vacation: Vacation;
  cashier: Cashier;
  lane: Lane;
  transactions: Transaction[];
  totalRevenue: number;
  transactionCount: number;
  byCategory: { category: VehicleCategory; amount: number; count: number }[];
  byPaymentMethod: { method: string; amount: number; count: number }[];
  generatedAt: Date;
}

// Auth Context Types
export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

export interface LoginCredentials {
  username: string;
  password: string;
}

export interface LoginResponse {
  user: User;
  token: string;
}

export interface ApiLoginResponse {
  accessToken: string;
  refreshToken: string;
  user:User
}

// Menu Item for Role Permissions
export interface MenuItem {
  id: string;
  title: string;
  path: string;
  icon: string;
  description: string;
  category: string;
}

// Role Permissions
export interface RolePermissions {
  role: UserRole;
  allowedMenus: string[]; // Array of menu IDs
  permissions: string[]; // Array of permission strings
}

export interface VacationSessionResponseLogDTO {
  id: string;
  vacationType: VacationType;

  laneId: string;
  laneName: string;

  caissierId: string;
  caissierName: string;
  caissierEmail: string;

  startDatetime: string | null;
  endDatetime: string | null;

  date: string; // ex: "2025-11-24"
  status: string; // ex: "scheduled"
}

//device equipment types and status

export type EquipmentType = 'computer' | 'camera' | 'barrier' | 'printer' | 'autres';

export type EquipmentStatus = 'online' | 'warning' | 'error' | 'offline' | 'maintenance';



export interface Hardware {
  id: string;
  name: string;
  desription?: string;
  ip: string;
  protocol?: string;
  port?: string;
  laneId?: string;
  lane?: Lane;
  createdAt: Date;
  updatedAt: Date;
  config: string,
  type: EquipmentType;
  status: EquipmentStatus;
  model: string;
  serialNumber: string;
  lastCheck: Date;
  lastMaintenanceDate: Date;
  nextMaintenanceDate: Date;
  uptime: number; // percentage
  errorCount: number;
  details?: string;
  temperature?: number;
  cpuUsage?: number;
  memoryUsage?: number;
}
export interface LaneStatusStats {
  total: number;
  byStatus: {
    online?: number;
    offline?: number;
    warning?: number;
    error?: number;
    maintenance?: number;
  };
  laneId: string;
  laneName: string;
  laneStatus: string;
  equipment: Hardware[];
}

export interface MonitoringData {
  total: number;
  offline: number;
  online: number;
  warning: number;
  error: number;
  maintenance: number;

  lanes: Record<string, LaneStatusStats>;

  devices: Hardware[];
}


export interface EquipmentIncident {
  id: string;
  equipmentId: string;
  laneId: number;
  equipmentName: string;
  type: EquipmentType;
  severity: 'critical' | 'high' | 'medium' | 'low';
  description: string;
  status: 'open' | 'in_progress' | 'resolved';
  reportedAt: Date;
  resolvedAt?: Date;
  reportedBy: string;
  assignedTo?: string;
  resolution?: string;
}


export interface CategoryStat {
  categoryId: string;
  categoryName: string;
  amount: number;
  count: number;
}

export interface SessionReport {
  sessionId: string;
  date: string;
  caissier: string;
  voie: string;
  type: string;
  transactions: number;
  categories: CategoryStat[] | string;
  recettesSysteme: number;
  recettesDeclare: number;
  ecart: number;
  statut: string;
}

export interface Page<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
}

