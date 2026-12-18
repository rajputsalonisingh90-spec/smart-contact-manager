# 📒 Smart Contact Manager (SCM)

A full-stack **MERN (MongoDB, Express.js, React JS, Node.js)** contact management web application developed by **Saloni Kumari** (Brainware University, BCA).

## ✨ Key Features
- **Secure Authentication:** User Registration & Login using JWT (JSON Web Token) and bcrypt password hashing.
- **Contact Management (CRUD):** Add, view, edit, delete, and organize contacts with category badges (*Personal*, *Work*, *Family*, *Emergency*).
- **Priority Pinning & Live Search:** Pin important contacts to the top and search in real time by name, phone number, or email.
- **Direct Communication Actions:**
  - 📞 **Direct Call** (`tel:`)
  - 💬 **Direct WhatsApp Chat & Number Verification** (`wa.me/`)
  - ✉️ **Direct Email** (`mailto:`)
  - 📋 **One-Click Copy Number**
  - 🔗 **Native Share / WhatsApp Share**
- **Productivity Utilities:** Live dashboard stats, Dark/Light mode toggle, and one-click CSV export.

## 🛠️ Tech Stack
- **Frontend:** React JS (Vite), CSS3 (Responsive Grid & Dark Mode), Axios
- **Backend:** Node.js, Express.js, JWT
- **Database:** MongoDB & Mongoose

## 🚀 How to Run Locally
1. **Start Backend:**
   ```bash
   npm install
   node server.js
   ```
2. **Start Frontend:**
   ```bash
   cd client
   npm install
   npm run dev
   ```
