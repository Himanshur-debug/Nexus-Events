// // --- File: src/pages/HostTicketManagerPage.jsx (NEW FILE) ---

// import React, { useState } from 'react';
// import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
// import { useParams, Link } from 'react-router-dom';
// import { fetchTicketTypesForEvent, createTicketType, deleteTicketType } from '../lib/api';
// import { LoaderCircle, AlertTriangle, ArrowLeft, PlusCircle, Trash2 } from 'lucide-react';

// const HostTicketManagerPage = () => {
//   const { eventId } = useParams();
//   const queryClient = useQueryClient();
//   const [newTicket, setNewTicket] = useState({ name: '', price: '', totalQuantity: '', description: '' });

//   const { data: ticketTypes, isLoading, isError, error } = useQuery({
//     queryKey: ['hostTicketTypes', eventId],
//     queryFn: () => fetchTicketTypesForEvent(eventId),
//     enabled: !!eventId,
//   });

//   const createMutation = useMutation({
//     mutationFn: createTicketType,
//     onSuccess: () => {
//       queryClient.invalidateQueries({ queryKey: ['hostTicketTypes', eventId] });
//       setNewTicket({ name: '', price: '', totalQuantity: '', description: '' });
//     },
//   });

//   const deleteMutation = useMutation({
//     mutationFn: deleteTicketType,
//     onSuccess: () => {
//       queryClient.invalidateQueries({ queryKey: ['hostTicketTypes', eventId] });
//     },
//   });

//   const handleInputChange = (e) => {
//     const { name, value } = e.target;
//     setNewTicket(prev => ({ ...prev, [name]: value }));
//   };

//   const handleCreateTicket = (e) => {
//     e.preventDefault();
//     createMutation.mutate({ eventId, ticketData: newTicket });
//   };

//   const handleDeleteTicket = (ticketTypeId) => {
//     if (window.confirm('Are you sure you want to delete this ticket type? This cannot be undone.')) {
//         deleteMutation.mutate({ eventId, ticketTypeId });
//     }
//   };

//   return (
//     <div className="container mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
//       <Link to={`/host/events/${eventId}/manage`} className="inline-flex items-center gap-2 text-indigo-600 dark:text-indigo-400 hover:underline mb-6">
//         <ArrowLeft className="w-4 h-4" />
//         Back to Management
//       </Link>
//       <h1 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white mb-8">Manage Ticket Types</h1>

//       {/* Existing Tickets List */}
//       <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md mb-8">
//         <h2 className="text-xl font-semibold p-4 border-b dark:border-gray-700">Existing Tickets</h2>
//         {isLoading && <div className="p-4 text-center"><LoaderCircle className="animate-spin"/></div>}
//         {isError && <div className="p-4 text-red-500">{error.message}</div>}
//         {ticketTypes && (
//           <ul className="divide-y dark:divide-gray-700">
//             {ticketTypes.map(ticket => (
//               <li key={ticket.ticketTypeId} className="p-4 flex justify-between items-center">
//                 <div>
//                   <p className="font-semibold">{ticket.name} - ${ticket.price}</p>
//                   <p className="text-sm text-gray-500">{ticket.soldQuantity} / {ticket.totalQuantity} sold</p>
//                 </div>
//                 <button onClick={() => handleDeleteTicket(ticket.ticketTypeId)} className="text-red-500 hover:text-red-700" disabled={deleteMutation.isPending}>
//                   <Trash2 className="w-5 h-5"/>
//                 </button>
//               </li>
//             ))}
//           </ul>
//         )}
//       </div>

//       {/* Create New Ticket Form */}
//       <form onSubmit={handleCreateTicket} className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
//         <h2 className="text-xl font-semibold mb-4">Add New Ticket Type</h2>
//         <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//           <input name="name" value={newTicket.name} onChange={handleInputChange} placeholder="Ticket Name (e.g., VIP)" required className="p-2 border rounded dark:bg-gray-700 dark:border-gray-600" />
//           <input name="price" type="number" value={newTicket.price} onChange={handleInputChange} placeholder="Price (e.g., 99.99)" required className="p-2 border rounded dark:bg-gray-700 dark:border-gray-600" />
//           <input name="totalQuantity" type="number" value={newTicket.totalQuantity} onChange={handleInputChange} placeholder="Total Quantity" required className="p-2 border rounded dark:bg-gray-700 dark:border-gray-600" />
//           <input name="description" value={newTicket.description} onChange={handleInputChange} placeholder="Description (optional)" className="p-2 border rounded dark:bg-gray-700 dark:border-gray-600" />
//         </div>
//         {createMutation.isError && <p className="text-red-500 mt-2">{createMutation.error.message}</p>}
//         <button type="submit" className="mt-4 bg-indigo-600 text-white font-semibold py-2 px-4 rounded-lg hover:bg-indigo-700" disabled={createMutation.isPending}>
//           <PlusCircle className="inline w-5 h-5 mr-2"/>
//           {createMutation.isPending ? 'Adding...' : 'Add Ticket'}
//         </button>
//       </form>
//     </div>
//   );
// };

// export default HostTicketManagerPage;

// --- File: src/pages/HostTicketManagerPage.jsx (NEW FILE) ---

