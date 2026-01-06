import { 
  type GuestUser, 
  type InsertGuestUser,
  type Device,
  type InsertDevice,
  type AccessCode,
  type InsertAccessCode,
  type LogEntry,
  type Sponsor,
  type DashboardStats,
  type GuestUserStatus,
  type DeviceStatus,
  centers 
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Guest Users
  getGuestUsers(centerId?: string): Promise<GuestUser[]>;
  getGuestUser(id: string): Promise<GuestUser | undefined>;
  createGuestUser(user: InsertGuestUser): Promise<GuestUser>;
  updateGuestUserStatus(id: string, status: GuestUserStatus): Promise<GuestUser | undefined>;

  // Devices
  getDevices(centerId?: string): Promise<Device[]>;
  getDevice(id: string): Promise<Device | undefined>;
  createDevice(device: InsertDevice): Promise<Device>;
  updateDeviceStatus(id: string, status: DeviceStatus): Promise<Device | undefined>;

  // Access Codes
  getAccessCodes(centerId?: string): Promise<AccessCode[]>;
  getAccessCode(id: string): Promise<AccessCode | undefined>;
  getAccessCodeByCode(code: string): Promise<AccessCode | undefined>;
  createAccessCode(code: InsertAccessCode): Promise<AccessCode>;
  useAccessCode(code: string): Promise<AccessCode | undefined>;
  deactivateAccessCode(id: string): Promise<AccessCode | undefined>;

  // Sponsors
  getSponsors(centerId?: string): Promise<Sponsor[]>;
  getSponsor(id: string): Promise<Sponsor | undefined>;

  // Logs
  getLogs(centerId?: string, eventType?: string): Promise<LogEntry[]>;
  createLog(log: Omit<LogEntry, "id">): Promise<LogEntry>;

  // Dashboard
  getDashboardStats(centerId?: string): Promise<DashboardStats>;

  // OTP
  storeOtp(phone: string, otp: string): Promise<void>;
  verifyOtp(phone: string, otp: string): Promise<boolean>;
}

export class MemStorage implements IStorage {
  private guestUsers: Map<string, GuestUser>;
  private devices: Map<string, Device>;
  private accessCodes: Map<string, AccessCode>;
  private sponsors: Map<string, Sponsor>;
  private logs: Map<string, LogEntry>;
  private otps: Map<string, { otp: string; expires: number }>;

  constructor() {
    this.guestUsers = new Map();
    this.devices = new Map();
    this.accessCodes = new Map();
    this.sponsors = new Map();
    this.logs = new Map();
    this.otps = new Map();
    this.seedData();
  }

