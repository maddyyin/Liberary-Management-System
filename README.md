# 📚 Your Librarian

A premium, modern, and highly interactive **Library Management System (LMS)** designed for school, community, or corporate library administrators. Engineered with **React 19**, **Vite**, and **Tailwind CSS**, this platform delivers a sleek dark-themed workspace with glassmorphism UI accents, rich data visualizations, and robust management services powered by **Firebase**.

---

## 🌟 Key Features

### 📊 1. Command Center (Dashboard)
- **High-Impact Analytics**: Live count stats for Total Books, Available Inventory, Issued books, and Active Members.
- **Data Visualizations**: Beautiful, interactive charts powered by **Recharts** displaying borrowing trends, inventory distributions, and active reader cohorts.
- **Low Stock & Event Warnings**: Auto-generated real-time warning indicators for books with low availability.

### 📖 2. Inventory & Catalog Management
- **Search & Filters**: Instant, client-side querying by Title, Author, or ISBN with smooth animation states.
- **Interactive Modals**: Seamless overlay modals for Adding, Editing, and Deleting catalog records.
- **Stock Tracking**: Visual status indicators representing current availability ratios.

### 👥 3. Member & Reader Registration
- **Comprehensive Database**: Manage readers, track membership status, and link borrowed books directly.
- **CSV Data Export**: Easily export the entire reader directory to a clean CSV format for offline reporting.

### 🔄 4. Real-time Transactions (Circulation)
- **Issue & Return Flow**: Log book issues and returns with instant database updates.
- **Transaction Logs**: A clear, search-friendly audit history logging every borrowing event.

### ✉️ 5. Automated Communications
- **Email Notifications**: Integrated with **EmailJS** for sending automated transaction confirmations, registration welcome letters, and low stock warnings directly to users or admins.

---

## 🎨 Design System & Aesthetics

Your Librarian prioritizes visual polish, premium micro-animations, and a highly responsive, modern interface.
* **Palette**: 
  - **Background**: Deep Obsidian `#0B0F19`
  - **Panels/Cards**: Translucent Slate `#151C2C` with `backdrop-filter: blur(16px)`
  - **Accents**: Neon Indigo `#6366F1` & Cyber Purple `#A855F7`
* **Glassmorphism**: Border borders are highlighted with low-opacity white highlights (`border-white/5`), generating depth and hierarchy.
* **Micro-interactions**: Subtle hover state translations, button scaling, and sidebar transitions powered by **Framer Motion**.

---

## 🛠️ Tech Stack & Architecture

- **Core & Routing**: [React 19](https://react.dev/), [React Router DOM v7](https://reactrouter.com/)
- **Build System**: [Vite](https://vite.dev/) (fast HMR)
- **Database & Auth**: [Firebase v12](https://firebase.google.com/) (Firestore database and authentication)
- **Styling**: [Tailwind CSS v3](https://tailwindcss.com/) & [PostCSS](https://postcss.org/)
- **Animation**: [Framer Motion](https://www.framer.com/motion/)
- **Icons**: [Lucide React](https://lucide.dev/)
- **Charts**: [Recharts](https://recharts.org/)

### 📁 Project Structure

```text
your-librarian/
├── public/                  # Static assets (Favicons, SVG sprite-sheets)
├── src/
│   ├── assets/              # Component images & graphics
│   ├── components/
│   │   ├── Layout/          # Navigation, Sidebar, Protected Route wrapper
│   │   └── Modals/          # Add/Edit overlays, confirmation dialogs
│   ├── contexts/            # Context API providers (Auth details)
│   ├── firebase/            # Firebase config and client initialization
│   ├── pages/               # Views (Login, Signup, Dashboard, Inventory, Readers, Transactions)
│   ├── services/            # API wrappers (Auth, Books, Readers, Emails, Transactions)
│   ├── App.jsx              # Main routes and layouts
│   ├── index.css            # Tailwind directives and custom component styles
│   └── main.jsx             # React mounting file
├── tailwind.config.js       # Theme extension, color variables, styling tokens
└── vite.config.js           # Vite bundle plugins & config
```

---

## 🚀 Setup & Installation

Follow these instructions to run Your Librarian locally:

### 1. Prerequisites
Ensure you have [Node.js](https://nodejs.org/) (v18 or higher) and `npm` installed.

### 2. Clone the Repository
```bash
git clone https://github.com/maddyyin/Liberary-Management-System.git your-librarian
cd your-librarian
```

### 3. Install Dependencies
```bash
npm install
```

### 4. Set Up Environment Variables
Create a `.env.local` file in the root directory and add your credentials:
```env
# Firebase Configuration
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_auth_domain
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_storage_bucket
VITE_FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id
VITE_FIREBASE_APP_ID=your_app_id

# EmailJS Configuration
VITE_EMAILJS_SERVICE_ID=your_emailjs_service_id
VITE_EMAILJS_TEMPLATE_ID=your_emailjs_template_id
VITE_EMAILJS_PUBLIC_KEY=your_emailjs_public_key
```

### 5. Run the Local Development Server
```bash
npm run dev
```
Open your browser and navigate to `http://localhost:5173`.

---

## 🧪 Production Build & Linting

Prepare production-ready code with optimization:

- **Build**: Compiles and minifies assets to the `dist/` directory.
  ```bash
  npm run build
  ```
- **Lint**: Run ESLint to verify standard styling conventions.
  ```bash
  npm run lint
  ```