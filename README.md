# 🌱 AgroConnect
### Smart Agriculture Marketplace and Farming Assistance Platform

AgroConnect is a full-stack agriculture platform designed to connect farmers and buyers through a digital marketplace. It enables farmers to manage and sell their agricultural products while allowing buyers to browse available crops and place orders.

The platform is built using **ASP.NET Core Web API, C#, Entity Framework Core, SQL Server, and React**.

---

## 📌 Project Overview

The goal of AgroConnect is to simplify agricultural product trading by providing a centralized platform for farmers and buyers.

Farmers can register, manage crop listings, monitor their dashboard, and manage incoming orders. Buyers can browse available agricultural products and place orders.

AgroConnect follows a layered backend architecture to keep business logic, data access, and API responsibilities separate.

## ✨ Implemented Features

### 🔐 Authentication and Authorization
- User registration and login.
- JWT-based authentication.
- Role-based authorization.
- Supported roles:
  - Admin
  - Farmer
  - Buyer
  - Agricultural Expert
- Change password functionality.

### 🌾 Crop Management
- Create crop listings.
- View personal crop listings.
- Browse available crop listings.
- Update crop listing details.
- Delete crop listings.
- Activate or deactivate crop listings.
- Crop categories.
- Search and pagination support.

### 🛒 Order Management
- Buyers can place orders for available crops.
- View buyer orders.
- View individual order details.
- Cancel buyer orders.
- Farmers can view incoming orders.
- Farmers can update order status.

### 📊 Farmer Dashboard
- Farmer dashboard API.
- Dashboard statistics and crop-related information.
- Recent order information.

### 💻 Frontend
- React-based user interface.
- Login interface.
- Farmer dashboard.
- Sidebar navigation.
- My Crop Listings page.
- Add Crop Listing interface.
- Marketplace page.
- Place Order interface.
- Axios-based API integration.
- JWT token attachment through an Axios request interceptor.

---

## 🛠️ Technology Stack

| Category | Technologies |
|---|---|
| Backend | ASP.NET Core Web API |
| Programming Language | C# |
| Framework | .NET 10 |
| Frontend | React |
| Build Tool | Vite |
| Styling | CSS |
| API Communication | Axios |
| Database | Microsoft SQL Server |
| ORM | Entity Framework Core |
| Authentication | JWT Bearer Authentication |
| Identity | ASP.NET Core Identity |
| API Documentation | Swagger / OpenAPI |
| Version Control | Git and GitHub |

---

## 🏗️ Project Architecture

AgroConnect uses a layered architecture in the backend.

### Backend Structure

```text
backend/
│
├── AgroConnect.slnx
│
├── AgroConnect.API/
│   ├── Controllers/
│   ├── Program.cs
│   └── Properties/
│
├── AgroConnect.Application/
│   ├── DTOs/
│   ├── Interfaces/
│   └── Services/
│
├── AgroConnect.Core/
│   └── Entities/
│
├── AgroConnect.Infrastructure/
│   ├── Data/
│   ├── Repositories/
│   └── Migrations/
│
└── AgroConnect.Tests/
```

### Frontend Structure

```text
frontend/
│
├── public/
│
├── src/
│   ├── api/
│   │   └── axiosInstance.js
│   │
│   ├── assets/
│   │
│   ├── components/
│   │   ├── AddCropListing.jsx
│   │   ├── BrowseCropListings.jsx
│   │   ├── DashboardCards.jsx
│   │   ├── Login.jsx
│   │   ├── MyCropListings.jsx
│   │   ├── Navbar.jsx
│   │   ├── PlaceOrder.jsx
│   │   ├── RecentOrders.jsx
│   │   └── Sidebar.jsx
│   │
│   ├── services/
│   │   ├── authService.js
│   │   ├── cropListingService.js
│   │   ├── dashboardService.js
│   │   └── orderService.js
│   │
│   ├── App.jsx
│   ├── App.css
│   ├── index.css
│   └── main.jsx
│
├── package.json
└── vite.config.js
```

---

## 🧩 Backend Architecture Explanation

The backend is divided into four main layers:

**1. AgroConnect.API**
- Handles incoming HTTP requests.
- Contains API controllers.
- Configures authentication, authorization, dependency injection, and middleware.
- Exposes REST API endpoints.

**2. AgroConnect.Application**
- Contains business logic and application services.
- Defines repository and service interfaces.
- Contains Data Transfer Objects (DTOs).

**3. AgroConnect.Core**
- Contains core domain entities and business models.
- Represents the main application data structures.

**4. AgroConnect.Infrastructure**
- Handles database operations.
- Implements repository interfaces.
- Contains Entity Framework Core database configuration and migrations.

