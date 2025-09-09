import type { Express } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { storage } from "./storage";
import { processJarvisRequest } from "./services/openai";
import { getWeatherData } from "./services/weather";
import { insertConversationSchema, insertTaskSchema, insertSmartDeviceSchema, insertSystemSettingsSchema } from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // JARVIS Chat endpoint
  app.post("/api/jarvis/chat", async (req, res) => {
    try {
      const { message, language = 'en', history = [] } = req.body;
      
      if (!message) {
        return res.status(400).json({ error: "Message is required" });
      }
      
      const response = await processJarvisRequest({ message, language, history });
      
      // Store conversation if we have a user (for demo, we'll skip user auth)
      // In production, you'd get userId from session/auth
      
      res.json(response);
    } catch (error) {
      console.error('Chat error:', error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Weather endpoint
  app.get("/api/weather", async (req, res) => {
    try {
      const location = req.query.location as string || 'Mumbai';
      
      // Check cache first
      const cached = await storage.getCachedWeather(location);
      if (cached) {
        return res.json(cached.data);
      }
      
      // Fetch fresh data
      const weatherData = await getWeatherData(location);
      
      // Cache the result
      await storage.setCachedWeather(location, weatherData);
      
      res.json(weatherData);
    } catch (error) {
      console.error('Weather error:', error);
      res.status(500).json({ error: "Failed to fetch weather data" });
    }
  });

  // Tasks endpoints
  app.get("/api/tasks", async (req, res) => {
    try {
      // In production, get userId from auth
      const userId = 'demo-user';
      const tasks = await storage.getTasks(userId);
      res.json(tasks);
    } catch (error) {
      console.error('Tasks error:', error);
      res.status(500).json({ error: "Failed to fetch tasks" });
    }
  });

  app.post("/api/tasks", async (req, res) => {
    try {
      const userId = 'demo-user';
      const validatedTask = insertTaskSchema.parse(req.body);
      const task = await storage.createTask(userId, validatedTask);
      res.json(task);
    } catch (error) {
      console.error('Create task error:', error);
      res.status(400).json({ error: "Failed to create task" });
    }
  });

  app.patch("/api/tasks/:id", async (req, res) => {
    try {
      const taskId = req.params.id;
      const updates = req.body;
      const task = await storage.updateTask(taskId, updates);
      
      if (!task) {
        return res.status(404).json({ error: "Task not found" });
      }
      
      res.json(task);
    } catch (error) {
      console.error('Update task error:', error);
      res.status(400).json({ error: "Failed to update task" });
    }
  });

  app.delete("/api/tasks/:id", async (req, res) => {
    try {
      const taskId = req.params.id;
      await storage.deleteTask(taskId);
      res.json({ success: true });
    } catch (error) {
      console.error('Delete task error:', error);
      res.status(500).json({ error: "Failed to delete task" });
    }
  });

  // Smart devices endpoints
  app.get("/api/devices", async (req, res) => {
    try {
      const userId = 'demo-user';
      const devices = await storage.getSmartDevices(userId);
      res.json(devices);
    } catch (error) {
      console.error('Devices error:', error);
      res.status(500).json({ error: "Failed to fetch devices" });
    }
  });

  app.post("/api/devices", async (req, res) => {
    try {
      const userId = 'demo-user';
      const validatedDevice = insertSmartDeviceSchema.parse(req.body);
      const device = await storage.createSmartDevice(userId, validatedDevice);
      res.json(device);
    } catch (error) {
      console.error('Create device error:', error);
      res.status(400).json({ error: "Failed to create device" });
    }
  });

  app.patch("/api/devices/:id", async (req, res) => {
    try {
      const deviceId = req.params.id;
      const updates = req.body;
      const device = await storage.updateSmartDevice(deviceId, updates);
      
      if (!device) {
        return res.status(404).json({ error: "Device not found" });
      }
      
      res.json(device);
    } catch (error) {
      console.error('Update device error:', error);
      res.status(400).json({ error: "Failed to update device" });
    }
  });

  // System settings endpoints
  app.get("/api/settings", async (req, res) => {
    try {
      const userId = 'demo-user';
      const settings = await storage.getSystemSettings(userId);
      res.json(settings || {
        wakeWordEnabled: true,
        ttsEnabled: true,
        offlineMode: false,
        language: 'en',
        voiceType: 'female'
      });
    } catch (error) {
      console.error('Settings error:', error);
      res.status(500).json({ error: "Failed to fetch settings" });
    }
  });

  app.post("/api/settings", async (req, res) => {
    try {
      const userId = 'demo-user';
      const validatedSettings = insertSystemSettingsSchema.parse(req.body);
      const settings = await storage.updateSystemSettings(userId, validatedSettings);
      res.json(settings);
    } catch (error) {
      console.error('Update settings error:', error);
      res.status(400).json({ error: "Failed to update settings" });
    }
  });

  // Conversations endpoint
  app.get("/api/conversations", async (req, res) => {
    try {
      const userId = 'demo-user';
      const conversations = await storage.getConversations(userId);
      res.json(conversations);
    } catch (error) {
      console.error('Conversations error:', error);
      res.status(500).json({ error: "Failed to fetch conversations" });
    }
  });

  const httpServer = createServer(app);

  // WebSocket server for real-time voice communication
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });

  wss.on('connection', (ws: WebSocket) => {
    console.log('WebSocket client connected');

    ws.on('message', async (message: Buffer) => {
      try {
        const data = JSON.parse(message.toString());
        
        if (data.type === 'voice_command') {
          // Process voice command
          const response = await processJarvisRequest({
            message: data.command,
            language: data.language || 'en',
            history: data.history || []
          });
          
          ws.send(JSON.stringify({
            type: 'jarvis_response',
            ...response
          }));
        }
        
        if (data.type === 'device_control') {
          // Handle device control
          const deviceId = data.deviceId;
          const updates = data.updates;
          
          const device = await storage.updateSmartDevice(deviceId, updates);
          
          ws.send(JSON.stringify({
            type: 'device_updated',
            device
          }));
        }
        
      } catch (error) {
        console.error('WebSocket error:', error);
        ws.send(JSON.stringify({
          type: 'error',
          message: 'Failed to process request'
        }));
      }
    });

    ws.on('close', () => {
      console.log('WebSocket client disconnected');
    });
  });

  return httpServer;
}
