# Fasting Fat Scale App

A Three.js-powered web application for visualizing and simulating fasting and fat scale tracking. Built with Vite and TypeScript for optimal performance and developer experience.

## Features

- 🎨 Real-time 3D visualization using Three.js
- ⚡ Instant development server with Vite HMR
- 📝 Full TypeScript support with type safety
- 🚀 Production-optimized build pipeline
- 📱 Responsive canvas that adapts to window resizing

## Prerequisites

- **Node.js** 16+ (check with `node --version`)
- **npm** 7+ (check with `npm --version`)

## Quick Start

### 1. Installation

```bash
# Navigate to the project directory
cd fastingfatscaleapp

# Install dependencies
npm install
```

### 2. Development

```bash
# Start the development server
npm run dev
```

The app will be available at `http://localhost:5173/`

**Features:**
- Live reload on file changes
- Fast HMR (Hot Module Replacement)
- Press `h + Enter` in terminal for additional options

### 3. Production Build

```bash
# Build for production
npm run build
```

This creates an optimized production build in the `dist/` directory with:
- Minified JavaScript and CSS
- Tree-shaking of unused code
- Optimized asset handling

### 4. Preview Production Build

```bash
# Preview the production build locally
npm run preview
```

## Project Structure

```
fastingfatscaleapp/
├── src/
│   ├── main.ts          # Entry point with Three.js setup
│   ├── style.css        # Global styles
│   └── counter.ts       # Counter utility (can be removed)
├── public/              # Static assets (favicon, images, etc.)
├── index.html           # HTML entry point
├── vite.config.ts       # Vite configuration (auto-generated)
├── tsconfig.json        # TypeScript configuration
├── package.json         # Project dependencies and scripts
└── .gitignore          # Git ignore rules
```

## Dependencies

### Production
- **three** (^0.184.0) - 3D library for JavaScript
- **@types/three** (^0.184.0) - TypeScript type definitions

### Development
- **typescript** (~6.0.2) - TypeScript compiler
- **vite** (^8.0.4) - Next generation frontend tooling

## Available Commands

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server with HMR |
| `npm run build` | Build optimized production bundle |
| `npm run preview` | Preview production build locally |

## Getting Started with Development

### Adding 3D Models

Place model files (`.gltf`, `.glb`, `.obj`) in the `public/` directory and import them in `src/main.ts`:

```typescript
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader'

const loader = new GLTFLoader()
loader.load('/model.gltf', (gltf) => {
  scene.add(gltf.scene)
})
```

### Adding Custom Shaders

Create shader files in `src/shaders/`:

```glsl
// src/shaders/vertex.glsl
uniform mat4 modelMatrix;
// shader code...
```

### Using Assets

Place images and other assets in `public/` and reference them in TypeScript or HTML:

```typescript
const texture = new THREE.TextureLoader().load('/image.png')
```

## Troubleshooting

### Port 5173 Already in Use

The dev server uses port 5173 by default. To use a different port:

```bash
npm run dev -- --port 3000
```

### TypeScript Errors

Ensure TypeScript types are properly installed:

```bash
npm install --save-dev @types/three
```

### Build Issues

Clear cache and reinstall dependencies:

```bash
rm -rf node_modules package-lock.json
npm install
npm run build
```

## GitHub Setup

This project is ready for GitHub! To initialize a repository:

```bash
# Initialize git
git init

# Add all files
git add .

# Create initial commit
git commit -m "Initial commit: Three.js fasting fat scale app"

# Add remote (replace with your repo URL)
git remote add origin https://github.com/yourusername/fastingfatscaleapp.git

# Push to GitHub
git branch -M main
git push -u origin main
```

## Performance Tips

- Use `renderer.setPixelRatio(window.devicePixelRatio)` for sharp rendering on high-DPI screens
- Implement frustum culling for large scenes
- Use LOD (Level of Detail) for complex geometries
- Minimize draw calls by merging meshes
- Use occlusion queries to skip rendering hidden objects

## Browser Support

- Chrome/Edge 90+
- Firefox 88+
- Safari 15+
- Opera 76+

## License

MIT

## Resources

- [Three.js Documentation](https://threejs.org/)
- [Vite Documentation](https://vite.dev/)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [Three.js Examples](https://threejs.org/examples/)

---

**Happy coding! 🚀**
