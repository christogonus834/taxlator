# Nigeria Government Tax Calculator API

A **Node.js + Express + MongoDB** backend service to calculate **PAYE (Personal Income Tax)** and **VAT** according to **Nigeria tax rules**.  

This backend is designed for reliability, scalability, and ease of use.

---

## 👨‍💻 Backend Development Lead

**Role:** Backend Development Lead  
**Responsibilities:**
- Build backend services
- Design APIs and database
- Ensure security and reliability

**Deliverables:**
- Backend APIs
- Database schema
- Deployed/stable backend service

---

## 📦 Project Structure

tax-calculator/
│
├── src/
│ ├── config/
│ │ ├── db.js # MongoDB connection
│ │ └── env.js # Environment variables
│ │
│ ├── controllers/
│ │ ├── tax.controller.js
│ │ └── vat.controller.js
│ │
│ ├── services/
│ │ ├── paye.service.js
│ │ └── vat.service.js
│ │
│ ├── routes/
│ │ ├── tax.routes.js
│ │ └── vat.routes.js
│ │
│ ├── models/
│ │ └── TaxRecord.model.js
│ │
│ ├── middlewares/
│ │ └── error.middleware.js
│ │
│ ├── utils/
│ │ └── taxBands.js
│ │
│ ├── app.js
│ └── server.js
│
├── .env
├── package.json
└── README.md

---

## ⚡ Features

- Calculate **PAYE** (with Consolidated Relief Allowance and progressive tax bands)  
- Calculate **VAT** (7.5%)  
- Store tax records in MongoDB  
- Clean and modular backend architecture  

---

## 🛠️ Installation

1. Clone the repository:

git clone https://github.com/christogonus834/taxlator.git
cd tax-calculator
Author: Backend Development Lead: Ibeh Christogonus