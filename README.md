frontend/
│
├── public/
│   └── assets/
│
├── src/
│   │
│   ├── assets/
│   │   ├── images/
│   │   ├── icons/
│   │   └── styles/
│   │
│   ├── components/
│   │   ├── ui/
│   │   │   ├── Button.jsx
│   │   │   ├── Input.jsx
│   │   │   ├── Modal.jsx
│   │   │   ├── Badge.jsx
│   │   │   └── Loader.jsx
│   │   │
│   │   └── shared/
│   │       ├── Navbar.jsx
│   │       ├── Sidebar.jsx
│   │       ├── Footer.jsx
│   │       └── PageHeader.jsx
│   │
│   ├── layouts/
│   │   ├── AuthLayout.jsx
│   │   ├── DashboardLayout.jsx
│   │   └── PublicLayout.jsx
│   │
│   ├── pages/
│   │   ├── public/
│   │   │   ├── Home.jsx
│   │   │   ├── About.jsx
│   │   │   └── Contact.jsx
│   │   │
│   │   ├── auth/
│   │   │   ├── Login.jsx
│   │   │   └── Register.jsx
│   │   │
│   │   ├── dashboard/
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Statistics.jsx
│   │   │   └── Notifications.jsx
│   │   │
│   │   ├── tickets/
│   │   │   ├── TicketList.jsx
│   │   │   ├── TicketDetails.jsx
│   │   │   └── CreateTicket.jsx
│   │   │
│   │   ├── interventions/
│   │   │   ├── InterventionList.jsx
│   │   │   └── InterventionDetails.jsx
│   │   │
│   │   ├── companies/
│   │   │   ├── CompanyList.jsx
│   │   │   └── CompanyDetails.jsx
│   │   │
│   │   ├── products/
│   │   │   ├── ProductList.jsx
│   │   │   └── ProductDetails.jsx
│   │   │
│   │   └── errors/
│   │       ├── NotFound.jsx
│   │       └── Unauthorized.jsx
│   │
│   ├── services/
│   │   ├── api.js
│   │   ├── authService.js
│   │   ├── ticketService.js
│   │   ├── companyService.js
│   │   ├── productService.js
│   │   └── interventionService.js
│   │
│   ├── hooks/
│   │   ├── useAuth.js
│   │   └── useFetch.js
│   │
│   ├── contexts/
│   │   └── AuthContext.jsx
│   │
│   ├── routes/
│   │   ├── AppRouter.jsx
│   │   └── ProtectedRoute.jsx
│   │
│   ├── utils/
│   │   ├── constants.js
│   │   ├── formatters.js
│   │   └── validators.js
│   │
│   ├── App.jsx
│   └── main.jsx
│
├── .env
├── .gitignore
├── index.html
├── package.json
└── vite.config.js