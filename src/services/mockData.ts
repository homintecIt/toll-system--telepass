import {
  User,
  Cashier,
  Lane,
  VehicleCategory,
  Transaction,
  VacationType,
  Vacation,
  Settlement,
  CashCount,
  CashierDeclaration,
  Site,
  MenuItem,
  RolePermissions,
} from "@/types";

// Mock Users
export const mockUsers: User[] = [
  {
    id: "1",
    email: "admin@toll.com",
    fullName: "System",
    pseudo: "admin",
    active: true,
    createdAt: new Date("2024-01-01"),
    updatedAt: new Date("2024-01-01"),
    firstLogin: false,
  },
  {
    id: "2",
    fullName: "supervisor1",
    email: "supervisor@toll.com",
    pseudo: "supervisor1",
    active: true,
    createdAt: new Date("2024-01-05"),
    updatedAt: new Date("2024-01-05"),
    firstLogin: false,
  },
];

// Mock Cashiers
export const mockCashiers: Cashier[] = [
  {
    id: "c1",
    email: 'email@gmail.com',
    fullName: 'coffi',
    pseudo: '',
    phone: "+33 6 12 34 56 78",
    active: true,
    createdAt: new Date("2024-01-05"),
    updatedAt: new Date("2024-01-05"),

  },
    {
    id: "c1",
    email: 'email@gmail.com',
    fullName: 'coffi',
    pseudo: '',
    phone: "+33 6 12 34 56 78",
    active: true,
    createdAt: new Date("2024-01-05"),
    updatedAt: new Date("2024-01-05"),

  },
];



// Mock Vehicle Categories
export const mockVehicleCategories: VehicleCategory[] = [
  {
    id: "vc1",
    label: "Catégorie 1",
    code: "CAT1",
    amount: 5.5,
    axle: 2,
    createdAt: new Date("2024-01-01"),
  
  
  },
  {
    id: "vc1",
    label: "Catégorie 1",
    code: "CAT1",
    amount: 5.5,
    axle: 2,
    createdAt: new Date("2024-01-01"),
  
  },
  
];

// Mock Vacation Types
export const mockVacationTypes: VacationType[] = [
  {
    id: "vt1",
    name: "Vacation Matin",
    code: "MAT",
    description: "Vacation du matin",
    startTime: "06:00",
    endTime: "14:00",
    createdAt: new Date("2024-01-01"),
  },
  {
    id: "vt2",
    name: "Vacation Après-midi",
    code: "APM",
    description: "Vacation de l'après-midi",
    startTime: "14:00",
    endTime: "22:00",
    createdAt: new Date("2024-01-01"),
  },
  {
    id: "vt3",
    name: "Vacation Nuit",
    code: "NUI",
    description: "Vacation de nuit",
    startTime: "22:00",
    endTime: "06:00",
    createdAt: new Date("2024-01-01"),
  },
];

