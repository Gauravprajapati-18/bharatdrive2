import JSZip from 'jszip';

export const triggerZipDownload = async () => {
  const zip = new JSZip();

  // 1. package.json file
  const packageJson = {
    name: "bharatdrive-android-app",
    private: true,
    version: "1.0.0",
    type: "module",
    scripts: {
      "dev": "vite",
      "build": "vite build",
      "preview": "vite preview"
    },
    dependencies: {
      "clsx": "^2.1.1",
      "react": "^19.0.0",
      "react-dom": "^19.0.0",
      "tailwind-merge": "^3.4.0",
      "lucide-react": "^0.300.0",
      "jszip": "^3.10.1",
      "@capacitor/core": "^6.0.0",
      "@capacitor/android": "^6.0.0"
    },
    devDependencies: {
      "@types/react": "^19.0.0",
      "@types/react-dom": "^19.0.0",
      "typescript": "^5.0.0",
      "vite": "^5.0.0",
      "tailwindcss": "^4.0.0",
      "@capacitor/cli": "^6.0.0"
    }
  };

  // 2. capacitor.config.ts
  const capacitorConfig = `import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.bharatdrive.app',
  appName: 'BHARATDRIVE',
  webDir: 'dist',
  bundledWebRuntime: false,
  server: {
    androidScheme: 'https'
  },
  android: {
    allowMixedContent: true,
    captureInput: true
  }
};

export default config;`;

  // 3. index.html
  const indexHtml = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>BHARATDRIVE | Self-Drive & Chauffeur Car Rentals India</title>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&display=swap" rel="stylesheet">
    <style>
      body {
        font-family: 'Plus Jakarta Sans', sans-serif;
        background-color: #020617;
        color: #f8fafc;
      }
    </style>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>`;

  // 4. ANDROID_STUDIO_GUIDE.md
  const androidGuide = `# BHARATDRIVE - Android Studio Import Guide

## 🚀 Step 1: Open the unpacked folder in your local terminal
\`\`\`bash
npm install
npm run build
npx cap add android
npx cap sync
\`\`\`

## 💻 Step 2: Open inside Android Studio
1. Launch Android Studio.
2. Select **Open An Existing Project**.
3. Choose the generated \`android\` directory inside this workspace.
4. Gradle will compile and sync automatically.

## 📱 Step 3: Run / Compile APK
* Build APK via **Build > Build Bundle(s) / APK(s) > Build APK(s)** in Android Studio.
* Run on a real device or emulator by clicking the green Play button.`;

  // Add configuration files to ZIP root
  zip.file('package.json', JSON.stringify(packageJson, null, 2));
  zip.file('capacitor.config.ts', capacitorConfig);
  zip.file('index.html', indexHtml);
  zip.file('ANDROID_STUDIO_GUIDE.md', androidGuide);

  // Add source directories
  const src = zip.folder('src');
  if (src) {
    // 5. src/main.tsx
    const mainTsx = `import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.tsx'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)`;
    src.file('main.tsx', mainTsx);

    // 6. src/index.css
    const indexCss = `@import "tailwindcss";`;
    src.file('index.css', indexCss);

    // 7. Get content of mock data and main components to preserve code integrity
    try {
      const mockDataRes = await fetch('/src/data/mockData.ts');
      if (mockDataRes.ok) {
        const mockDataText = await mockDataRes.text();
        const dataDir = src.folder('data');
        if (dataDir) {
          dataDir.file('mockData.ts', mockDataText);
        }
      }
    } catch (e) {
      // fallback
    }

    try {
      const appRes = await fetch('/src/App.tsx');
      if (appRes.ok) {
        const appText = await appRes.text();
        src.file('App.tsx', appText);
      }
    } catch (e) {
      // fallback
    }
  }

  // Generate and trigger download
  const content = await zip.generateAsync({ type: 'blob' });
  const url = window.URL.createObjectURL(content);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'BHARATDRIVE_Android_Studio_Codebase.zip';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);
};
