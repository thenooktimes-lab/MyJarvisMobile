# Overview

This is a JARVIS (Just A Rather Very Intelligent System) AI assistant web application inspired by Tony Stark's AI from Iron Man. The application features a React frontend with a futuristic UI design and an Express.js backend that integrates with OpenAI's API for conversational AI capabilities. The system supports voice recognition, text-to-speech, smart home controls, task management, weather information, and multi-language support (English, Hindi, and Hinglish).

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React 18 with TypeScript using Vite as the build tool
- **UI Framework**: Radix UI components with shadcn/ui component library for consistent, accessible UI components
- **Styling**: Tailwind CSS with custom CSS variables for theming, featuring a dark sci-fi aesthetic with holographic effects
- **State Management**: TanStack Query (React Query) for server state management and API caching
- **Routing**: Wouter for lightweight client-side routing
- **Voice Integration**: Web Speech API for both speech recognition and text-to-speech functionality

## Backend Architecture
- **Framework**: Express.js with TypeScript running on Node.js
- **Database ORM**: Drizzle ORM configured for PostgreSQL with type-safe database operations
- **API Design**: RESTful API endpoints with JSON responses
- **Development Setup**: Vite development server with HMR (Hot Module Replacement) for the frontend, tsx for TypeScript execution in development

## Data Storage Solutions
- **Primary Database**: PostgreSQL configured through Drizzle ORM
- **Database Provider**: Neon Database (serverless PostgreSQL)
- **Schema Management**: Drizzle Kit for database migrations and schema management
- **In-Memory Storage**: Fallback MemStorage class for development/demo purposes when database is unavailable

## Authentication and Authorization
- **Session Management**: connect-pg-simple for PostgreSQL session storage
- **Current State**: Basic user schema defined but authentication not fully implemented (designed for future implementation)

## Key Features and Components
- **AI Chat Interface**: OpenAI API integration for conversational AI with context management
- **Voice Recognition**: Wake word detection ("Hey JARVIS") with continuous listening capabilities
- **Smart Home Controls**: Demo interface for controlling lights, AC, speakers, and other IoT devices
- **Task Management**: Create, update, and track tasks with priority levels and due dates
- **Weather Integration**: OpenWeatherMap API integration with caching for weather data
- **Multi-language Support**: English, Hindi, and Hinglish language options
- **Real-time Features**: WebSocket support for real-time communication

## Design Patterns
- **Component Architecture**: Modular React components with clear separation of concerns
- **Custom Hooks**: Reusable hooks for voice recognition, text-to-speech, and AI interactions
- **Type Safety**: Comprehensive TypeScript types shared between frontend and backend via a shared schema
- **Error Handling**: Centralized error handling with user-friendly error messages
- **Responsive Design**: Mobile-first approach with bottom navigation for mobile devices

# External Dependencies

## AI and Machine Learning
- **OpenAI API**: GPT models for conversational AI and natural language processing
- **Web Speech API**: Browser-native speech recognition and synthesis

## Database and Storage
- **Neon Database**: Serverless PostgreSQL hosting
- **Drizzle ORM**: Type-safe database operations and migrations

## Weather Services
- **OpenWeatherMap API**: Real-time weather data and forecasting

## UI and Design
- **Radix UI**: Headless UI components for accessibility
- **Tailwind CSS**: Utility-first CSS framework
- **Lucide React**: Icon library for consistent iconography
- **Google Fonts**: Orbitron and Exo 2 fonts for sci-fi aesthetic

## Development Tools
- **Vite**: Fast build tool and development server
- **TypeScript**: Type safety across the entire application
- **ESBuild**: Fast JavaScript bundler for production builds
- **React Hook Form**: Form handling with validation
- **Zod**: Runtime type validation and schema parsing

## Communication
- **TanStack Query**: Server state management with intelligent caching
- **WebSocket (ws)**: Real-time bidirectional communication
- **Date-fns**: Date manipulation and formatting utilities