import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useParams, Link } from "react-router-dom";
import {
  fetchTicketTypesForEvent,
  createTicketType,
  deleteTicketType,
} from "../lib/api";
import {
  LoaderCircle,
  AlertTriangle,
  ArrowLeft,
  PlusCircle,
  Trash2,
} from "lucide-react";

const HostTicketManagerPage = () => {
  const { eventId } = useParams();
  const queryClient = useQueryClient();
  const [newTicket, setNewTicket] = useState({
    name: "",
    price: "",
    totalQuantity: "",
    description: "",
  });

  const {
    data: ticketTypes,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ["hostTicketTypes", eventId],
    queryFn: () => fetchTicketTypesForEvent(eventId),
    enabled: !!eventId,
  });

  const createMutation = useMutation({
    mutationFn: createTicketType,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["hostTicketTypes", eventId] });
      setNewTicket({ name: "", price: "", totalQuantity: "", description: "" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteTicketType,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["hostTicketTypes", eventId] });
    },
    onError: (error) => {
      alert(`Error: ${error.message}`); // Show specific error from backend
    },
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewTicket((prev) => ({ ...prev, [name]: value }));
  };

  const handleCreateTicket = (e) => {
    e.preventDefault();
    createMutation.mutate({ eventId, ticketData: newTicket });
  };

  const handleDeleteTicket = (ticketTypeId) => {
    if (
      window.confirm(
        "Are you sure you want to delete this ticket type? This cannot be undone."
      )
    ) {
      deleteMutation.mutate({ eventId, ticketTypeId });
    }
  };

  const inputStyles =
    "block w-full rounded-md border-0 py-1.5 px-2 text-gray-900 dark:text-white shadow-sm ring-1 ring-inset ring-gray-300 dark:ring-gray-600 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6 bg-white dark:bg-gray-700";

  return (
    <div className="container mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <Link
        to={`/host/events/${eventId}/manage`}
        className="inline-flex items-center gap-2 text-indigo-600 dark:text-indigo-400 hover:underline mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Management
      </Link>
      <h1 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white mb-8">
        Manage Ticket Types
      </h1>

      {/* Existing Tickets List */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md mb-8 border border-gray-200 dark:border-gray-700">
        <h2 className="text-xl font-semibold p-4 border-b dark:border-gray-700">
          Existing Tickets
        </h2>
        {isLoading && (
          <div className="p-4 text-center">
            <LoaderCircle className="animate-spin h-8 w-8 mx-auto" />
          </div>
        )}
        {isError && <div className="p-4 text-red-500">{error.message}</div>}
        {ticketTypes && (
          <ul className="divide-y dark:divide-gray-700">
            {ticketTypes.length === 0 ? (
              <li className="p-6 text-center text-gray-500">
                No ticket types have been created for this event yet.
              </li>
            ) : (
              ticketTypes.map((ticket) => (
                <li
                  key={ticket.ticketTypeId}
                  className="p-4 flex justify-between items-center"
                >
                  <div>
                    <p className="font-semibold text-gray-900 dark:text-white">
                      {ticket.name} - ${parseFloat(ticket.price).toFixed(2)}
                    </p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      {ticket.soldQuantity} / {ticket.totalQuantity} sold
                    </p>
                  </div>
                  <button
                    onClick={() => handleDeleteTicket(ticket.ticketTypeId)}
                    className="p-2 rounded-full text-red-500 hover:bg-red-100 dark:hover:bg-red-900/20"
                    disabled={deleteMutation.isPending}
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </li>
              ))
            )}
          </ul>
        )}
      </div>

      {/* Create New Ticket Form */}
      <form
        onSubmit={handleCreateTicket}
        className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md border border-gray-200 dark:border-gray-700"
      >
        <h2 className="text-xl font-semibold mb-4">Add New Ticket Type</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input
            name="name"
            value={newTicket.name}
            onChange={handleInputChange}
            placeholder="Ticket Name (e.g., VIP)"
            required
            className={inputStyles}
          />
          <input
            name="price"
            type="number"
            step="0.01"
            value={newTicket.price}
            onChange={handleInputChange}
            placeholder="Price (e.g., 99.99)"
            required
            className={inputStyles}
          />
          <input
            name="totalQuantity"
            type="number"
            value={newTicket.totalQuantity}
            onChange={handleInputChange}
            placeholder="Total Quantity"
            required
            className={inputStyles}
          />
          <input
            name="description"
            value={newTicket.description}
            onChange={handleInputChange}
            placeholder="Description (optional)"
            className={inputStyles}
          />
        </div>
        {createMutation.isError && (
          <p className="text-red-500 mt-2">{createMutation.error.message}</p>
        )}
        <button
          type="submit"
          className="mt-4 inline-flex items-center gap-2 bg-indigo-600 text-white font-semibold py-2 px-4 rounded-lg hover:bg-indigo-700 transition-colors"
          disabled={createMutation.isPending}
        >
          <PlusCircle className="w-5 h-5" />
          {createMutation.isPending ? "Adding..." : "Add Ticket"}
        </button>
      </form>
    </div>
  );
};

export default HostTicketManagerPage;
