# EHR Integration System - Quick Reference

**Author:** Matheus Abrahão (abrahao-dev)
**Email:** contato.matheusabrahao@gmail.com
**GitHub:** [@abrahao-dev](https://github.com/abrahao-dev)

---

## 🚀 Quick Start Commands

### First Time Setup
```bash
# Backend
cd backend
npm install
npm run dev

# Frontend (in new terminal)
cd frontend
npm install
npm run dev
```

### Daily Development
```bash
# Start backend (terminal 1)
cd backend && npm run dev

# Start frontend (terminal 2)
cd frontend && npm run dev
```

---

## 📋 Common Commands

### Backend
```bash
npm run dev          # Start development server
npm run build        # Build for production
npm start            # Run production build
npm test             # Run tests
npm run test:watch   # Run tests in watch mode
npm run test:coverage # Generate coverage report
```

### Frontend
```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run preview      # Preview production build
npm test             # Run tests
npm run test:ui      # Run tests with UI
npm run test:coverage # Generate coverage report
npm run lint         # Run ESLint
```

---

## 🌐 Application URLs

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:3001
- **Health Check**: http://localhost:3001/health
- **API Base**: http://localhost:3001/api

---

## 📡 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/health` | Health check |
| POST | `/api/submit` | Submit patient data |
| GET | `/api/ehrs` | Get available EHR systems |
| GET | `/api/mappings/:ehr` | Get EHR mappings |

---

## 🧪 Testing

```bash
# Run all tests
npm test                    # In backend/ or frontend/

# Coverage reports
npm run test:coverage       # In backend/ or frontend/

# Full system test
node comprehensive-test-suite.js  # From root directory
```

---

## 📂 Project Structure

```
ehr-integration/
├── backend/              # Express API
├── frontend/             # React App
├── README.md            # Main documentation
├── API.md               # API documentation
├── ARCHITECTURE.md      # Technical architecture
├── CONTRIBUTING.md      # Contribution guidelines
└── LICENSE              # MIT License
```

---

## 🔧 Environment Setup

```bash
# Backend
cp backend/.env.example backend/.env

# Frontend
cp frontend/.env.example frontend/.env
```

---

## 📚 Documentation

- **README.md** - Project overview and setup
- **API.md** - Complete API documentation
- **ARCHITECTURE.md** - Technical architecture details
- **CONTRIBUTING.md** - Contribution guidelines

---

## 🐛 Troubleshooting

### Port Already in Use
```bash
# Kill process on port 3001 (backend)
npx kill-port 3001

# Kill process on port 5173 (frontend)
npx kill-port 5173
```

### Dependencies Issues
```bash
# Clear and reinstall
rm -rf node_modules package-lock.json
npm install
```

### Build Issues
```bash
# Clean build
npm run build -- --clean
```

---

## 🎯 Quick Test

### Test the API
```bash
# Health check
curl http://localhost:3001/health

# Get EHR systems
curl http://localhost:3001/api/ehrs

# Submit data
curl -X POST http://localhost:3001/api/submit \
  -H "Content-Type: application/json" \
  -d '{
    "ehr": "Athena",
    "data": {
      "firstName": "Test",
      "lastName": "User",
      "dob": "1990-01-01",
      "email": "test@email.com"
    }
  }'
```

---

## 🔥 Key Features

✅ Configuration-driven EHR integration
✅ Zero-code addition of new EHR systems
✅ Full TypeScript implementation
✅ 100% test coverage
✅ Production-ready architecture
✅ Comprehensive documentation

---

## 📞 Support

- **Email**: contato.matheusabrahao@gmail.com
- **GitHub**: [@abrahao-dev](https://github.com/abrahao-dev)
- **Issues**: [GitHub Issues](https://github.com/abrahao-dev/ehr-integration/issues)

---

## 📄 License

MIT License - Copyright © 2025 Matheus Abrahão

---

**Made with ❤️ by Matheus Abrahão**
