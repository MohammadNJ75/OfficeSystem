// In-memory data store for local network deployment (no internet required)
// Includes: Users, RBAC, Requests, Warehouses, Products

// ==================== ROLES & USERS ====================

export type UserRole =
  | "ADMIN" // ادمین سایت - full access
  | "PRODUCTION_MANAGER" // معاون/مدیر تولید
  | "SIMA_COORDINATOR" // هماهنگی سیما
  | "TECH_MANAGER" // مدیر پشتیبانی فنی
  | "WAREHOUSE_KEEPER" // انباردار فنی
  | "SECURITY"; // حراست

export interface User {
  id: string;
  username: string;
  password: string;
  fullName: string;
  role: UserRole;
  assignedWarehouseId?: string; // for warehouse keepers
}

export const roleLabels: Record<UserRole, string> = {
  ADMIN: "ادمین سایت",
  PRODUCTION_MANAGER: "معاون/مدیر تولید",
  SIMA_COORDINATOR: "هماهنگی سیما",
  TECH_MANAGER: "مدیر پشتیبانی فنی",
  WAREHOUSE_KEEPER: "انباردار فنی",
  SECURITY: "حراست",
};

const users: User[] = [
  {
    id: "U1",
    username: "admin",
    password: "admin123",
    fullName: "مدیر سیستم",
    role: "ADMIN",
  },
  {
    id: "U2",
    username: "modir_tolid",
    password: "tolid123",
    fullName: " رمضانی",
    role: "PRODUCTION_MANAGER",
  },
  {
    id: "U3",
    username: "hamahangi",
    password: "sima123",
    fullName: "سعادتی",
    role: "SIMA_COORDINATOR",
  },
  {
    id: "U4",
    username: "modir_fani",
    password: "fani123",
    fullName: "احمدی",
    role: "TECH_MANAGER",
  },
  {
    id: "U5",
    username: "anbardar1",
    password: "anbar123",
    fullName: "صفر آذرخش",
    role: "WAREHOUSE_KEEPER",
    assignedWarehouseId: "W1",
  },
  {
    id: "U6",
    username: "anbardar2",
    password: "anbar456",
    fullName: "حسین قاسمی",
    role: "WAREHOUSE_KEEPER",
    assignedWarehouseId: "W2",
  },
  {
    id: "U7",
    username: "herasat",
    password: "hera123",
    fullName: "مجتبی نوری",
    role: "SECURITY",
  },
];

export function authenticateUser(
  username: string,
  password: string,
): User | null {
  const user = users.find(
    (u) => u.username === username && u.password === password,
  );
  return user || null;
}

export function getUserById(id: string): User | undefined {
  return users.find((u) => u.id === id);
}

export function getAllUsers(): User[] {
  return [...users];
}

export function getWarehouseKeepers(): User[] {
  return users.filter((u) => u.role === "WAREHOUSE_KEEPER");
}

export function assignWarehouseToKeeper(
  userId: string,
  warehouseId: string,
): boolean {
  const user = users.find(
    (u) => u.id === userId && u.role === "WAREHOUSE_KEEPER",
  );
  if (!user) return false;
  user.assignedWarehouseId = warehouseId;
  return true;
}

// ==================== REQUEST STATUSES ====================

export type RequestStatus =
  | "NEW" // جدید - created by هماهنگی سیما
  | "TECH_MANAGER_APPROVED" // تایید مدیر فنی
  | "WAREHOUSE_APPROVED" // تایید انبار فنی
  | "COMPLETED" // تکمیل شده - approved by حراست
  | "REJECTED"; // رد شده

export const statusLabels: Record<RequestStatus, string> = {
  NEW: "جدید",
  TECH_MANAGER_APPROVED: "تایید مدیر فنی",
  WAREHOUSE_APPROVED: "تایید انبار فنی",
  COMPLETED: "تکمیل شده",
  REJECTED: "رد شده",
};

export const statusColors: Record<RequestStatus, string> = {
  NEW: "bg-amber-500/20 text-amber-400",
  TECH_MANAGER_APPROVED: "bg-sky-500/20 text-sky-400",
  WAREHOUSE_APPROVED: "bg-emerald-500/20 text-emerald-400",
  COMPLETED: "bg-primary/20 text-primary",
  REJECTED: "bg-red-500/20 text-red-400",
};

