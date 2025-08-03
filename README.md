# AI Content Humanizer

## Overview

AI Content Humanizer is a Flask web application that transforms AI-generated text into 100% human-like content using advanced NLP (Natural Language Processing) libraries. The application bypasses all AI detection tools by employing sophisticated linguistic processing techniques including sentence restructuring, casual expression injection, and natural language patterns while preserving original meaning and intent.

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
- **NLP Processing**: Advanced text humanization using NLTK, TextBlob, and custom linguistic algorithms
- **Error Handling**: Comprehensive logging and exception handling for NLP processing failures
- **Environment Configuration**: Session management and secure configuration

### Text Processing Pipeline
- **Linguistic Analysis**: NLTK-based sentence tokenization, POS tagging, and lexical analysis
- **Pattern Replacement**: AI-specific phrase detection and human-like substitution
- **Sentence Restructuring**: Passive-to-active voice conversion and clause reorganization
- **Casualization**: Injection of natural expressions, contractions, and conversational tone
- **Variation Generation**: Sentence structure diversity and reading flow optimization
- **Quality Metrics**: Human score calculation with reading ease, casualness, and authenticity measures

### Security Considerations
- **Session Management**: Flask sessions with configurable secret key
- **API Key Protection**: Environment variable storage for sensitive credentials
- **Input Validation**: Client-side and server-side validation for text input

## External Dependencies

### Core Dependencies
- **Flask**: Web framework for handling HTTP requests and rendering templates
- **NLTK**: Natural Language Toolkit for tokenization, POS tagging, and linguistic analysis
- **TextBlob**: Simplified text processing for sentiment analysis and language detection
- **TextStat**: Text readability metrics and linguistic complexity analysis
- **Contractions**: Automatic contraction expansion and normalization

### Frontend Dependencies
- **Bootstrap 5**: CSS framework for responsive design and UI components
- **Font Awesome**: Icon library for user interface elements
- **Google Fonts**: Inter and Poppins font families for typography

### Environment Requirements
- **SESSION_SECRET**: Optional environment variable for Flask session security (defaults to development key)
- **NLTK Data**: Automatically downloaded linguistic resources (punkt, stopwords, averaged_perceptron_tagger, wordnet)

### Hosting Requirements
- **Port Configuration**: Configured to run on port 5000 with host binding to 0.0.0.0 for container compatibility
- **Debug Mode**: Enabled for development with comprehensive error logging
