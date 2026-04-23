# Library Management System UI

A modern, responsive, and aesthetically pleasing web application designed specifically for library administrators. Built with React, Vite, and Tailwind CSS, this project focuses on delivering a premium user experience characterized by a dark theme, glassmorphism UI elements, smooth micro-animations, and a highly intuitive layout.

## 🌟 Key Features

### 1. Secure Access (Login)
- **Glassmorphic Login Form**: A centered, immersive sign-in interface with background glows.
- **Form Handling**: Structured for username/email and password validation.

### 2. Administrator Dashboard
- **Overview Metrics**: At-a-glance statistic cards displaying Total Books, Available Books, Issued Books, and Active Members.
- **Visual Micro-Interactions**: Hover effects on cards, dynamic icons, and subtle scaling effects.
- **Layout Shell**: Features a persistent left sidebar for navigation and a top navigation bar for user profile access and global search.

### 3. Comprehensive Inventory Management (Manage Books)
- **Responsive Data Grid**: A clean, tabular view to manage the library's physical inventory.
- **Real-Time Search**: Filtering functionality by book title or author.
- **Availability Tracking**: Visual indicators (colored dots) showing real-time availability versus total stock quantities.
- **CRUD Actions**: Integrated Edit and Delete actions on every inventory item.

### 4. Interactive Modals
- **Add / Edit Book Modal**: A centralized form overlay for inputting book details (Title, Author, Category, and Quantity). Uses specialized styling for standard `<input>` and `<select>` dropdowns.
- **Delete Confirmation Modal**: A critical-action warning dialog emphasizing safety and preventing accidental data loss.

## 🛠 Tech Stack

- **Core Framework**: React 19 (via Vite)
- **Styling Engine**: Tailwind CSS 3.x
- **Routing**: React Router DOM (`v7+`)
- **Icons**: Lucide React
- **Typography**: `Inter` font family (via Google Fonts)

## 📁 Project Structure

```
lib-management/
├── src/
│   ├── components/
│   │   ├── Layout/           # Sidebar, TopNavbar, MainLayout wrappers
│   │   └── Modals/           # Add/Edit BookModal, ConfirmDeleteModal
│   ├── pages/
│   │   ├── Login.jsx         # Sign-in view
│   │   ├── Dashboard.jsx     # Overview metrics and chart placeholders
│   │   └── ManageBooks.jsx   # Inventory table and actions
│   ├── App.jsx               # Application routing and layout integration
│   ├── index.css             # Tailwind imports and custom '@layer' classes
│   └── main.jsx              # Application entry point
├── tailwind.config.js        # Design tokens, colors, plugins, font-family
└── vite.config.js            # Build configuration
```

## 🎨 Design Aesthetics & Principles

- **Dark Theme Priority**: Engineered with a deep background color (`#0B0F19`) contrasted by surface highlights (`#151C2C`).
- **Glassmorphism**: Components utilize `backdrop-blur`, semi-transparent backgrounds (`bg-surface/50`), and subtle borders (`border-white/10`) to create a layered, modern aesthetic.
- **Tailwind `@layer` Abstraction**: Reusable custom classes (like `.glass-card`, `.btn-primary`, `.input-field`) are defined globally in `index.css` to keep the JSX markup clean.
- **Custom Scrollbars & Inputs**: Styled WebKit scrollbars and focus-ring highlights on inputs improve the default browser aesthetics.

## 🚀 Running the Application

Ensure you have Node.js installed, then execute the following commands in the project root:

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Start the development server:**
   ```bash
   npm run dev
   ```

3. **View the Application:**
   Open the Local network URL provided by Vite (e.g., `http://localhost:5173`) in your browser.
