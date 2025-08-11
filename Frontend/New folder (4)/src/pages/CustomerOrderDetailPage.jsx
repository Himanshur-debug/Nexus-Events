// --- File: src/pages/CustomerOrderDetailPage.jsx (NEW FILE) ---

import React from "react";
import { useQuery } from "@tanstack/react-query";
import { useParams, Link } from "react-router-dom";
import { fetchMyOrderDetails } from "../lib/api";
import {
  LoaderCircle,
  AlertTriangle,
  ArrowLeft,
  Ticket,
  Hash,
  Calendar,
  DollarSign,
} from "lucide-react";

const CustomerOrderDetailPage = () => {
  const { orderId } = useParams();

  const {
    data: order,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ["myOrderDetails", orderId],
    queryFn: () => fetchMyOrderDetails(orderId),
    enabled: !!orderId,
  });

  if (isLoading) {
    return (
      <div className="flex justify-center py-20">
        <LoaderCircle className="w-12 h-12 animate-spin text-indigo-600" />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="p-6 text-red-500">
        <AlertTriangle className="inline w-5 h-5 mr-2" />
        {error.message}
      </div>
    );
  }

  if (!order) {
    return <div className="p-6 text-center">Order not found.</div>;
  }

  return (
    <div className="container mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <Link
        to="/dashboard"
        className="inline-flex items-center gap-2 text-indigo-600 dark:text-indigo-400 hover:underline mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Dashboard
      </Link>

      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md border border-gray-200 dark:border-gray-700">
        <div className="p-6 border-b border-gray-200 dark:border-gray-700">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Order Details
          </h1>
          <p className="text-sm font-mono text-gray-500 dark:text-gray-400 mt-1">
            ID: {order.orderId}
          </p>
        </div>

        <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h3 className="font-semibold text-lg mb-2">Event Information</h3>
            <p className="flex items-center gap-2">
              <Ticket className="w-4 h-4 text-gray-500" /> {order.eventName}
            </p>
            <p className="flex items-center gap-2 mt-1">
              <Calendar className="w-4 h-4 text-gray-500" />{" "}
              {new Date(order.orderDate).toLocaleString()}
            </p>
          </div>
          <div>
            <h3 className="font-semibold text-lg mb-2">Summary</h3>
            <p className="flex items-center gap-2">
              <DollarSign className="w-4 h-4 text-gray-500" /> Total: $
              {parseFloat(order.totalAmount).toFixed(2)}
            </p>
            <p className="flex items-center gap-2 mt-1">
              <span className="text-gray-500">Status:</span>
              <span className="font-medium text-green-600 dark:text-green-400">
                {order.status}
              </span>
            </p>
          </div>
        </div>

        <div className="p-6 border-t border-gray-200 dark:border-gray-700">
          <h3 className="text-xl font-semibold mb-4">Your Tickets</h3>
          <div className="space-y-4">
            {order.ticketPurchases.map((ticket) => (
              <div
                key={ticket.ticketPurchaseId}
                className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg border border-gray-200 dark:border-gray-600"
              >
                <p className="font-bold text-gray-900 dark:text-white">
                  {ticket.ticketTypeName}
                </p>
                <div className="flex justify-between items-center text-sm mt-2">
                  <p className="text-gray-600 dark:text-gray-300">
                    Quantity: {ticket.quantity}
                  </p>
                  <p className="text-gray-600 dark:text-gray-300">
                    Price: ${parseFloat(ticket.unitPriceAtPurchase).toFixed(2)}{" "}
                    each
                  </p>
                </div>
                <div className="mt-3 pt-3 border-t border-dashed border-gray-300 dark:border-gray-500">
                  <p className="flex items-center gap-2 text-xs font-mono text-gray-500 dark:text-gray-400">
                    <Hash className="w-3 h-3" /> {ticket.ticketCode}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CustomerOrderDetailPage;