  private seedData() {
    // Seed sponsors
    const sponsorData: Sponsor[] = [
      { id: "sp1", name: "Dr. Rajesh Kumar", email: "rajesh.kumar@cdac.in", department: "IT Division", centerId: "kolkata" },
      { id: "sp2", name: "Ms. Priya Sharma", email: "priya.sharma@cdac.in", department: "Admin", centerId: "pune" },
      { id: "sp3", name: "Mr. Amit Patel", email: "amit.patel@cdac.in", department: "Security", centerId: "bangalore" },
    ];
    sponsorData.forEach(s => this.sponsors.set(s.id, s));

    // Seed devices
    const deviceData: Omit<Device, "id">[] = [
      { name: "AP-KOL-01", type: "access_point", status: "online", ipAddress: "192.168.1.101", macAddress: "00:1A:2B:3C:4D:01", centerId: "kolkata", location: "Main Building - Floor 1", model: "Cisco Aironet 2800", firmware: "8.10.185.0", cpuUsage: 42, memoryUsage: 58, connectedClients: 23, lastSeen: new Date().toISOString() },
      { name: "AP-KOL-02", type: "access_point", status: "online", ipAddress: "192.168.1.102", macAddress: "00:1A:2B:3C:4D:02", centerId: "kolkata", location: "Main Building - Floor 2", model: "Cisco Aironet 2800", firmware: "8.10.185.0", cpuUsage: 35, memoryUsage: 45, connectedClients: 18, lastSeen: new Date().toISOString() },
      { name: "AP-KOL-03", type: "access_point", status: "offline", ipAddress: "192.168.1.103", macAddress: "00:1A:2B:3C:4D:03", centerId: "kolkata", location: "Annex Building", model: "Cisco Aironet 2800", firmware: "8.10.185.0", cpuUsage: 0, memoryUsage: 0, connectedClients: 0, lastSeen: new Date(Date.now() - 3600000).toISOString() },
      { name: "SW-KOL-01", type: "switch", status: "online", ipAddress: "192.168.1.1", macAddress: "00:1A:2B:3C:4D:10", centerId: "kolkata", location: "Server Room", model: "Cisco Catalyst 9300", firmware: "17.6.5", cpuUsage: 28, memoryUsage: 52, lastSeen: new Date().toISOString() },
      { name: "GW-KOL-01", type: "gateway", status: "online", ipAddress: "192.168.1.254", macAddress: "00:1A:2B:3C:4D:20", centerId: "kolkata", location: "Server Room", model: "Cisco ISR 4331", firmware: "17.3.6", cpuUsage: 15, memoryUsage: 38, lastSeen: new Date().toISOString() },
      { name: "CTRL-KOL-01", type: "controller", status: "online", ipAddress: "192.168.1.10", macAddress: "00:1A:2B:3C:4D:30", centerId: "kolkata", location: "Server Room", model: "Cisco WLC 5520", firmware: "8.10.185.0", cpuUsage: 22, memoryUsage: 61, lastSeen: new Date().toISOString() },
      { name: "AP-PUNE-01", type: "access_point", status: "warning", ipAddress: "192.168.2.101", macAddress: "00:1A:2B:3C:4D:40", centerId: "pune", location: "Main Building - Floor 1", model: "Cisco Aironet 3800", firmware: "8.10.183.0", cpuUsage: 85, memoryUsage: 78, connectedClients: 45, lastSeen: new Date().toISOString() },
      { name: "AP-BLR-01", type: "access_point", status: "online", ipAddress: "192.168.3.101", macAddress: "00:1A:2B:3C:4D:50", centerId: "bangalore", location: "Training Center", model: "Cisco Aironet 2800", firmware: "8.10.185.0", cpuUsage: 52, memoryUsage: 48, connectedClients: 32, lastSeen: new Date().toISOString() },
    ];
    deviceData.forEach((d, i) => {
      const id = `dev${i + 1}`;
      this.devices.set(id, { ...d, id } as Device);
    });

    // Seed access codes
    const codeData: Omit<AccessCode, "id">[] = [
      { code: "GUEST2024", validFrom: new Date().toISOString(), validUntil: new Date(Date.now() + 86400000).toISOString(), maxUses: 50, currentUses: 23, centerId: "kolkata", createdBy: "admin1", isActive: true },
      { code: "MEETING01", validFrom: new Date(Date.now() - 3600000).toISOString(), validUntil: new Date(Date.now() + 7200000).toISOString(), maxUses: 10, currentUses: 8, centerId: "pune", createdBy: "admin2", isActive: true },
      { code: "TRAINING", validFrom: new Date(Date.now() - 86400000).toISOString(), validUntil: new Date(Date.now() + 172800000).toISOString(), maxUses: 100, currentUses: 45, centerId: "bangalore", createdBy: "admin1", isActive: true },
    ];
    codeData.forEach((c, i) => {
      const id = `code${i + 1}`;
      this.accessCodes.set(id, { ...c, id });
    });

    // Seed guest users
    const userData: Omit<GuestUser, "id" | "createdAt">[] = [
      { name: "Ramesh Kumar", phone: "9876543210", email: "ramesh@company.com", organization: "TCS", purpose: "Project meeting", authMethod: "otp", status: "active", centerId: "kolkata", sessionStart: new Date().toISOString() },
      { name: "Priya Patel", phone: "9876543211", email: "priya@startup.io", organization: "TechStartup", purpose: "Collaboration", authMethod: "sponsor", status: "pending", centerId: "pune", sponsorId: "sp1" },
      { name: "Amit Singh", phone: "9876543212", organization: "Infosys", purpose: "Training", authMethod: "access_code", status: "active", centerId: "bangalore", accessCodeId: "code3", sessionStart: new Date().toISOString() },
    ];
    userData.forEach((u, i) => {
      const id = `user${i + 1}`;
      this.guestUsers.set(id, { ...u, id, createdAt: new Date().toISOString() } as GuestUser);
    });

    // Seed logs
    const logData: Omit<LogEntry, "id">[] = [
      { timestamp: new Date().toISOString(), eventType: "security", severity: "warning", message: "Failed authentication attempt detected", source: "AP-KOL-01", centerId: "kolkata", details: { attempts: "3", ip: "192.168.1.50" } },
      { timestamp: new Date(Date.now() - 300000).toISOString(), eventType: "client", severity: "info", message: "New guest user connected via OTP", source: "Guest Portal", centerId: "pune", userId: "user1" },
      { timestamp: new Date(Date.now() - 600000).toISOString(), eventType: "device", severity: "error", message: "Access point went offline", source: "AP-KOL-03", centerId: "kolkata", deviceId: "dev3" },
      { timestamp: new Date(Date.now() - 900000).toISOString(), eventType: "admin", severity: "info", message: "Access code generated", source: "Admin Portal", centerId: "delhi", userId: "admin1" },
      { timestamp: new Date(Date.now() - 1200000).toISOString(), eventType: "security", severity: "critical", message: "Rogue access point detected", source: "Security Monitor", centerId: "bangalore" },
    ];
    logData.forEach((l, i) => {
      const id = `log${i + 1}`;
      this.logs.set(id, { ...l, id } as LogEntry);
    });
  }