// Mock Vacations
export const mockVacations: Vacation[] = [
  {
    id: "v1",
    vacationTypeId: "vt1",
    vacationType: mockVacationTypes[0],
    laneId: "l1",
    caissierId: "c1",
    caissier: mockCashiers[0],
    date: new Date(),
    startDatetime: new Date(),
    status: "active",
    openingBalance: 200.0,
    totalRevenue: 1250.5,
    transactionCount: 145,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: "v2",
    vacationTypeId: "vt1",
    vacationType: mockVacationTypes[0],
    laneId: "l2",
    caissierId: "c2",
    caissier: mockCashiers[1],
    date: new Date(),
    startDatetime: new Date(),
    status: "active",
    openingBalance: 200.0,
    totalRevenue: 980.0,
    transactionCount: 112,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
];

// Generate mock transactions
export function generateMockTransactions(count: number = 50): Transaction[] {
  const transactions: Transaction[] = [];
  const paymentMethods: Transaction["paymentMethod"][] = [
    "cash",
    "card",
    "exonore",
    "gopass",
  ];
  const modes: Transaction["mode"][] = ["automatic", "manual"];

  const now = new Date();

  for (let i = 0; i < count; i++) {
    const randomHoursAgo = Math.floor(Math.random() * 24);
    const timestamp = new Date(now.getTime() - randomHoursAgo * 60 * 60 * 1000);

    const cashier =
      mockCashiers[Math.floor(Math.random() * mockCashiers.length)];
    const category =
      mockVehicleCategories[
        Math.floor(Math.random() * mockVehicleCategories.length)
      ];
    const vacation =
      mockVacations[Math.floor(Math.random() * mockVacations.length)];

    transactions.push({
      id: `t${i + 1}`,
      laneId: "",
      cashierId: cashier.id,
      caissier: cashier,
      vacationId: vacation.id,
      session: vacation,
      vehicleCategoryId: category.id,
      category,
      amount: category.amount,
      paymentMethod:
        paymentMethods[Math.floor(Math.random() * paymentMethods.length)],
      mode: modes[Math.floor(Math.random() * modes.length)],
      plate: `AB-${Math.floor(Math.random() * 999)}-CD`,
      ticketNumber: `TKT${timestamp.getTime()}${i}`,
      status: "completed",
      timestamp,
      createdAt: timestamp,
    });
  }

  return transactions.sort(
    (a, b) => b.timestamp.getTime() - a.timestamp.getTime()
  );
}

export const mockTransactions = generateMockTransactions(100);

// Mock Settlements
export const mockSettlements: Settlement[] = [
  {
    id: "s1",
    surrenderNumber: "RD-0001",
    vacationId: "v3",
    cashierId: "c1",
    systemRevenue: 1580.5,
    declaredRevenue: 1580.5,
    difference: 0,
    status: "approved",
    createdAt: new Date(Date.now() - 86400000),
    approvedBy: "2",
    approvedAt: new Date(Date.now() - 86400000 + 3600000),
  },
  {
    id: "s2",
    surrenderNumber: "RD-0002",
    vacationId: "v4",
    cashierId: "c2",
    systemRevenue: 1234.0,
    declaredRevenue: 1229.0,
    difference: -5.0,
    status: "disputed",
    createdAt: new Date(Date.now() - 86400000),
    notes: "Écart de 5€ à vérifier",
  },
  {
    id: "s3",
    surrenderNumber: "RD-0003",
    vacationId: "v1",
    cashierId: "c1",
    systemRevenue: 1250.5,
    declaredRevenue: 0,
    difference: 0,
    status: "close",
    createdAt: new Date(),
  },
  {
    id: "s4",
    surrenderNumber: "RD-0004",
    vacationId: "v2",
    cashierId: "c2",
    systemRevenue: 980.0,
    declaredRevenue: 0,
    difference: 0,
    status: "close",
    createdAt: new Date(),
  },
];

// Mock Cash Counts
export const mockCashCounts: Record<string, CashCount> = {
  s1: {
    bills: {
      b10000: 1,
      b5000: 1,
      b2000: 2,
      b1000: 5,
      b500: 1,
    },
    coins: { c200: 0, c100: 8, c50: 1, c25: 0, c10: 0, c5: 0 },
    checks: 0,
    cards: 0,
  },
  s2: {
    bills: {
      b10000: 1,
      b5000: 0,
      b2000: 1,
      b1000: 2,
      b500: 0,
    },
    coins: { c200: 0, c100: 0, c50: 0, c25: 0, c10: 0, c5: 0 },
    checks: 0,
    cards: 0,
  },
};

// Mock Cashier Declarations
export const mockCashierDeclarations: Record<string, CashierDeclaration> = {
  s1: {
    totalAmount: 1580.5,
    observations: "RAS - Vacation normale",
    amountRemitted: 1580.5,
    amountMissing: 0,
  },
  s2: {
    totalAmount: 1229.0,
    observations: "Un client semble avoir payé 5€ de moins",
    amountRemitted: 1229.0,
    amountMissing: 5.0,
  },
};

// Mock Menu Items
export const mockMenuItems: MenuItem[] = [
  {
    id: "admin-dashboard",
    title: "Tableau de Bord",
    path: "/admin",
    icon: "LayoutDashboard",
    description: "Vue d'ensemble du système",
    category: "Administration",
  },
  {
    id: "admin-users",
    title: "Utilisateurs",
    path: "/admin/users",
    icon: "Users",
    description: "Gestion des utilisateurs",
    category: "Administration",
  },
  {
    id: "admin-cashiers",
    title: "Caissiers",
    path: "/admin/cashiers",
    icon: "UserCheck",
    description: "Gestion des caissiers",
    category: "Administration",
  },
  {
    id: "admin-lanes",
    title: "Voies",
    path: "/admin/lanes",
    icon: "Route",
    description: "Gestion des voies de péage",
    category: "Administration",
  },
  {
    id: "admin-categories",
    title: "Catégories",
    path: "/admin/categories",
    icon: "Car",
    description: "Gestion des catégories de véhicules",
    category: "Administration",
  },
  {
    id: "admin-telepeage",
    title: "Télépéage",
    path: "/admin/telepeage",
    icon: "CreditCard",
    description: "Abonnements, badges, rechargements",
    category: "Administration",
  },
  {
    id: "admin-vacation-types",
    title: "Types de Vacation",
    path: "/admin/vacation-types",
    icon: "Clock",
    description: "Gestion des types de vacations",
    category: "Administration",
  },
  {
    id: "admin-reports",
    title: "Rapports",
    path: "/admin/reports",
    icon: "FileText",
    description: "Rapports et statistiques",
    category: "Administration",
  },
  {
    id: "admin-settings",
    title: "Paramètres",
    path: "/admin/settings",
    icon: "Settings",
    description: "Configuration système",
    category: "Administration",
  },
  {
    id: "admin-role-permissions",
    title: "Rôles et Permissions",
    path: "/admin/role-permissions",
    icon: "Shield",
    description: "Gestion des rôles et permissions",
    category: "Administration",
  },
  {
    id: "lane-dashboard",
    title: "Tableau de Bord",
    path: "/lane",
    icon: "LayoutDashboard",
    description: "Interface caissier",
    category: "Caissier",
  },
  {
    id: "lane-booth",
    title: "Guichet",
    path: "/lane/booth",
    icon: "CreditCard",
    description: "Transactions de péage",
    category: "Caissier",
  },
  {
    id: "lane-history",
    title: "Historique",
    path: "/lane/history",
    icon: "History",
    description: "Historique des transactions",
    category: "Caissier",
  },
  {
    id: "lane-stats",
    title: "Statistiques",
    path: "/lane/stats",
    icon: "BarChart3",
    description: "Statistiques de vacation",
    category: "Caissier",
  },
  {
    id: "settlement-dashboard",
    title: "Tableau de Bord",
    path: "/settlement",
    icon: "LayoutDashboard",
    description: "Interface de règlement",
    category: "Règlement",
  },
  {
    id: "settlement-create",
    title: "Créer Règlement",
    path: "/settlement/create",
    icon: "Plus",
    description: "Créer un nouveau règlement",
    category: "Règlement",
  },
  {
    id: "settlement-history",
    title: "Historique",
    path: "/settlement/history",
    icon: "History",
    description: "Historique des règlements",
    category: "Règlement",
  },
];

// Mock Role Permissions
export const mockRolePermissions: RolePermissions[] = [
  {
    role: "admin",
    allowedMenus: [
      "admin-dashboard",
      "admin-users",
      "admin-cashiers",
      "admin-lanes",
      "admin-categories",
      "admin-telepeage",
      "admin-vacation-types",
      "admin-reports",
      "admin-settings",
      "admin-role-permissions",
    ],
    permissions: ["read", "write", "delete", "admin"],
  },
  {
    role: "supervisor",
    allowedMenus: [
      "admin-dashboard",
      "admin-reports",
      "admin-lanes",
      "admin-categories",
      "admin-telepeage",
      "lane-dashboard",
      "lane-stats",
    ],
    permissions: ["read", "write"],
  },
  {
    role: "cashier",
    allowedMenus: [
      "lane-dashboard",
      "lane-booth",
      "lane-history",
      "lane-stats",
    ],
    permissions: ["read"],
  },
];