// ==================== OFFICE TYPES ====================

export type OfficeType = "VIDEO_PORTAL" | "TV_STUDIO";

export interface VideoPortalRequest {
  id: string;
  type: "VIDEO_PORTAL";
  status: RequestStatus;
  createdAt: string;
  createdBy: string; // user id
  programName: string;
  time: string;
  day: string;
  address: string;
  producer: string;
  director: string;
  productionAssistant: string;
  cameraman: string;
  soundEngineer: string;
  portalTechAssistant: string;
  transportation: string;
  requiredEquipment: string;
  coordinationManager: string;
  techUnitManager: string;
}

export interface StudioCrewRow {
  title: string;
  fullName: string;
  lastName: string;
  timeFrom: string;
  timeTo: string;
}

export interface TVStudioRequest {
  id: string;
  type: "TV_STUDIO";
  status: RequestStatus;
  createdAt: string;
  createdBy: string;
  programName: string;
  producer: string;
  requestDate: string;
  issueDate: string;
  executionDate: string;
  broadcastType: "PRODUCTION" | "BROADCAST";
  routineType: "ROUTINE" | "NON_ROUTINE";
  recordingType: "LIVE" | "RECORDED";
  directConnectionWith: string;
  crewTable: StudioCrewRow[];
  rightCrewTable: StudioCrewRow[];
  finalReport: string;
  requestedEquipment: string;
  broadcastCoordination: string;
  techSupportManagerNote: string;
}

export type AnyRequest = VideoPortalRequest | TVStudioRequest;

// ==================== WAREHOUSES & PRODUCTS ====================

export interface Product {
  id: string;
  name: string;
  quantity: number;
  unit: string;
  description: string;
  warehouseId: string;
}

export interface Warehouse {
  id: string;
  name: string;
  location: string;
  assignedKeeperId?: string;
}

const warehouses: Warehouse[] = [
  {
    id: "W1",
    name: "انبار تجهیزات تصویری",
    location: "طبقه همکف - سالن A",
    assignedKeeperId: "U5",
  },
  {
    id: "W2",
    name: "انبار تجهیزات صوتی",
    location: "طبقه اول - سالن B",
    assignedKeeperId: "U6",
  },
];

const products: Product[] = [
  {
    id: "P1",
    name: "دوربین فیلمبرداری Sony PXW",
    quantity: 8,
    unit: "دستگاه",
    description: "دوربین حرفه‌ای فیلمبرداری",
    warehouseId: "W1",
  },
  {
    id: "P2",
    name: "سه‌پایه دوربین Manfrotto",
    quantity: 12,
    unit: "عدد",
    description: "سه‌پایه حرفه‌ای",
    warehouseId: "W1",
  },
  {
    id: "P3",
    name: "نور LED پنلی",
    quantity: 20,
    unit: "عدد",
    description: "نور LED 500W",
    warehouseId: "W1",
  },
  {
    id: "P4",
    name: "میکروفن گلدانی",
    quantity: 15,
    unit: "عدد",
    description: "میکروفن بی‌سیم",
    warehouseId: "W2",
  },
  {
    id: "P5",
    name: "میکسر صدا Yamaha",
    quantity: 3,
    unit: "دستگاه",
    description: "میکسر 16 کاناله",
    warehouseId: "W2",
  },
  {
    id: "P6",
    name: "کابل XLR",
    quantity: 50,
    unit: "عدد",
    description: "کابل 10 متری",
    warehouseId: "W2",
  },
];

// Warehouse functions
export function getAllWarehouses(): Warehouse[] {
  return [...warehouses];
}

export function getWarehouseById(id: string): Warehouse | undefined {
  return warehouses.find((w) => w.id === id);
}

export function addWarehouse(name: string, location: string): Warehouse {
  const id = `W${Date.now()}`;
  const wh: Warehouse = { id, name, location };
  warehouses.push(wh);
  return wh;
}

export function updateWarehouse(
  id: string,
  updates: Partial<Warehouse>,
): Warehouse | undefined {
  const idx = warehouses.findIndex((w) => w.id === id);
  if (idx === -1) return undefined;
  warehouses[idx] = { ...warehouses[idx], ...updates };
  return warehouses[idx];
}

export function deleteWarehouse(id: string): boolean {
  const idx = warehouses.findIndex((w) => w.id === id);
  if (idx === -1) return false;
  warehouses.splice(idx, 1);
  return true;
}

