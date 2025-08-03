# ConversationMapper

## Overview

ConversationMapper is a full-stack web application that analyzes ChatGPT conversation exports to generate interactive mind maps and comprehensive summaries. The application allows users to upload conversation files in various formats (JSON, TXT, CSV), processes them using OpenAI's API to extract insights, and presents the analysis through an intuitive dashboard interface. The system is designed to help users visualize conversation patterns, extract key themes, and create structured summaries suitable for tools like NotebookLM.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
The client is built using React with TypeScript, utilizing Vite as the build tool and development server. The UI framework is based on shadcn/ui components with Radix UI primitives, styled using Tailwind CSS with a custom design system featuring CSS variables for theming. The application uses Wouter for client-side routing and TanStack Query for server state management and API communication. The component architecture follows a modular pattern with separate components for file upload, mind map visualization (using ReactFlow), conversation summaries, and export functionality.

### Backend Architecture
The server is implemented using Express.js with TypeScript, following a RESTful API design pattern. The application uses a middleware-based architecture with custom logging, error handling, and request processing. File uploads are handled through Multer with memory storage and file type validation. The server implements a service-oriented architecture with separate modules for conversation parsing, OpenAI integration, and data storage abstraction.

### Data Storage Solutions
The application uses Drizzle ORM with PostgreSQL as the primary database, configured to work with Neon Database through connection pooling. The schema defines users and conversations tables with JSONB fields for storing parsed messages, mind map data, and summaries. The DatabaseStorage class implements the IStorage interface and provides full database persistence for conversations and user data. Database tables are automatically created and managed through Drizzle's migration system.

### Authentication and Authorization
While the database schema includes user tables with username and password fields, the current implementation does not enforce authentication mechanisms. The system is designed to support user-based data isolation but operates in an open mode for the current version.

### API Integration and Services
The conversation parser service handles multiple file formats (JSON, TXT, CSV) with specific logic for ChatGPT export formats. The OpenAI service integration uses GPT-4o for generating mind maps and summaries, with structured prompts designed to extract conversation themes, key points, and create hierarchical mind map structures. The system implements proper error handling and API response validation for external service calls.

### Mind Map Generation
Mind maps are generated using OpenAI's structured output capabilities, creating nodes with hierarchical relationships (central, branch, leaf) and edges defining connections. The frontend renders these using ReactFlow with custom node components and interactive features like zooming and panning.

### Export Functionality
The application supports multiple export formats including JSON for mind maps, text for summaries, and structured data for integration with external tools. Export endpoints are designed to provide data in formats optimized for different use cases and third-party integrations.

## External Dependencies

- **Database**: PostgreSQL with Neon Database (@neondatabase/serverless)
- **ORM**: Drizzle ORM with Drizzle Kit for migrations
- **AI Services**: OpenAI API for conversation analysis and mind map generation
- **UI Framework**: Radix UI primitives with shadcn/ui components
- **Styling**: Tailwind CSS with custom design tokens
- **State Management**: TanStack React Query for server state
- **Visualization**: ReactFlow for interactive mind map rendering
- **File Processing**: Multer for handling file uploads
- **Build Tools**: Vite for frontend bundling, esbuild for backend compilation
- **Session Management**: Connect-pg-simple for PostgreSQL-based sessions
- **Development**: Replit-specific plugins for development environment integration

## Deployment Configuration

The application is fully configured for production deployment with:
- **Build Process**: Automated build using `npm run build` creating optimized production files
- **Static Serving**: Production server serves built files from `dist/public` directory
- **Docker Support**: Complete Dockerfile for containerized deployment
- **Environment Configuration**: Environment variables for database and API keys
- **CI/CD**: GitHub Actions workflow for automated testing and deployment
- **Platform Support**: Ready for deployment on Railway, Render, Vercel, DigitalOcean
- **Documentation**: Comprehensive deployment guides and troubleshooting information

Key deployment files:
- `Dockerfile`: Multi-stage Docker build configuration
- `deploy.sh`: Automated deployment script
- `.env.example`: Template for environment variables
- `DEPLOYMENT.md`: Detailed deployment instructions
- `.github/workflows/deploy.yml`: CI/CD pipeline configuration