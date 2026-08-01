# PMO WAVE75 Driver

A modern web-based configurator for the PMO WAVE75 mechanical keyboard, built with React and TypeScript.

This project aims to provide a fast, intuitive, and cross-platform alternative to traditional desktop keyboard configuration software. It allows users to customize keymaps, lighting, macros, and other keyboard settings directly from the browser.

---

## Features

Current

- React + TypeScript architecture
- Modular and scalable project structure
- Modern UI
- Cross-platform support
- HID communication with QMK/VIA compatible firmware (in development)

Planned

- Keyboard detection
- Device information
- Key remapping
- Layer management
- Macro editor
- RGB lighting configuration
- Custom lighting effects
- Profile management
- Import and export configuration
- Firmware information
- Automatic firmware update
- Multi-device support

---

## Tech Stack

Frontend

- React
- TypeScript
- Vite
- React Router
- Tailwind CSS (optional)
- Zustand / Redux Toolkit (planned)

Communication

- WebHID API
- QMK Protocol
- VIA Protocol

Development Tools

- Node.js
- npm
- ESLint
- Prettier

---

## Project Structure

```
src/
│
├── assets/             Static assets
├── components/         Reusable UI components
├── config/             Application configuration
├── constants/          Global constants
├── hooks/              Custom React hooks
├── layouts/            Application layouts
├── pages/              Page components
├── routes/             Route definitions
├── services/           HID communication and APIs
├── stores/             Global state management
├── types/              TypeScript type definitions
├── utils/              Utility functions
│
├── App.tsx
├── main.tsx
└── vite-env.d.ts
```

The project follows a feature-oriented architecture while keeping shared resources separated for better maintainability and scalability.

---

## Getting Started

### Prerequisites

- Node.js 20 or later
- npm

### Installation

Clone the repository.

```bash
git clone https://github.com/<your-username>/wave75-driver-web.git
```

Navigate to the project.

```bash
cd wave75-driver-web
```

Install dependencies.

```bash
npm install
```

Start the development server.

```bash
npm run dev
```

The application will be available at:

```
http://localhost:5173
```

---

## Build

Create a production build.

```bash
npm run build
```

Preview the production build.

```bash
npm run preview
```

---

## Project Roadmap

Phase 1

- Project initialization
- UI framework
- Routing
- Global state management

Phase 2

- WebHID integration
- Keyboard detection
- Device information

Phase 3

- Keymap editor
- Layer management
- Shortcut configuration

Phase 4

- Macro editor
- RGB lighting
- Lighting effects

Phase 5

- Profile management
- Import and export
- Settings synchronization

Phase 6

- Firmware management
- Performance optimization
- Release version

---

## Browser Support

Because this project uses the WebHID API, only Chromium-based browsers are supported.

Supported browsers include:

- Google Chrome
- Microsoft Edge
- Brave
- Opera

Firefox and Safari currently do not support WebHID.

---

## Development Guidelines

Recommended commit message format:

```
feat: add keymap editor
fix: resolve HID reconnect issue
refactor: split keyboard service
docs: update README
style: improve settings layout
```

Branch naming convention:

```
main
develop
feature/<feature-name>
bugfix/<bug-name>
release/<version>
```

---

## License

This project is released under the MIT License.

---

## Acknowledgements

This project is inspired by the QMK and VIA ecosystem.

Special thanks to the open-source community for providing the tools and protocols that make browser-based keyboard configuration possible.