// Product functions
export function getProductsByWarehouse(warehouseId: string): Product[] {
  return products.filter((p) => p.warehouseId === warehouseId);
}

export function getAllProducts(): Product[] {
  return [...products];
}

export function getProductById(id: string): Product | undefined {
  return products.find((p) => p.id === id);
}

export function addProduct(product: Omit<Product, "id">): Product {
  const id = `P${Date.now()}`;
  const p: Product = { ...product, id };
  products.push(p);
  return p;
}

export function updateProduct(
  id: string,
  updates: Partial<Product>,
): Product | undefined {
  const idx = products.findIndex((p) => p.id === id);
  if (idx === -1) return undefined;
  products[idx] = { ...products[idx], ...updates };
  return products[idx];
}

export function deleteProduct(id: string): boolean {
  const idx = products.findIndex((p) => p.id === id);
  if (idx === -1) return false;
  products.splice(idx, 1);
  return true;
}

// ==================== REQUESTS ====================

let counter = 0;
export function generateId(): string {
  counter++;
  return `REQ-${Date.now()}-${counter}`;
}

const requests: AnyRequest[] = [
  {
    id: "REQ-001",
    type: "VIDEO_PORTAL",
    status: "COMPLETED",
    createdAt: "1404/12/01",
    createdBy: "U3",
    programName: "ایران جوان",
    time: "21 تا 14",
    day: "دوشنبه",
    address: "پارک ملت",
    producer: "مرتضوی",
    director: "مرتضوی",
    productionAssistant: "",
    cameraman: "مرتضوی",
    soundEngineer: "پورصفی",
    portalTechAssistant: "پورصفی",
    transportation: "سواری",
    requiredEquipment:
      "دوربین 3 عدد - صدا برداری قابل حمل - میکروفن گلدانی 4 عدد",
    coordinationManager: "",
    techUnitManager: "",
  },
  {
    id: "REQ-002",
    type: "TV_STUDIO",
    status: "NEW",
    createdAt: "1404/12/02",
    createdBy: "U3",
    programName: "جریان",
    producer: "حسن زاده",
    requestDate: "1404/12/03",
    issueDate: "1404/12/03",
    executionDate: "1404/12/03",
    broadcastType: "PRODUCTION",
    routineType: "NON_ROUTINE",
    recordingType: "LIVE",
    directConnectionWith: "",
    crewTable: [
      {
        title: "کارگردان",
        fullName: "بنام",
        lastName: "",
        timeFrom: "10",
        timeTo: "12",
      },
      {
        title: "دستیار تهیه",
        fullName: "",
        lastName: "",
        timeFrom: "",
        timeTo: "",
      },
      {
        title: "صدابردار",
        fullName: "کریم زاده",
        lastName: "",
        timeFrom: "10",
        timeTo: "13",
      },
      { title: "مجری", fullName: "", lastName: "", timeFrom: "", timeTo: "" },
      {
        title: "دکوراتور",
        fullName: "قلی زاده",
        lastName: "",
        timeFrom: "10",
        timeTo: "13",
      },
      {
        title: "نورپرداز",
        fullName: "جلالی پور",
        lastName: "",
        timeFrom: "10",
        timeTo: "13",
      },
      {
        title: "تصویربردار ۱",
        fullName: "جلالی پور",
        lastName: "",
        timeFrom: "10",
        timeTo: "12",
      },
      {
        title: "تصویربردار ۲",
        fullName: "مرشدان",
        lastName: "",
        timeFrom: "10",
        timeTo: "12",
      },
      {
        title: "تصویربردار ۳",
        fullName: "ملکی نیا",
        lastName: "",
        timeFrom: "10",
        timeTo: "12",
      },
      {
        title: "منشی صحنه",
        fullName: "خورشیدی",
        lastName: "",
        timeFrom: "10",
        timeTo: "12",
      },
    ],
    rightCrewTable: [
      {
        title: "مسئول استودیو",
        fullName: "",
        lastName: "",
        timeFrom: "",
        timeTo: "",
      },
      {
        title: "مسئول نودال",
        fullName: "",
        lastName: "",
        timeFrom: "",
        timeTo: "",
      },
      {
        title: "مسئول ضبط",
        fullName: "",
        lastName: "",
        timeFrom: "",
        timeTo: "",
      },
      {
        title: "دستیاران فنی ۱",
        fullName: "",
        lastName: "",
        timeFrom: "",
        timeTo: "",
      },
      {
        title: "دستیاران فنی ۲",
        fullName: "",
        lastName: "",
        timeFrom: "",
        timeTo: "",
      },
      {
        title: "دستیاران فنی ۳",
        fullName: "",
        lastName: "",
        timeFrom: "",
        timeTo: "",
      },
    ],
    finalReport: "",
    requestedEquipment: "",
    broadcastCoordination: "",
    techSupportManagerNote: "",
  },
  {
    id: "REQ-003",
    type: "VIDEO_PORTAL",
    status: "TECH_MANAGER_APPROVED",
    createdAt: "1404/12/03",
    createdBy: "U3",
    programName: "جیب بی خیال",
    time: "8 تا 14",
    day: "شنبه",
    address: "پارکینگ",
    producer: "یعقوبی لنبر",
    director: "",
    productionAssistant: "",
    cameraman: "کیانپست لنبر",
    soundEngineer: "نجات لنبر",
    portalTechAssistant: "نجات پور",
    transportation: "سواری",
    requiredEquipment: "دوربین 3 عدد - کاست H - میکروفن 4 عدد - استندی الهویه",
    coordinationManager: "",
    techUnitManager: "",
  },
];

