// --- File: src/main.jsx ---
// REVISED: This router structure is cleaner and correctly separates the main layout from the auth pages.

import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";
import "./index.css";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { AuthProvider } from "./contexts/AuthContext.jsx";
import { RouterProvider, createBrowserRouter } from "react-router-dom";

// Import all page components
import EventListPage from "./pages/EventListPage.jsx";
import EventDetailPage from "./pages/EventDetailPage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import RegisterPage from "./pages/RegisterPage.jsx";
import CustomerDashboardPage from "./pages/CustomerDashboardPage.jsx";
import HostDashboardPage from "./pages/HostDashboardPage.jsx";
import CreateEventPage from "./pages/CreateEventPage.jsx";
import HostEventManagePage from "./pages/HostEventManagePage.jsx";
import EditEventPage from "./pages/EditEventPage.jsx";
import CustomerOrderDetailPage from "./pages/CustomerOrderDetailPage.jsx";
import AdminDashboardPage from "./pages/AdminDashboardPage.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import HostAttendeesPage from "./pages/HostAttendeesPage.jsx";
import HostTicketManagerPage from "./pages/HostTicketManagerPage.jsx";

const queryClient = new QueryClient();

const router = createBrowserRouter([
  {
    path: "/",
    element: <App />, // App is the root component with the main layout
    children: [
      { index: true, element: <EventListPage /> },
      { path: "events/:eventId", element: <EventDetailPage /> },
      {
        path: "dashboard",
        element: (
          <ProtectedRoute>
            <CustomerDashboardPage />
          </ProtectedRoute>
        ),
      },
      {
        path: "dashboard/orders/:orderId",
        element: (
          <ProtectedRoute>
            <CustomerOrderDetailPage />
          </ProtectedRoute>
        ),
      },
      {
        path: "host/dashboard",
        element: (
          <ProtectedRoute>
            <HostDashboardPage />
          </ProtectedRoute>
        ),
      },
      {
        path: "host/events/create",
        element: (
          <ProtectedRoute>
            <CreateEventPage />
          </ProtectedRoute>
        ),
      },
      {
        path: "host/events/:eventId/manage",
        element: (
          <ProtectedRoute>
            <HostEventManagePage />
          </ProtectedRoute>
        ),
      },
      {
        path: "host/events/:eventId/edit",
        element: (
          <ProtectedRoute>
            <EditEventPage />
          </ProtectedRoute>
        ),
      },
      {
        path: "admin/dashboard",
        element: (
          <ProtectedRoute>
            <AdminDashboardPage />
          </ProtectedRoute>
        ),
      },
      {
        path: "host/events/:eventId/tickets",
        element: (
          <ProtectedRoute>
            <HostTicketManagerPage />
          </ProtectedRoute>
        ),
      },
      // --- START: UPDATE ---
      {
        path: "host/events/:eventId/attendees",
        element: (
          <ProtectedRoute>
            <HostAttendeesPage />
          </ProtectedRoute>
        ),
      },
    ],
  },
  // Standalone routes for login and register that do NOT use the main layout
  {
    path: "login",
    element: <LoginPage />,
  },
  {
    path: "register",
    element: <RegisterPage />,
  },
]);

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <RouterProvider router={router} />
      </AuthProvider>
    </QueryClientProvider>
  </React.StrictMode>
);
