# OMS Bot UI

AI-powered OMS workflow assistant for seamless task management and automation.

## Development Setup

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn

### Installation
```bash
npm install
```

## 🚀 **Run Modes & Backend Configuration**

The application supports multiple run modes with different backend configurations. Here's a clear breakdown:

### **1. Development Mode (npm run dev)**

**Command:** `npm run dev`
**URL:** `http://localhost:3000` (or `http://localhost:3001` if 3000 is busy)

#### **Backend Options in Development:**

| Mode | Command | URL | Backend | Proxy Path | Use Case |
|------|---------|-----|---------|------------|----------|
| **AWS** | `npm run dev:aws` | `http://localhost:3000` | AWS API Gateway | `/api/*` | Test production API |
| **Local** | `npm run dev:local` | `http://localhost:3000` | Local Backend | `/local-api/*` | Local development |
| **Default** | `npm run dev` | `http://localhost:3000` | AWS API Gateway | `/api/*` | Default development |

#### **How to Switch Backends in Development:**

**Method 1: Environment Variables (Recommended)**
```bash
# AWS Backend
npm run dev:aws

# Local Backend
npm run dev:local
```

**Method 2: URL Parameter (Fallback)**
```bash
# AWS Backend (default)
http://localhost:3000

# Local Backend
http://localhost:3000?backend=local
```

**Method 3: Programmatic**
```javascript
import { switchBackendMode } from './src/api/endpoints';

// Switch to local backend
switchBackendMode('local');

// Switch to AWS backend
switchBackendMode('aws');
```

### **2. Production Build (npm run build)**

**Command:** `npm run build`
**Output:** `dist/` folder

#### **Backend Configuration:**
- **Backend:** AWS API Gateway (direct calls)
- **Proxy:** None (direct API calls)
- **Use Case:** Deploy to production

## 🔧 **Backend Configuration Details**

### **Development Proxy Configuration (vite.config.js):**

```javascript
proxy: {
  // AWS Backend Proxy
  '/api': {
    target: 'https://r28fisu1gi.execute-api.ap-south-1.amazonaws.com',
    changeOrigin: true,
    rewrite: (path) => path.replace(/^\/api/, ''),
  },
  // Local Backend Proxy
  '/local-api': {
    target: 'http://localhost:8001',
    changeOrigin: true,
    rewrite: (path) => path.replace(/^\/local-api/, ''),
  }
}
```

### **API Endpoints Configuration:**

| Environment | Backend Mode | Endpoint Pattern | Example |
|-------------|--------------|------------------|---------|
| Development | AWS | `/api/chat` | `http://localhost:3000/api/chat` |
| Development | Local | `/local-api/chat` | `http://localhost:3000/local-api/chat` |
| Production | AWS | Direct | `https://r28fisu1gi.execute-api.ap-south-1.amazonaws.com/chat` |

## 📋 **Quick Reference Guide**

### **For Local Development:**
```bash
# Start local backend on port 8001
# Then start frontend with local backend
npm run dev:local

# Access the app
http://localhost:3000
```

### **For AWS API Testing:**
```bash
# Start frontend with AWS backend
npm run dev:aws

# Access the app
http://localhost:3000
```

### **For Default Development:**
```bash
# Start frontend with default backend (AWS)
npm run dev

# Access the app
http://localhost:3000
```

### **For Production Deployment:**
```bash
npm run build

# Deploy the dist/ folder to your hosting service
```

## 🔍 **How to Check Current Backend Mode:**

```javascript
import { getBackendInfo } from './src/api/endpoints';

const info = getBackendInfo();
console.log(info);
// Output: { mode: 'aws', url: 'AWS API Gateway', proxyPath: '/api' }
// or: { mode: 'local', url: 'http://localhost:8001', proxyPath: '/local-api' }
```

## 🎯 **Summary Table**

| Run Mode | Command | URL | Backend | Proxy | Use Case |
|----------|---------|-----|---------|-------|----------|
| **Dev + AWS** | `npm run dev:aws` | `localhost:3000` | AWS API Gateway | `/api/*` | Test production API |
| **Dev + Local** | `npm run dev:local` | `localhost:3000` | Local Backend | `/local-api/*` | Local development |
| **Dev + Default** | `npm run dev` | `localhost:3000` | AWS API Gateway | `/api/*` | Default development |
| **Production** | `npm run build` | Deployed URL | AWS API Gateway | None | Live production |

This configuration allows you to seamlessly switch between different backends during development while maintaining a clean production deployment.
