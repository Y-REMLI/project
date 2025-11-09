# Yodio Frontend

**Text-to-Speech Audiobook Platform - Angular Frontend**

This is the frontend application for Yodio, a web-based platform for creating and managing audiobooks with advanced text-to-speech features, character voice management, and script processing.

## 🎯 Purpose

The Yodio frontend provides a modern, responsive user interface for:
- Creating and managing audiobook projects
- Managing chapters within audiobooks
- Defining and configuring character voices (using Edge TTS)
- Processing scripts with line-by-line character assignments
- Generating high-quality audio from scripts with smart compilation
- Playing back and managing generated audio files

## 🛠️ Tech Stack

- **Framework**: Angular 18+ (Standalone Components)
- **Language**: TypeScript 5+
- **Styling**: CSS3 with custom components
- **HTTP Client**: Angular HttpClient
- **Forms**: Angular FormsModule (Template-driven)
- **Routing**: Angular Router
- **Authentication**: JWT tokens

## 📋 Prerequisites

Before you begin, ensure you have the following installed:
- **Node.js**: v18.x or higher
- **npm**: v9.x or higher (comes with Node.js)
- **Angular CLI**: v18.x (will be installed with npm install)

## 🚀 Installation

### 1. Clone the repository
```bash
cd yodio-frontend
```

### 2. Install dependencies
```bash
npm install
```

This will install all required packages including:
- Angular framework and CLI
- TypeScript
- Development tools and dependencies

### 3. Configure environment
The application uses environment files for configuration. Check `src/environments/`:
- `environment.ts` - Development configuration
- `environment.prod.ts` - Production configuration (if exists)

Default API URL is typically: `http://localhost:8000`

## 🏃 Running the Application

### Development Server
```bash
npm start
```
Or use Angular CLI directly:
```bash
ng serve
```

The application will be available at: **http://localhost:4200**

The dev server will automatically reload when you make changes to the source files.

### Build for Production
```bash
npm run build
```
Or:
```bash
ng build --configuration production
```

Production files will be generated in the `dist/` directory.

## 📁 Project Structure

```
yodio-frontend/
├── src/
│   ├── app/
│   │   ├── components/
│   │   │   ├── audiobook-list/          # Audiobook management
│   │   │   ├── chapter-list/            # Chapter management
│   │   │   ├── character-list/          # Character voice management
│   │   │   ├── dashboard/               # Main dashboard
│   │   │   ├── login/                   # Authentication
│   │   │   ├── script-processor/        # Smart script editor & audio compiler
│   │   │   └── signup/                  # User registration
│   │   ├── services/
│   │   │   ├── auth.service.ts          # JWT authentication
│   │   │   ├── audiobook.service.ts     # Audiobook API
│   │   │   ├── character.service.ts     # Character API
│   │   │   └── chapter.service.ts       # Chapter API
│   │   ├── guards/
│   │   │   └── auth.guard.ts            # Route protection
│   │   └── app.routes.ts                # Application routing
│   ├── environments/
│   │   └── environment.ts               # Environment config
│   ├── assets/                          # Static assets
│   ├── global_styles.css                # Global styles
│   └── index.html                       # Main HTML file
├── angular.json                         # Angular configuration
├── package.json                         # Dependencies
├── tsconfig.json                        # TypeScript config
└── README.md                            # This file
```

## ✨ Key Features

### 1. **Audiobook Management**
- Create, edit, and delete audiobooks
- View audiobook details and metadata
- Organize audiobooks by project

### 2. **Chapter Management**
- Add chapters to audiobooks
- Reorder chapters
- Edit chapter metadata
- Navigate to chapter scripts

### 3. **Character Voice Management**
- Create character profiles with custom voices
- Configure TTS settings (pitch, rate, volume)
- Select from Edge TTS voice library
- Preview character voices
- Assign characters to script lines

### 4. **Smart Script Processor**
- **Multiple Input Modes**: File upload or direct text input
- **Line-by-line editing**: Edit each line independently
- **Character assignment**: Assign voices to each line
- **Line types**: Dialogue, Narration, Action
- **Emotion control**: Set emotional tone for dialogue
- **Smart Audio Compiler**:
  - Incremental compilation (only regenerate changed lines)
  - Force regeneration mode (rebuild all audio)
  - Automatic backup and recovery
  - Persistent audio state
- **Audio playback**: Preview individual lines or complete chapter audio
- **Auto-save**: Automatic script saving before audio generation

### 5. **Authentication & Security**
- JWT-based authentication
- Protected routes
- Token refresh handling
- Secure API communication

## 🔌 API Integration

The frontend communicates with the backend API at `http://localhost:8000` (configurable in environment files).

### Main API Endpoints:
- `POST /auth/signup` - User registration
- `POST /auth/login` - User login
- `GET /api/audiobooks` - List audiobooks
- `POST /api/audiobooks` - Create audiobook
- `GET /api/books/{id}/chapters` - List chapters
- `GET /api/books/{id}/characters` - List characters
- `GET /api/books/{bookId}/chapters/{chapterId}/script` - Get script
- `PUT /api/books/{bookId}/chapters/{chapterId}/script` - Save script
- `GET /api/books/{bookId}/chapters/{chapterId}/audio_status` - Check audio status
- `POST /api/books/{bookId}/chapters/{chapterId}/generate_audio` - Generate audio

## 🧪 Testing

```bash
# Run unit tests
ng test

# Run end-to-end tests
ng e2e
```

## 🔧 Development Tips

### Hot Reload
The dev server supports hot module replacement. Changes to TypeScript, HTML, or CSS files will automatically reload the browser.

### Debugging
- Use browser DevTools (F12) for debugging
- Angular DevTools extension for Chrome/Firefox recommended
- Console logs are preserved in development mode

### Code Style
- Follow Angular style guide
- Use TypeScript strict mode
- Prefer standalone components
- Use reactive forms for complex forms

## 📝 Available Scripts

- `npm start` - Start development server
- `npm run build` - Build for production
- `npm test` - Run unit tests
- `npm run lint` - Lint TypeScript files
- `ng serve` - Alternative to npm start
- `ng build` - Alternative to npm run build
- `ng generate component <name>` - Generate new component

## 🐛 Troubleshooting

### Port already in use
If port 4200 is already in use:
```bash
ng serve --port 4201
```

### Module not found errors
```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

### Build errors
```bash
# Clear Angular cache
rm -rf .angular
ng serve
```

## 📚 Documentation

For detailed documentation on specific features, see:
- `SCRIPT_PROCESSOR_COMPLETE_SUMMARY.md` - Script processor implementation
- `SMART_AUDIO_COMPILER_IMPLEMENTATION.md` - Audio compilation system
- `CHARACTER_LIST_IMPLEMENTATION_COMPLETE.md` - Character management
- `DASHBOARD_IMPLEMENTATION_COMPLETE.md` - Dashboard features

## 🔗 Related Repositories

- **Backend API**: See `yodio-backend` folder for the FastAPI backend

## 📄 License

[Specify your license here]

## 👥 Contributing

[Specify contribution guidelines here]

## 📧 Contact

[Specify contact information here]

---

**Note**: Make sure the backend API is running before starting the frontend application.
