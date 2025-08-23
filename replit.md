# Overview

This is a Korean language cruise travel recommendation web application that provides personalized cruise suggestions based on user preferences. The application uses Google's Gemini AI to generate tailored cruise recommendations and optionally logs the data to Google Sheets for analytics purposes.

The system features a responsive web interface where users input their travel preferences (region, group size, demographics, travel style, duration, and budget), which are then processed by the Gemini AI to provide detailed cruise recommendations including specific cruise lines, ships, itineraries, and costs.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Static Web Application**: Pure HTML, CSS, and JavaScript served from the `public` directory
- **Bootstrap Framework**: Uses Bootstrap 5.3.0 for responsive UI components and styling
- **Single Page Application**: Form-based interface with dynamic content updates via JavaScript
- **Client-Side Form Validation**: Input validation before API submission

## Backend Architecture
- **Express.js Server**: RESTful API server with middleware for CORS, JSON parsing, and static file serving
- **Modular Route Structure**: Separation of concerns with dedicated route handlers in `/routes`
- **Service Layer Pattern**: Business logic separated into service modules (`/services`)
- **Error Handling**: Centralized error handling middleware for consistent error responses

## API Design
- **RESTful Endpoint**: Single POST endpoint `/api/recommend` for cruise recommendation requests
- **JSON Communication**: Request/response format using JSON with structured data validation
- **Async Processing**: Non-blocking Google Sheets logging to maintain response performance

## AI Integration
- **Google Gemini AI**: Uses Gemini 2.5 Flash model for natural language processing and recommendation generation
- **Structured Prompting**: Detailed prompt engineering to ensure consistent JSON response format
- **Input Context Processing**: Converts user preferences into contextual prompts for the AI model

## Data Storage Strategy
- **Optional Google Sheets Integration**: User inputs and recommendations logged to Google Sheets for analytics
- **Environment-Based Configuration**: Google Sheets integration only activated when proper credentials are configured
- **Stateless Design**: No persistent database requirements for core functionality

## Authentication & Security
- **Google Service Account Authentication**: Uses service account credentials for Google Sheets API access
- **Environment Variable Configuration**: Sensitive API keys stored as environment variables
- **CORS Middleware**: Cross-origin request handling for web browser compatibility

# External Dependencies

## Core Dependencies
- **Express.js 5.1.0**: Web application framework for Node.js
- **CORS 2.8.5**: Cross-Origin Resource Sharing middleware

## Google AI & APIs
- **@google/generative-ai 0.24.1**: Google Gemini AI SDK for generating cruise recommendations
- **@google/genai 1.15.0**: Additional Google AI utilities and features
- **google-auth-library 10.2.1**: Authentication library for Google services
- **googleapis 157.0.0**: Google APIs client library for Sheets integration

## Frontend Libraries
- **Bootstrap 5.3.0**: CSS framework for responsive design (CDN)
- **Bootstrap Icons 1.11.0**: Icon library for UI elements (CDN)

## Required Environment Variables
- `GEMINI_API_KEY`: Google Gemini AI API key for recommendation generation
- `GOOGLE_SHEETS_ID`: Google Sheets spreadsheet ID for data logging (optional)
- `GOOGLE_SHEETS_KEY_FILE`: Path to Google service account credentials file (optional)
- `PORT`: Server port configuration (defaults to 8000)

## External Services
- **Google Gemini AI API**: Primary service for generating personalized cruise recommendations
- **Google Sheets API**: Optional service for logging user interactions and recommendations for analytics