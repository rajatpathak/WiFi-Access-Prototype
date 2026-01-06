import { z } from "zod";

// C-DAC Centers
export const centers = [
  { id: "kolkata", name: "C-DAC Kolkata", location: "Kolkata, West Bengal" },
  { id: "pune", name: "C-DAC Pune", location: "Pune, Maharashtra" },
  { id: "bangalore", name: "C-DAC Bangalore", location: "Bangalore, Karnataka" },
  { id: "hyderabad", name: "C-DAC Hyderabad", location: "Hyderabad, Telangana" },
  { id: "chennai", name: "C-DAC Chennai", location: "Chennai, Tamil Nadu" },
  { id: "thiruvananthapuram", name: "C-DAC Thiruvananthapuram", location: "Thiruvananthapuram, Kerala" },
  { id: "mumbai", name: "C-DAC Mumbai", location: "Mumbai, Maharashtra" },
  { id: "delhi", name: "C-DAC Delhi", location: "New Delhi" },
  { id: "noida", name: "C-DAC Noida", location: "Noida, Uttar Pradesh" },
  { id: "mohali", name: "C-DAC Mohali", location: "Mohali, Punjab" },
  { id: "silchar", name: "C-DAC Silchar", location: "Silchar, Assam" },
  { id: "patna", name: "C-DAC Patna", location: "Patna, Bihar" },
] as const;

export type CenterId = typeof centers[number]["id"];

// Guest User Status
export const guestUserStatusEnum = ["pending", "approved", "rejected", "expired", "active"] as const;
export type GuestUserStatus = typeof guestUserStatusEnum[number];

// Authentication Method
export const authMethodEnum = ["otp", "sponsor", "access_code", "click_to_connect"] as const;
export type AuthMethod = typeof authMethodEnum[number];

// Device Type
export const deviceTypeEnum = ["access_point", "switch", "gateway", "controller"] as const;
export type DeviceType = typeof deviceTypeEnum[number];

// Device Status
export const deviceStatusEnum = ["online", "offline", "warning"] as const;
export type DeviceStatus = typeof deviceStatusEnum[number];

// Log Event Type
export const logEventTypeEnum = ["security", "device", "client", "admin", "radio"] as const;
export type LogEventType = typeof logEventTypeEnum[number];

// Guest User Schema
export const guestUserSchema = z.object({
  id: z.string(),
  name: z.string().min(2),
  email: z.string().email().optional(),
  phone: z.string().min(10),
  organization: z.string().optional(),
  purpose: z.string().optional(),
  authMethod: z.enum(authMethodEnum),
  status: z.enum(guestUserStatusEnum),
  centerId: z.string(),
  sponsorId: z.string().optional(),
  accessCodeId: z.string().optional(),
  macAddress: z.string().optional(),
  sessionStart: z.string().optional(),
  sessionEnd: z.string().optional(),
  createdAt: z.string(),
});

export type GuestUser = z.infer<typeof guestUserSchema>;
export const insertGuestUserSchema = guestUserSchema.omit({ id: true, createdAt: true, status: true });
export type InsertGuestUser = z.infer<typeof insertGuestUserSchema>;

// Sponsor Schema
export const sponsorSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string().email(),
  department: z.string(),
  centerId: z.string(),
});

export type Sponsor = z.infer<typeof sponsorSchema>;

// Access Code Schema
export const accessCodeSchema = z.object({
  id: z.string(),
  code: z.string(),
  validFrom: z.string(),
  validUntil: z.string(),
  maxUses: z.number(),
  currentUses: z.number(),
  centerId: z.string(),
  createdBy: z.string(),
  isActive: z.boolean(),
});

export type AccessCode = z.infer<typeof accessCodeSchema>;
export const insertAccessCodeSchema = accessCodeSchema.omit({ id: true, currentUses: true });
export type InsertAccessCode = z.infer<typeof insertAccessCodeSchema>;

// Device Schema
export const deviceSchema = z.object({
  id: z.string(),
  name: z.string(),
  type: z.enum(deviceTypeEnum),
  status: z.enum(deviceStatusEnum),
  ipAddress: z.string(),
  macAddress: z.string(),
  centerId: z.string(),
  location: z.string(),
  model: z.string().optional(),
  firmware: z.string().optional(),
  cpuUsage: z.number().optional(),
  memoryUsage: z.number().optional(),
  connectedClients: z.number().optional(),
  lastSeen: z.string(),
});

export type Device = z.infer<typeof deviceSchema>;
export const insertDeviceSchema = deviceSchema.omit({ id: true, lastSeen: true, status: true });
export type InsertDevice = z.infer<typeof insertDeviceSchema>;

// Log Entry Schema
export const logEntrySchema = z.object({
  id: z.string(),
  timestamp: z.string(),
  eventType: z.enum(logEventTypeEnum),
  severity: z.enum(["info", "warning", "error", "critical"]),
  message: z.string(),
  source: z.string(),
  centerId: z.string(),
  userId: z.string().optional(),
  deviceId: z.string().optional(),
  details: z.record(z.string()).optional(),
});

export type LogEntry = z.infer<typeof logEntrySchema>;

// OTP Verification Schema
export const otpRequestSchema = z.object({
  phone: z.string().min(10),
  centerId: z.string(),
});

export const otpVerifySchema = z.object({
  phone: z.string().min(10),
  otp: z.string().length(6),
  name: z.string().min(2),
  organization: z.string().optional(),
  purpose: z.string().optional(),
  centerId: z.string().min(1),
});

// Sponsor Request Schema
export const sponsorRequestSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  phone: z.string().min(10),
  organization: z.string(),
  purpose: z.string(),
  sponsorId: z.string(),
  centerId: z.string(),
});

// Access Code Request Schema
export const accessCodeRequestSchema = z.object({
  code: z.string().min(6),
  name: z.string().min(2),
  phone: z.string().min(10),
  centerId: z.string(),
});

// Dashboard Stats
export interface DashboardStats {
  activeUsers: number;
  devicesOnline: number;
  devicesOffline: number;
  pendingApprovals: number;
  alertsCount: number;
  totalCenters: number;
}

// Keep existing User types for admin authentication
export const users = {
  id: "",
  username: "",
  password: "",
};

export interface User {
  id: string;
  username: string;
  password: string;
}

export interface InsertUser {
  username: string;
  password: string;
}