  // Guest Users
  async getGuestUsers(centerId?: string): Promise<GuestUser[]> {
    const users = Array.from(this.guestUsers.values());
    if (centerId && centerId !== "all") {
      return users.filter(u => u.centerId === centerId);
    }
    return users;
  }

  async getGuestUser(id: string): Promise<GuestUser | undefined> {
    return this.guestUsers.get(id);
  }

  async createGuestUser(user: InsertGuestUser): Promise<GuestUser> {
    const id = randomUUID();
    const newUser: GuestUser = {
      ...user,
      id,
      status: user.authMethod === "sponsor" ? "pending" : "active",
      createdAt: new Date().toISOString(),
      sessionStart: user.authMethod !== "sponsor" ? new Date().toISOString() : undefined,
    };
    this.guestUsers.set(id, newUser);
    return newUser;
  }

  async updateGuestUserStatus(id: string, status: GuestUserStatus): Promise<GuestUser | undefined> {
    const user = this.guestUsers.get(id);
    if (!user) return undefined;
    const updated = { ...user, status };
    if (status === "active" && !user.sessionStart) {
      updated.sessionStart = new Date().toISOString();
    }
    this.guestUsers.set(id, updated);
    return updated;
  }

  // Devices
  async getDevices(centerId?: string): Promise<Device[]> {
    const devices = Array.from(this.devices.values());
    if (centerId && centerId !== "all") {
      return devices.filter(d => d.centerId === centerId);
    }
    return devices;
  }

  async getDevice(id: string): Promise<Device | undefined> {
    return this.devices.get(id);
  }

  async createDevice(device: InsertDevice): Promise<Device> {
    const id = randomUUID();
    const newDevice: Device = {
      ...device,
      id,
      status: "online",
      lastSeen: new Date().toISOString(),
    };
    this.devices.set(id, newDevice);
    return newDevice;
  }

  async updateDeviceStatus(id: string, status: DeviceStatus): Promise<Device | undefined> {
    const device = this.devices.get(id);
    if (!device) return undefined;
    const updated = { ...device, status, lastSeen: new Date().toISOString() };
    this.devices.set(id, updated);
    return updated;
  }