This separation improves maintainability, testability, and scalability.

---

## ⚙️ Prerequisites

Install the following tools before running the project:

- [.NET 10 SDK](https://dotnet.microsoft.com/download/dotnet/10.0)
- [Node.js and npm](https://nodejs.org/)
- [Microsoft SQL Server](https://www.microsoft.com/sql-server)
- [SQL Server Management Studio](https://learn.microsoft.com/sql/ssms/download-sql-server-management-studio-ssms)
- [Visual Studio Code](https://code.visualstudio.com/)
- [Git](https://git-scm.com/)

---

## 🚀 Getting Started

### 1. Clone the Repository

```bash
git clone https://github.com/Sarmistha0101/AgroConnect.git
```

Navigate into the project:

```bash
cd AgroConnect
```

### 2. Backend Setup

Navigate to the backend folder:

```bash
cd backend
```

Restore NuGet packages:

```bash
dotnet restore
```

Build the solution:

```bash
dotnet build AgroConnect.slnx
```

### 3. Database Configuration

AgroConnect uses Microsoft SQL Server.

Create or configure the `AgroConnectDB` database in SQL Server.

Configure your local database connection string and JWT settings using your local application configuration or .NET User Secrets.

Example SQL Server connection string:

```text
Server=localhost\SQLEXPRESS;
Database=AgroConnectDB;
Trusted_Connection=True;
TrustServerCertificate=True;
```

**Important:** Use your own local configuration values. Never commit passwords, JWT signing keys, or other secrets to GitHub.

Apply the existing Entity Framework Core migrations using the project's configured migration and startup projects.

### 4. Run the Backend API

From the `backend` directory:

```bash
dotnet run --project ./AgroConnect.API
```

The API is configured to run at:

```text
http://localhost:5000
```

Swagger documentation:

```text
http://localhost:5000/swagger
```

### 5. Frontend Setup

Open another terminal and navigate to the frontend folder:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Start the React development server:

```bash
npm run dev
```

The frontend is available at:

```text
http://localhost:5173
```

Make sure the backend API and SQL Server are running before using the application.

---

## 🔑 Authentication and Authorization

AgroConnect uses JWT Bearer Authentication with ASP.NET Core Identity.

After a successful login:

1. The backend validates the user credentials.
2. A JWT access token is returned.
3. The frontend stores the token in browser local storage.
4. Axios attaches the token to protected API requests.
5. The backend validates the token and checks the user's role.

Example authorization header:

```http
Authorization: Bearer YOUR_ACCESS_TOKEN
```

Role-based access ensures that users can access only the operations permitted for their roles.

For example:
- Farmers manage their crop listings and incoming orders.
- Buyers place and manage their orders.
- Administrators have administrative permissions.

---

## 🔄 Application Workflow

### Farmer Workflow

1. Register as a Farmer.
2. Log in to AgroConnect.
3. Access the Farmer Dashboard.
4. Create crop listings.
5. Manage crop availability.
6. View incoming orders.
7. Update order statuses.

### Buyer Workflow

1. Register as a Buyer.
2. Log in to AgroConnect.
3. Browse available crop listings.
4. Select a crop.
5. Enter the required quantity.
6. Place an order.
7. View or cancel eligible orders.

---

## 🧪 Testing and Build

### Backend

Run from the `backend` folder:

```bash
dotnet build AgroConnect.slnx
```

Run tests:

```bash
dotnet test AgroConnect.slnx
```

### Frontend

Run from the `frontend` folder:

```bash
npm run build
```

---

## 🔮 Future Enhancements

The following features are planned for future development:

- Online payment gateway integration.
- Crop disease detection using AI/ML.
- Weather forecasting for agricultural locations.
- Agricultural expert consultation.
- Farming problem reporting.
- Community discussion forum.
- Government agricultural schemes information.
- Order tracking and notifications.
- Admin management dashboard.
- Advanced analytics and reporting.
- Responsive UI improvements.

---

## 🔒 Security

- JWT-based authentication.
- Role-based authorization.
- ASP.NET Core Identity for user management.
- Protected API endpoints.
- Local configuration and secrets excluded from version control.
- Input validation through request DTOs.

Never upload private credentials, database passwords, JWT keys, or production secrets to the repository.

---

## 👩‍💻 Developer

**Sarmistha Gouda**

- GitHub: [Sarmistha0101](https://github.com/Sarmistha0101)
- LinkedIn: [Sarmistha Gouda](https://www.linkedin.com/in/sarmistha-gouda/)

---

## 📄 License

This project is currently developed as a portfolio and learning project.

---

⭐ If you find this project interesting, consider giving the repository a star!

**AgroConnect — Connecting Farmers, Empowering Agriculture.**