# AI Content Humanizer

## Overview

AI Content Humanizer is a Flask web application that transforms AI-generated text into natural, human-like content using Google's Gemini AI API. The application provides a simple interface where users can input AI-generated text and receive humanized versions that sound more conversational and natural while maintaining the original meaning and key information.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Template Engine**: Jinja2 templates with Bootstrap 5 for responsive UI
- **Styling**: Custom CSS with CSS variables for theming and Bootstrap components
- **JavaScript**: Vanilla JavaScript for client-side interactions including form handling, character counting, and clipboard operations
- **UI Components**: Toast notifications, form validation, and real-time character counting

### Backend Architecture
- **Framework**: Flask web framework with minimal configuration
- **API Integration**: Google Gemini AI client for text transformation
- **Error Handling**: Comprehensive logging and exception handling for API failures
- **Environment Configuration**: Environment variables for sensitive configuration like API keys and session secrets

### Text Processing Pipeline
- **Prompt Engineering**: Sophisticated system prompt that instructs Gemini to maintain meaning while adding human-like characteristics
- **Content Transformation**: Uses specific parameters (temperature: 0.7, max tokens: 2048) to balance creativity and coherence
- **Quality Control**: Instructions to add natural variations, transitions, and subtle imperfections for authenticity

### Security Considerations
- **Session Management**: Flask sessions with configurable secret key
- **API Key Protection**: Environment variable storage for sensitive credentials
- **Input Validation**: Client-side and server-side validation for text input

## External Dependencies

### Core Dependencies
- **Flask**: Web framework for handling HTTP requests and rendering templates
- **Google Generative AI (genai)**: Primary AI service for text transformation using Gemini 2.5 Flash model

### Frontend Dependencies
- **Bootstrap 5**: CSS framework for responsive design and UI components
- **Font Awesome**: Icon library for user interface elements
- **Google Fonts**: Inter and Poppins font families for typography

### Environment Requirements
- **GEMINI_API_KEY**: Required environment variable for Google AI API access
- **SESSION_SECRET**: Optional environment variable for Flask session security (defaults to development key)

### Hosting Requirements
- **Port Configuration**: Configured to run on port 5000 with host binding to 0.0.0.0 for container compatibility
- **Debug Mode**: Enabled for development with comprehensive error logging