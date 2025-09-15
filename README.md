# IPL T20 Live Dashboard

A responsive dashboard application that displays real-time IPL T20 match information.

## Prerequisites

- Node.js 22.16.0 (use `.nvmrc` file with `nvm use`)
- npm

## Quick Start

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd ipl-dashboard
   ```

2. **Use the correct Node.js version**
   ```bash
   # Use the Node.js version specified in .nvmrc
   nvm use
   
   # If you don't have nvm, install Node.js 22.16.0 manually
   ```

3. **Install dependencies**
   ```bash
   npm install
   ```

4. **Run the development server**
   ```bash
   npm run dev
   ```

5. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## Build & Production

### Development Commands

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Run linting
npm run lint

# Fix linting issues
npm run lint:fix

# Type checking
npm run type-check

# Preview production build
npm run preview
```

### Production Build

1. **Build the application**
   ```bash
   npm run build
   ```

2. **Start production server**
   ```bash
   npm start
   ```

3. **Or preview the build locally**
   ```bash
   npm run preview
   ```

## Deployment

### Vercel (Recommended)

1. **Build the project first**
   ```bash
   npm run build
   ```

2. **Push to GitHub**
   ```bash
   git add .
   git commit -m "Initial commit"
   git push origin main
   ```

3. **Deploy on Vercel**
   - Connect your GitHub repository to Vercel
   - Vercel will automatically detect Next.js and deploy
   - Your app will be available at `https://your-app.vercel.app`

## Troubleshooting

### Common Issues

1. **Node.js version issues**
   ```bash
   # Check your Node.js version
   node --version
   
   # Use the .nvmrc file to switch to the correct version
   nvm use
   
   # If nvm doesn't work, install the correct version manually
   nvm install 22.16.0
   nvm use 22.16.0
   ```

2. **Build failures**
   ```bash
   # Clear Next.js cache
   rm -rf .next
   
   # Reinstall dependencies
   rm -rf node_modules package-lock.json
   npm install
   
   # Try building again
   npm run build
   ```