  // Access Codes
  async getAccessCodes(centerId?: string): Promise<AccessCode[]> {
    const codes = Array.from(this.accessCodes.values());
    if (centerId && centerId !== "all") {
      return codes.filter(c => c.centerId === centerId);
    }
    return codes;
  }

  async getAccessCode(id: string): Promise<AccessCode | undefined> {
    return this.accessCodes.get(id);
  }

  async getAccessCodeByCode(code: string): Promise<AccessCode | undefined> {
    return Array.from(this.accessCodes.values()).find(c => c.code === code);
  }

  async createAccessCode(code: InsertAccessCode): Promise<AccessCode> {
    const id = randomUUID();
    const newCode: AccessCode = {
      ...code,
      id,
      currentUses: 0,
    };
    this.accessCodes.set(id, newCode);
    return newCode;
  }

  async useAccessCode(code: string): Promise<AccessCode | undefined> {
    const accessCode = await this.getAccessCodeByCode(code);
    if (!accessCode) return undefined;
    if (!accessCode.isActive) return undefined;
    if (new Date(accessCode.validUntil) < new Date()) return undefined;
    if (accessCode.currentUses >= accessCode.maxUses) return undefined;

    const updated = { ...accessCode, currentUses: accessCode.currentUses + 1 };
    this.accessCodes.set(accessCode.id, updated);
    return updated;
  }

  async deactivateAccessCode(id: string): Promise<AccessCode | undefined> {
    const code = this.accessCodes.get(id);
    if (!code) return undefined;
    const updated = { ...code, isActive: false };
    this.accessCodes.set(id, updated);
    return updated;
  }

  // Sponsors
  async getSponsors(centerId?: string): Promise<Sponsor[]> {
    const sponsors = Array.from(this.sponsors.values());
    if (centerId && centerId !== "all") {
      return sponsors.filter(s => s.centerId === centerId);
    }
    return sponsors;
  }

  async getSponsor(id: string): Promise<Sponsor | undefined> {
    return this.sponsors.get(id);
  }

  // Logs
  async getLogs(centerId?: string, eventType?: string): Promise<LogEntry[]> {
    let logs = Array.from(this.logs.values());
    if (centerId && centerId !== "all") {
      logs = logs.filter(l => l.centerId === centerId);
    }
    if (eventType && eventType !== "all") {
      logs = logs.filter(l => l.eventType === eventType);
    }
    return logs.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  }

  async createLog(log: Omit<LogEntry, "id">): Promise<LogEntry> {
    const id = randomUUID();
    const newLog: LogEntry = { ...log, id };
    this.logs.set(id, newLog);
    return newLog;
  }

  // Dashboard Stats
  async getDashboardStats(centerId?: string): Promise<DashboardStats> {
    const users = await this.getGuestUsers(centerId);
    const devices = await this.getDevices(centerId);
    const activeUsers = users.filter(u => u.status === "active").length;
    const devicesOnline = devices.filter(d => d.status === "online").length;
    const devicesOffline = devices.filter(d => d.status === "offline").length;
    const pendingApprovals = users.filter(u => u.status === "pending").length;
    const logs = await this.getLogs(centerId);
    const alertsCount = logs.filter(l => l.severity === "warning" || l.severity === "error" || l.severity === "critical").length;

    return {
      activeUsers,
      devicesOnline,
      devicesOffline,
      pendingApprovals,
      alertsCount,
      totalCenters: centers.length,
    };
  }

  // OTP
  async storeOtp(phone: string, otp: string): Promise<void> {
    this.otps.set(phone, { otp, expires: Date.now() + 300000 }); // 5 minutes
  }

  async verifyOtp(phone: string, otp: string): Promise<boolean> {
    const stored = this.otps.get(phone);
    if (!stored) return false;
    if (stored.expires < Date.now()) {
      this.otps.delete(phone);
      return false;
    }
    if (stored.otp !== otp) return false;
    this.otps.delete(phone);
    return true;
  }
}

export const storage = new MemStorage();
