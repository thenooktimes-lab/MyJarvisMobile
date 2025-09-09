import { type User, type InsertUser, type Conversation, type InsertConversation, type Task, type InsertTask, type SmartDevice, type InsertSmartDevice, type SystemSettings, type InsertSystemSettings, type WeatherData } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // User management
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Conversation management
  getConversations(userId: string, limit?: number): Promise<Conversation[]>;
  addConversation(userId: string, conversation: InsertConversation): Promise<Conversation>;
  clearConversations(userId: string): Promise<void>;

  // Task management
  getTasks(userId: string): Promise<Task[]>;
  createTask(userId: string, task: InsertTask): Promise<Task>;
  updateTask(taskId: string, updates: Partial<Task>): Promise<Task | undefined>;
  deleteTask(taskId: string): Promise<void>;

  // Smart device management
  getSmartDevices(userId: string): Promise<SmartDevice[]>;
  createSmartDevice(userId: string, device: InsertSmartDevice): Promise<SmartDevice>;
  updateSmartDevice(deviceId: string, updates: Partial<SmartDevice>): Promise<SmartDevice | undefined>;
  deleteSmartDevice(deviceId: string): Promise<void>;

  // System settings
  getSystemSettings(userId: string): Promise<SystemSettings | undefined>;
  updateSystemSettings(userId: string, settings: InsertSystemSettings): Promise<SystemSettings>;

  // Weather cache
  getCachedWeather(location: string): Promise<WeatherData | undefined>;
  setCachedWeather(location: string, data: any): Promise<WeatherData>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private conversations: Map<string, Conversation>;
  private tasks: Map<string, Task>;
  private smartDevices: Map<string, SmartDevice>;
  private systemSettings: Map<string, SystemSettings>;
  private weatherCache: Map<string, WeatherData>;

  constructor() {
    this.users = new Map();
    this.conversations = new Map();
    this.tasks = new Map();
    this.smartDevices = new Map();
    this.systemSettings = new Map();
    this.weatherCache = new Map();
  }

  // User management
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  // Conversation management
  async getConversations(userId: string, limit: number = 50): Promise<Conversation[]> {
    return Array.from(this.conversations.values())
      .filter(conv => conv.userId === userId)
      .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
      .slice(0, limit);
  }

  async addConversation(userId: string, conversation: InsertConversation): Promise<Conversation> {
    const id = randomUUID();
    const newConversation: Conversation = {
      ...conversation,
      id,
      userId,
      timestamp: new Date(),
    };
    this.conversations.set(id, newConversation);
    return newConversation;
  }

  async clearConversations(userId: string): Promise<void> {
    const userConversations = Array.from(this.conversations.entries())
      .filter(([_, conv]) => conv.userId === userId)
      .map(([id]) => id);
    
    userConversations.forEach(id => this.conversations.delete(id));
  }

  // Task management
  async getTasks(userId: string): Promise<Task[]> {
    return Array.from(this.tasks.values())
      .filter(task => task.userId === userId)
      .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
  }

  async createTask(userId: string, task: InsertTask): Promise<Task> {
    const id = randomUUID();
    const newTask: Task = {
      ...task,
      id,
      userId,
      completed: false,
      createdAt: new Date(),
    };
    this.tasks.set(id, newTask);
    return newTask;
  }

  async updateTask(taskId: string, updates: Partial<Task>): Promise<Task | undefined> {
    const existingTask = this.tasks.get(taskId);
    if (!existingTask) return undefined;

    const updatedTask = { ...existingTask, ...updates };
    this.tasks.set(taskId, updatedTask);
    return updatedTask;
  }

  async deleteTask(taskId: string): Promise<void> {
    this.tasks.delete(taskId);
  }

  // Smart device management
  async getSmartDevices(userId: string): Promise<SmartDevice[]> {
    return Array.from(this.smartDevices.values())
      .filter(device => device.userId === userId);
  }

  async createSmartDevice(userId: string, device: InsertSmartDevice): Promise<SmartDevice> {
    const id = randomUUID();
    const newDevice: SmartDevice = {
      ...device,
      id,
      userId,
      status: 'off',
      value: null,
    };
    this.smartDevices.set(id, newDevice);
    return newDevice;
  }

  async updateSmartDevice(deviceId: string, updates: Partial<SmartDevice>): Promise<SmartDevice | undefined> {
    const existingDevice = this.smartDevices.get(deviceId);
    if (!existingDevice) return undefined;

    const updatedDevice = { ...existingDevice, ...updates };
    this.smartDevices.set(deviceId, updatedDevice);
    return updatedDevice;
  }

  async deleteSmartDevice(deviceId: string): Promise<void> {
    this.smartDevices.delete(deviceId);
  }

  // System settings
  async getSystemSettings(userId: string): Promise<SystemSettings | undefined> {
    return Array.from(this.systemSettings.values())
      .find(settings => settings.userId === userId);
  }

  async updateSystemSettings(userId: string, settings: InsertSystemSettings): Promise<SystemSettings> {
    const existing = await this.getSystemSettings(userId);
    
    if (existing) {
      const updated = { ...existing, ...settings };
      this.systemSettings.set(existing.id, updated);
      return updated;
    } else {
      const id = randomUUID();
      const newSettings: SystemSettings = {
        ...settings,
        id,
        userId,
      };
      this.systemSettings.set(id, newSettings);
      return newSettings;
    }
  }

  // Weather cache
  async getCachedWeather(location: string): Promise<WeatherData | undefined> {
    const cached = Array.from(this.weatherCache.values())
      .find(weather => weather.location === location);
    
    // Check if cache is still fresh (less than 10 minutes old)
    if (cached && Date.now() - cached.lastUpdated.getTime() < 10 * 60 * 1000) {
      return cached;
    }
    
    return undefined;
  }

  async setCachedWeather(location: string, data: any): Promise<WeatherData> {
    const id = randomUUID();
    const weatherData: WeatherData = {
      id,
      location,
      data,
      lastUpdated: new Date(),
    };
    this.weatherCache.set(id, weatherData);
    return weatherData;
  }
}

export const storage = new MemStorage();
