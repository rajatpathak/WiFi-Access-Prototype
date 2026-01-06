import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { 
  insertGuestUserSchema, 
  insertAccessCodeSchema,
  otpRequestSchema,
  otpVerifySchema,
  sponsorRequestSchema,
  accessCodeRequestSchema,
} from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  // Dashboard Stats
  app.get("/api/stats", async (req, res) => {
    const centerId = req.query.center as string | undefined;
    const stats = await storage.getDashboardStats(centerId);
    res.json(stats);
  });

  // Guest Users
  app.get("/api/users", async (req, res) => {
    const centerId = req.query.center as string | undefined;
    const users = await storage.getGuestUsers(centerId);
    res.json(users);
  });

  app.get("/api/users/:id", async (req, res) => {
    const user = await storage.getGuestUser(req.params.id);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }
    res.json(user);
  });

  app.patch("/api/users/:id/status", async (req, res) => {
    const { status } = req.body;
    const user = await storage.updateGuestUserStatus(req.params.id, status);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }
    await storage.createLog({
      timestamp: new Date().toISOString(),
      eventType: "admin",
      severity: "info",
      message: `User status updated to ${status}`,
      source: "Admin Portal",
      centerId: user.centerId,
      userId: user.id,
    });
    res.json(user);
  });

  // Devices
  app.get("/api/devices", async (req, res) => {
    const centerId = req.query.center as string | undefined;
    const devices = await storage.getDevices(centerId);
    res.json(devices);
  });

  app.get("/api/devices/:id", async (req, res) => {
    const device = await storage.getDevice(req.params.id);
    if (!device) {
      return res.status(404).json({ error: "Device not found" });
    }
    res.json(device);
  });

  app.patch("/api/devices/:id/status", async (req, res) => {
    const { status } = req.body;
    const device = await storage.updateDeviceStatus(req.params.id, status);
    if (!device) {
      return res.status(404).json({ error: "Device not found" });
    }
    await storage.createLog({
      timestamp: new Date().toISOString(),
      eventType: "device",
      severity: status === "offline" ? "error" : "info",
      message: `Device ${device.name} status changed to ${status}`,
      source: device.name,
      centerId: device.centerId,
      deviceId: device.id,
    });
    res.json(device);
  });

  // Access Codes
  app.get("/api/codes", async (req, res) => {
    const centerId = req.query.center as string | undefined;
    const codes = await storage.getAccessCodes(centerId);
    res.json(codes);
  });

  app.post("/api/codes", async (req, res) => {
    try {
      const data = insertAccessCodeSchema.parse(req.body);
      const code = await storage.createAccessCode(data);
      await storage.createLog({
        timestamp: new Date().toISOString(),
        eventType: "admin",
        severity: "info",
        message: `Access code ${code.code} generated`,
        source: "Admin Portal",
        centerId: code.centerId,
        details: { code: code.code, maxUses: String(code.maxUses) },
      });
      res.status(201).json(code);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      throw error;
    }
  });

  app.delete("/api/codes/:id", async (req, res) => {
    const code = await storage.deactivateAccessCode(req.params.id);
    if (!code) {
      return res.status(404).json({ error: "Access code not found" });
    }
    res.json(code);
  });

  // Sponsors
  app.get("/api/sponsors", async (req, res) => {
    const centerId = req.query.center as string | undefined;
    const sponsors = await storage.getSponsors(centerId);
    res.json(sponsors);
  });

  // Logs
  app.get("/api/logs", async (req, res) => {
    const centerId = req.query.center as string | undefined;
    const eventType = req.query.type as string | undefined;
    const logs = await storage.getLogs(centerId, eventType);
    res.json(logs);
  });

  // OTP Authentication
  app.post("/api/auth/otp/request", async (req, res) => {
    try {
      const { phone, centerId } = otpRequestSchema.parse(req.body);
      const otp = Math.floor(100000 + Math.random() * 900000).toString();
      await storage.storeOtp(phone, otp);
      
      // In a real implementation, this would send an SMS
      console.log(`OTP for ${phone}: ${otp}`);
      
      await storage.createLog({
        timestamp: new Date().toISOString(),
        eventType: "security",
        severity: "info",
        message: `OTP requested for phone ${phone.slice(-4)}`,
        source: "Guest Portal",
        centerId,
      });
      
      // Return OTP in development mode for testing
      const isDev = process.env.NODE_ENV !== "production";
      res.json({ 
        success: true, 
        message: "OTP sent successfully",
        ...(isDev && { otp })
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      throw error;
    }
  });

  app.post("/api/auth/otp/verify", async (req, res) => {
    try {
      const data = otpVerifySchema.parse(req.body);
      const isValid = await storage.verifyOtp(data.phone, data.otp);
      
      if (!isValid) {
        return res.status(401).json({ error: "Invalid or expired OTP" });
      }

      const user = await storage.createGuestUser({
        name: data.name,
        phone: data.phone,
        organization: data.organization,
        purpose: data.purpose,
        authMethod: "otp",
        centerId: data.centerId,
      });

      await storage.createLog({
        timestamp: new Date().toISOString(),
        eventType: "client",
        severity: "info",
        message: `Guest user ${data.name} connected via OTP`,
        source: "Guest Portal",
        centerId: user.centerId,
        userId: user.id,
      });

      res.json({ success: true, user });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      throw error;
    }
  });

  // Sponsor Request
  app.post("/api/auth/sponsor", async (req, res) => {
    try {
      const data = sponsorRequestSchema.parse(req.body);
      
      const sponsor = await storage.getSponsor(data.sponsorId);
      if (!sponsor) {
        return res.status(404).json({ error: "Sponsor not found" });
      }

      const user = await storage.createGuestUser({
        name: data.name,
        email: data.email,
        phone: data.phone,
        organization: data.organization,
        purpose: data.purpose,
        authMethod: "sponsor",
        centerId: data.centerId,
        sponsorId: data.sponsorId,
      });

      await storage.createLog({
        timestamp: new Date().toISOString(),
        eventType: "client",
        severity: "info",
        message: `Sponsor request submitted by ${data.name}`,
        source: "Guest Portal",
        centerId: data.centerId,
        userId: user.id,
        details: { sponsor: sponsor.name },
      });

      res.json({ success: true, user, message: "Request submitted. Awaiting sponsor approval." });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      throw error;
    }
  });

  // Access Code Authentication
  app.post("/api/auth/access-code", async (req, res) => {
    try {
      const data = accessCodeRequestSchema.parse(req.body);
      
      const accessCode = await storage.useAccessCode(data.code);
      if (!accessCode) {
        return res.status(401).json({ error: "Invalid, expired, or exhausted access code" });
      }

      const user = await storage.createGuestUser({
        name: data.name,
        phone: data.phone,
        authMethod: "access_code",
        centerId: data.centerId,
        accessCodeId: accessCode.id,
      });

      await storage.createLog({
        timestamp: new Date().toISOString(),
        eventType: "client",
        severity: "info",
        message: `Guest user ${data.name} connected via access code`,
        source: "Guest Portal",
        centerId: data.centerId,
        userId: user.id,
        details: { code: accessCode.code },
      });

      res.json({ success: true, user });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      throw error;
    }
  });

  return httpServer;
}