export function getAllRequests(): AnyRequest[] {
  return [...requests].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function getRequestById(id: string): AnyRequest | undefined {
  return requests.find((r) => r.id === id);
}

export function addRequest(request: AnyRequest): AnyRequest {
  requests.push(request);
  return request;
}

export function updateRequest(
  id: string,
  updates: Partial<AnyRequest>,
): AnyRequest | undefined {
  const index = requests.findIndex((r) => r.id === id);
  if (index === -1) return undefined;
  requests[index] = { ...requests[index], ...updates } as AnyRequest;
  return requests[index];
}

export function deleteRequest(id: string): boolean {
  const index = requests.findIndex((r) => r.id === id);
  if (index === -1) return false;
  requests.splice(index, 1);
  return true;
}

export function getStats() {
  const total = requests.length;
  const newCount = requests.filter((r) => r.status === "NEW").length;
  const techApproved = requests.filter(
    (r) => r.status === "TECH_MANAGER_APPROVED",
  ).length;
  const warehouseApproved = requests.filter(
    (r) => r.status === "WAREHOUSE_APPROVED",
  ).length;
  const completed = requests.filter((r) => r.status === "COMPLETED").length;
  const rejected = requests.filter((r) => r.status === "REJECTED").length;
  const videoPortal = requests.filter((r) => r.type === "VIDEO_PORTAL").length;
  const tvStudio = requests.filter((r) => r.type === "TV_STUDIO").length;
  return {
    total,
    newCount,
    techApproved,
    warehouseApproved,
    completed,
    rejected,
    videoPortal,
    tvStudio,
  };
}

// ==================== ROLE PERMISSIONS ====================

export function canCreateRequest(role: UserRole): boolean {
  return ["ADMIN", "PRODUCTION_MANAGER", "SIMA_COORDINATOR"].includes(role);
}

export function canViewRequests(role: UserRole): boolean {
  return [
    "ADMIN",
    "PRODUCTION_MANAGER",
    "SIMA_COORDINATOR",
    "TECH_MANAGER",
    "SECURITY",
  ].includes(role);
}

export function canApproveTechManager(role: UserRole): boolean {
  return ["ADMIN", "TECH_MANAGER"].includes(role);
}

export function canApproveWarehouse(role: UserRole): boolean {
  return ["ADMIN", "WAREHOUSE_KEEPER"].includes(role);
}

export function canApproveSecurity(role: UserRole): boolean {
  return ["ADMIN", "SECURITY"].includes(role);
}

export function canManageWarehouses(role: UserRole): boolean {
  return ["ADMIN", "TECH_MANAGER"].includes(role);
}

export function canManageProducts(role: UserRole): boolean {
  return ["ADMIN", "TECH_MANAGER", "WAREHOUSE_KEEPER"].includes(role);
}

export function canManageWarehouseKeepers(role: UserRole): boolean {
  return ["ADMIN", "TECH_MANAGER"].includes(role);
}
