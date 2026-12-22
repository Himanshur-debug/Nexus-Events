import React, { Suspense, lazy } from "react";
import ReactDOM from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { RouterProvider, createBrowserRouter } from "react-router-dom";
import { LoaderCircle } from "lucide-react";
import "./index.css";

import App from "./App.jsx";
import { AuthProvider } from "./contexts/AuthContext.jsx";
import { ThemeProvider } from "./contexts/ThemeContext.jsx";
import { ToastProvider } from "./components/ui/ToastProvider.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import EventListPage from "./pages/EventListPage.jsx";
import RouteErrorPage from "./pages/RouteErrorPage.jsx";

const EventDetailPage = lazy(() => import("./pages/EventDetailPage.jsx"));
const LoginPage = lazy(() => import("./pages/LoginPage.jsx"));
const RegisterPage = lazy(() => import("./pages/RegisterPage.jsx"));
const CustomerDashboardPage = lazy(
  () => import("./pages/CustomerDashboardPage.jsx")
);
const CustomerOrderDetailPage = lazy(
  () => import("./pages/CustomerOrderDetailPage.jsx")
);
const HostDashboardPage = lazy(() => import("./pages/HostDashboardPage.jsx"));
const CreateEventPage = lazy(() => import("./pages/CreateEventPage.jsx"));
const HostEventManagePage = lazy(
  () => import("./pages/HostEventManagePage.jsx")
);
const EditEventPage = lazy(() => import("./pages/EditEventPage.jsx"));
const HostTicketManagerPage = lazy(
  () => import("./pages/HostTicketManagerPage.jsx")
);
const HostAttendeesPage = lazy(() => import("./pages/HostAttendeesPage.jsx"));
const AdminDashboardPage = lazy(() => import("./pages/AdminDashboardPage.jsx"));
const NotFoundPage = lazy(() => import("./pages/NotFoundPage.jsx"));

const withSuspense = (element) => (
  <Suspense
    fallback={
      <div className="flex min-h-[60vh] items-center justify-center">
        <LoaderCircle className="h-9 w-9 animate-spin text-brand-600" />
      </div>
    }
  >
    {element}
  </Suspense>
);

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      refetchOnWindowFocus: false,
      retry: (failureCount, error) => {
        if (error?.status && [400, 401, 403, 404].includes(error.status)) {
          return false;
        }
        return failureCount < 1;
      },
    },
  },
});

const router = createBrowserRouter([
  {
    path: "/",
    element: <App />,
    errorElement: <RouteErrorPage />,
    children: [
      { index: true, element: <EventListPage /> },
      { path: "events/:eventId", element: withSuspense(<EventDetailPage />) },
      {
        path: "dashboard",
        element: (
          <ProtectedRoute allowedRoles={["CUSTOMER"]}>
            {withSuspense(<CustomerDashboardPage />)}
          </ProtectedRoute>
        ),
      },
      {
        path: "dashboard/orders/:orderId",
        element: (
          <ProtectedRoute allowedRoles={["CUSTOMER"]}>
            {withSuspense(<CustomerOrderDetailPage />)}
          </ProtectedRoute>
        ),
      },
      {
        path: "host/dashboard",
        element: (
          <ProtectedRoute allowedRoles={["HOST"]}>
            {withSuspense(<HostDashboardPage />)}
          </ProtectedRoute>
        ),
      },
      {
        path: "host/events/create",
        element: (
          <ProtectedRoute allowedRoles={["HOST"]}>
            {withSuspense(<CreateEventPage />)}
          </ProtectedRoute>
        ),
      },
      {
        path: "host/events/:eventId/manage",
        element: (
          <ProtectedRoute allowedRoles={["HOST"]}>
            {withSuspense(<HostEventManagePage />)}
          </ProtectedRoute>
        ),
      },
      {
        path: "host/events/:eventId/edit",
        element: (
          <ProtectedRoute allowedRoles={["HOST"]}>
            {withSuspense(<EditEventPage />)}
          </ProtectedRoute>
        ),
      },
      {
        path: "host/events/:eventId/tickets",
        element: (
          <ProtectedRoute allowedRoles={["HOST"]}>
            {withSuspense(<HostTicketManagerPage />)}
          </ProtectedRoute>
        ),
      },
      {
        path: "host/events/:eventId/attendees",
        element: (
          <ProtectedRoute allowedRoles={["HOST"]}>
            {withSuspense(<HostAttendeesPage />)}
          </ProtectedRoute>
        ),
      },
      {
        path: "admin/dashboard",
        element: (
          <ProtectedRoute allowedRoles={["ADMIN"]}>
            {withSuspense(<AdminDashboardPage />)}
          </ProtectedRoute>
        ),
      },
      { path: "*", element: withSuspense(<NotFoundPage />) },
    ],
  },
  {
    path: "login",
    element: withSuspense(<LoginPage />),
    errorElement: <RouteErrorPage />,
  },
  {
    path: "register",
    element: withSuspense(<RegisterPage />),
    errorElement: <RouteErrorPage />,
  },
]);

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <ThemeProvider>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <ToastProvider>
            <RouterProvider router={router} />
          </ToastProvider>
        </AuthProvider>
      </QueryClientProvider>
    </ThemeProvider>
  </React.StrictMode>
);
