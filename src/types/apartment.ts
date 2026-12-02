export type ViewRole = "Admin" | "Resident";
export interface UserProfileDto {
  id: string;
  userId: string;
  displayName: string;
  username: string;
  avatarUrl: string | null;
  apartmentId: string | null;
  reducedMotion: boolean;
}
export interface AuthUserDto {
  id: string;
  email: string;
  role: ViewRole;
  profile: UserProfileDto;
}
export interface AuthResponseDto {
  accessToken: string;
  user: AuthUserDto;
}
export interface DashboardSummaryDto {
  buildingName: string;
  apartmentCount: number;
  cashBalance: number;
  previousCashBalance: number;
  monthlyCollection: number;
  monthlyDue: number;
  paidApartmentCount: number;
  collectionPercent: number;
  expensePercent: number;
  onTimePercent: number;
  onTimeChange: number;
  balanceChange: number;
  resolvedTicketCount: number;
  totalTicketCount: number;
  weeklyCollection: number[];
  paymentHistory: number[];
}
export interface ApartmentDto {
  id: string;
  number: number;
  floor: number;
  area: number;
  status: "Occupied" | "Vacant";
  residentId: string | null;
}
export interface ResidentDto {
  id: string;
  apartmentId: string;
  fullName: string;
  email: string;
  phone: string;
  type: "Owner" | "Tenant";
}
export interface DueDto {
  id: string;
  apartmentId: string;
  period: string;
  dueDate: string;
  amount: number;
  paidAmount: number;
}
export interface TransactionDto {
  id: string;
  apartmentId: string | null;
  title: string;
  amount: number;
  type: "Collection" | "Expense" | "PaymentNotice";
  date: string;
  status: "Approved" | "Pending";
}
export interface TicketDto {
  id: string;
  apartmentId: string;
  title: string;
  description: string;
  category: "Asansör" | "Elektrik" | "Su tesisatı" | "Ortak alan";
  priority: "Normal" | "Acil";
  status: "Open" | "InProgress" | "Resolved";
  createdAt: string;
}
export interface AnnouncementDto {
  id: string;
  title: string;
  body: string;
  date: string;
}
export interface AdminTaskDto {
  id: string;
  title: string;
  dueDate: string;
  done: boolean;
}
export interface CalendarEventDto {
  id: string;
  title: string;
  date: string;
  startHour: number;
  duration: number;
  kind: "Maintenance" | "Meeting" | "Cleaning";
}
export interface WorkspaceDto {
  summary: DashboardSummaryDto;
  apartments: ApartmentDto[];
  residents: ResidentDto[];
  dues: DueDto[];
  transactions: TransactionDto[];
  tickets: TicketDto[];
  announcements: AnnouncementDto[];
  tasks: AdminTaskDto[];
  events: CalendarEventDto[];
}
export type Resource = Exclude<keyof WorkspaceDto, "summary">;
export type ResourceItem<K extends Resource> = WorkspaceDto[K][number];
