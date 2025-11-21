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
    username: "admin",
    email: "admin@toll.com",
    firstName: "Admin",
    lastName: "System",
    role: "admin",
    active: true,
    createdAt: new Date("2024-01-01"),
    updatedAt: new Date("2024-01-01"),
  },
  {
    id: "2",
    username: "supervisor1",
    email: "supervisor@toll.com",
    firstName: "Jean",
    lastName: "Dupont",
    role: "supervisor",
    active: true,
    createdAt: new Date("2024-01-05"),
    updatedAt: new Date("2024-01-05"),
  },
  {
    id: "3",
    username: "cashier1",
    email: "cashier1@toll.com",
    firstName: "Marie",
    lastName: "Martin",
    role: "cashier",
    active: true,
    createdAt: new Date("2024-01-10"),
    updatedAt: new Date("2024-01-10"),
  },
  {
    id: "4",
    username: "cashier2",
    email: "cashier2@toll.com",
    firstName: "Pierre",
    lastName: "Bernard",
    role: "cashier",
    active: true,
    createdAt: new Date("2024-01-15"),
    updatedAt: new Date("2024-01-15"),
  },
  {
    id: "5",
    username: "cashier3",
    email: "cashier3@toll.com",
    firstName: "Sophie",
    lastName: "Dubois",
    role: "cashier",
    active: true,
    createdAt: new Date("2024-01-20"),
    updatedAt: new Date("2024-01-20"),
  },
];

// Mock Cashiers
export const mockCashiers: Cashier[] = [
  {
    id: "c1",
    userId: "3",
    user: mockUsers[2],
    employeeNumber: "EMP001",
    phone: "+33 6 12 34 56 78",
    active: true,
    createdAt: new Date("2024-01-10"),
  },
  {
    id: "c2",
    userId: "4",
    user: mockUsers[3],
    employeeNumber: "EMP002",
    phone: "+33 6 23 45 67 89",
    active: true,
    createdAt: new Date("2024-01-15"),
  },
  {
    id: "c3",
    userId: "5",
    user: mockUsers[4],
    employeeNumber: "EMP003",
    phone: "+33 6 34 56 78 90",
    active: true,
    createdAt: new Date("2024-01-20"),
  },
];

// Mock Lanes
export const mockLanes: Lane[] = [
  {
    id: "l1",
    name: "Voie 1",
    laneNumber: 1,
    type: "automatic",
    status: "active",
    direction: "entry",
    createdAt: new Date("2024-01-01"),
    updatedAt: new Date("2024-01-01"),
  },
  {
    id: "l2",
    name: "Voie 2",
    laneNumber: 2,
    type: "mixed",
    status: "active",
    direction: "entry",
    createdAt: new Date("2024-01-01"),
    updatedAt: new Date("2024-01-01"),
  },
  {
    id: "l3",
    name: "Voie 3",
    laneNumber: 3,
    type: "manual",
    status: "active",
    direction: "exit",
    createdAt: new Date("2024-01-01"),
    updatedAt: new Date("2024-01-01"),
  },
  {
    id: "l4",
    name: "Voie 4",
    laneNumber: 4,
    type: "automatic",
    status: "inactive",
    direction: "exit",
    createdAt: new Date("2024-01-01"),
    updatedAt: new Date("2024-01-01"),
  },
  {
    id: "l5",
    name: "Voie 5",
    laneNumber: 5,
    type: "mixed",
    status: "maintenance",
    direction: "entry",
    createdAt: new Date("2024-01-01"),
    updatedAt: new Date("2024-01-01"),
  },
];
// Mock Sites
export const mockSites: Site[] = [
  {
    id: "l1",
    name: "Site 1",
    siteNumber: 1,
    description: ''
  },
  {
    id: "l1",
    name: "Site 1",
    siteNumber: 1,
    description: ''
  },
];

// Mock Vehicle Categories
export const mockVehicleCategories: VehicleCategory[] = [
  {
    id: "vc1",
    name: "Catégorie 1",
    code: "CAT1",
    description: "Véhicules légers (voitures, motos)",
    basePrice: 5.5,
    axleCount: 2,
    active: true,
    createdAt: new Date("2024-01-01"),
  },
  {
    id: "vc2",
    name: "Catégorie 2",
    code: "CAT2",
    description: "Véhicules utilitaires légers",
    basePrice: 8.0,
    axleCount: 2,
    active: true,
    createdAt: new Date("2024-01-01"),
  },
  {
    id: "vc3",
    name: "Catégorie 3",
    code: "CAT3",
    description: "Camions légers et camping-cars",
    basePrice: 12.5,
    axleCount: 2,
    active: true,
    createdAt: new Date("2024-01-01"),
  },
  {
    id: "vc4",
    name: "Catégorie 4",
    code: "CAT4",
    description: "Poids lourds 3 essieux",
    basePrice: 18.0,
    axleCount: 3,
    active: true,
    createdAt: new Date("2024-01-01"),
  },
  {
    id: "vc5",
    name: "Catégorie 5",
    code: "CAT5",
    description: "Poids lourds 4 essieux et plus",
    basePrice: 25.0,
    axleCount: 4,
    active: true,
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
    active: true,
    createdAt: new Date("2024-01-01"),
  },
  {
    id: "vt2",
    name: "Vacation Après-midi",
    code: "APM",
    description: "Vacation de l'après-midi",
    startTime: "14:00",
    endTime: "22:00",
    active: true,
    createdAt: new Date("2024-01-01"),
  },
  {
    id: "vt3",
    name: "Vacation Nuit",
    code: "NUI",
    description: "Vacation de nuit",
    startTime: "22:00",
    endTime: "06:00",
    active: true,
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
    lane: mockLanes[0],
    cashierId: "c1",
    cashier: mockCashiers[0],
    startTime: new Date(),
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
    lane: mockLanes[1],
    cashierId: "c2",
    cashier: mockCashiers[1],
    startTime: new Date(),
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
    "electronic",
    "subscription",
  ];
  const modes: Transaction["mode"][] = ["automatic", "manual"];

  const now = new Date();

  for (let i = 0; i < count; i++) {
    const randomHoursAgo = Math.floor(Math.random() * 24);
    const timestamp = new Date(now.getTime() - randomHoursAgo * 60 * 60 * 1000);

    const lane = mockLanes[Math.floor(Math.random() * mockLanes.length)];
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
      laneId: lane.id,
      lane,
      cashierId: cashier.id,
      cashier,
      vacationId: vacation.id,
      vacation,
      vehicleCategoryId: category.id,
      vehicleCategory: category,
      amount: category.basePrice,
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
    vacationId: "v1",
    cashierId: "c1",
    systemRevenue: 1250.5,
    declaredRevenue: 0,
    difference: 0,
    status: "pending",
    createdAt: new Date(),
  },
  {
    id: "s4",
    vacationId: "v2",
    cashierId: "c2",
    systemRevenue: 980.0,
    declaredRevenue: 0,
    difference: 0,
    status: "pending",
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
      b200: 0,
      b100: 0,
    },
    coins: { c100: 8, c50: 1, c25: 0, c10: 0, c5: 0, c1: 0 },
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
      b200: 1,
      b100: 9,
    },
    coins: { c100: 0, c50: 0, c25: 0, c10: 0, c5: 0, c1: 0 },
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
