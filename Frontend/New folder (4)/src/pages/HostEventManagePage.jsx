// // --- File: src/pages/HostEventManagePage.jsx ---

// import React, { useRef } from "react";
// import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
// import { useParams, Link } from "react-router-dom";
// import {
//   fetchHostEventById,
//   fetchEventImages,
//   uploadEventImage,
// } from "../lib/api";
// import {
//   LoaderCircle,
//   AlertTriangle,
//   ArrowLeft,
//   Edit,
//   Ticket,
//   Users,
//   UploadCloud,
// } from "lucide-react";

// // --- Sub-component for Image Management ---
// // This component handles fetching, displaying, and uploading images for the event.
// const ImageManager = ({ eventId }) => {
//   const queryClient = useQueryClient();
//   const fileInputRef = useRef(null);

//   const { data: images, isLoading: isImagesLoading } = useQuery({
//     queryKey: ["eventImages", eventId],
//     queryFn: () => fetchEventImages(eventId),
//   });

//   const uploadMutation = useMutation({
//     mutationFn: uploadEventImage,
//     onSuccess: () => {
//       // After a successful upload, refetch the images to update the gallery.
//       queryClient.invalidateQueries({ queryKey: ["eventImages", eventId] });
//     },
//   });

//   const deleteMutation = useMutation({
//     mutationFn: deleteEventImage,
//     onSuccess: () => {
//       queryClient.invalidateQueries({ queryKey: ["eventImages", eventId] });
//     },
//     onError: (error) => {
//       alert(`Error deleting image: ${error.message}`);
//     },
//   });

//   const handleDelete = (imageId) => {
//     if (window.confirm("Are you sure you want to delete this image?")) {
//       deleteMutation.mutate({ eventId, imageId });
//     }
//   };

//   const handleFileChange = (e) => {
//     const file = e.target.files[0];
//     if (file) {
//       uploadMutation.mutate({ eventId, file });
//     }
//   };

//   return (
//     <div className="mt-12">
//       <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
//         Manage Images
//       </h2>
//       <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 border border-gray-200 dark:border-gray-700">
//         <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 mb-6">
//           {isImagesLoading && (
//             <LoaderCircle className="animate-spin col-span-full mx-auto" />
//           )}
//           {images &&
//             images.map((image) => (
//               <div
//                 key={image.imageId}
//                 className="relative aspect-square rounded-lg overflow-hidden shadow-sm"
//               >
//                 <img
//                   src={image.imageUrl}
//                   alt={image.description || "Event image"}
//                   className="w-full h-full object-cover"
//                 />
//                 <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
//                   <button
//                     onClick={() => handleDelete(image.imageId)}
//                     disabled={
//                       deleteMutation.isPending &&
//                       deleteMutation.variables?.imageId === image.imageId
//                     }
//                     className="p-2 rounded-full bg-red-600/80 text-white hover:bg-red-700 transition-colors"
//                   >
//                     {deleteMutation.isPending &&
//                     deleteMutation.variables?.imageId === image.imageId ? (
//                       <LoaderCircle className="animate-spin w-5 h-5" />
//                     ) : (
//                       <X className="w-5 h-5" />
//                     )}
//                   </button>
//                 </div>
//               </div>
//             ))}
//           <button
//             onClick={() => fileInputRef.current.click()}
//             className="relative aspect-square rounded-lg border-2 border-dashed border-gray-300 dark:border-gray-600 flex flex-col items-center justify-center text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500"
//             disabled={uploadMutation.isPending}
//           >
//             {uploadMutation.isPending ? (
//               <LoaderCircle className="animate-spin h-8 w-8" />
//             ) : (
//               <UploadCloud className="w-8 h-8" />
//             )}
//             <span className="text-sm mt-2 font-semibold">
//               {uploadMutation.isPending ? "Uploading..." : "Upload Image"}
//             </span>
//           </button>
//           <input
//             type="file"
//             ref={fileInputRef}
//             onChange={handleFileChange}
//             className="hidden"
//             accept="image/png, image/jpeg"
//           />
//         </div>
//         {uploadMutation.isError && (
//           <p className="text-red-500 text-sm">{uploadMutation.error.message}</p>
//         )}
//       </div>
//     </div>
//   );
// };

// // --- Main Page Component ---
// const HostEventManagePage = () => {
//   const { eventId } = useParams();

//   const {
//     data: event,
//     isLoading,
//     isError,
//     error,
//   } = useQuery({
//     queryKey: ["hostEvent", eventId],
//     queryFn: () => fetchHostEventById(eventId),
//     enabled: !!eventId,
//   });

//   if (isLoading) {
//     return (
//       <div className="flex justify-center py-20">
//         <LoaderCircle className="w-12 h-12 animate-spin text-indigo-600" />
//       </div>
//     );
//   }

//   if (isError) {
//     return (
//       <div className="p-6 text-red-500">
//         <AlertTriangle className="inline w-5 h-5 mr-2" />
//         {error.message}
//       </div>
//     );
//   }

//   if (!event) {
//     return <div className="p-6 text-center">Event could not be loaded.</div>;
//   }

//   return (
//     <div className="container mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
//       <Link
//         to="/host/dashboard"
//         className="inline-flex items-center gap-2 text-indigo-600 dark:text-indigo-400 hover:underline mb-6"
//       >
//         <ArrowLeft className="w-4 h-4" />
//         Back to Dashboard
//       </Link>

//       <div className="mb-8">
//         <h1 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white">
//           {event.eventName}
//         </h1>
//         <p className="text-lg text-gray-500 dark:text-gray-400">
//           Management Center
//         </p>
//       </div>

//       <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
//         {/* Management Card: Edit Details */}
//         <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 flex flex-col items-start gap-4 border border-gray-200 dark:border-gray-700">
//           <div className="bg-blue-100 dark:bg-blue-900/30 p-3 rounded-full">
//             <Edit className="w-6 h-6 text-blue-600 dark:text-blue-400" />
//           </div>
//           <h3 className="text-lg font-semibold">Event Details</h3>
//           <p className="text-sm text-gray-500 dark:text-gray-400 flex-grow">
//             Update your event's name, description, date, and location.
//           </p>
//           <Link
//             to={`/host/events/${eventId}/edit`}
//             className="font-semibold text-indigo-600 hover:underline"
//           >
//             Edit Details &rarr;
//           </Link>
//         </div>

//         {/* Management Card: Manage Tickets */}
//         <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 flex flex-col items-start gap-4 border border-gray-200 dark:border-gray-700">
//           <div className="bg-green-100 dark:bg-green-900/30 p-3 rounded-full">
//             <Ticket className="w-6 h-6 text-green-600 dark:text-green-400" />
//           </div>
//           <h3 className="text-lg font-semibold">Ticket Types</h3>
//           <p className="text-sm text-gray-500 dark:text-gray-400 flex-grow">
//             Create new ticket types, set prices, and manage quantities.
//           </p>
//           <Link
//             to={`/host/events/${eventId}/tickets`}
//             className="font-semibold text-indigo-600 hover:underline"
//           >
//             Manage Tickets &rarr;
//           </Link>
//         </div>

//         {/* Management Card: View Attendees */}
//         <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 flex flex-col items-start gap-4 border border-gray-200 dark:border-gray-700">
//           <div className="bg-yellow-100 dark:bg-yellow-900/30 p-3 rounded-full">
//             <Users className="w-6 h-6 text-yellow-600 dark:text-yellow-400" />
//           </div>
//           <h3 className="text-lg font-semibold">Attendees</h3>
//           <p className="text-sm text-gray-500 dark:text-gray-400 flex-grow">
//             View a list of all attendees who have purchased tickets for your
//             event.
//           </p>
//           <Link
//             to={`/host/events/${eventId}/attendees`}
//             className="font-semibold text-indigo-600 hover:underline"
//           >
//             View Attendees &rarr;
//           </Link>
//         </div>
//       </div>

//       {/* Add the new ImageManager component */}
//       <ImageManager eventId={eventId} />
//     </div>
//   );
// };

// --- File: src/pages/HostEventManagePage.jsx ---

import React, { useRef } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useParams, Link } from "react-router-dom";
import {
  fetchHostEventById,
  fetchEventImages,
  uploadEventImage,
  deleteEventImage,
} from "../lib/api";
import {
  LoaderCircle,
  AlertTriangle,
  ArrowLeft,
  Edit,
  Ticket,
  Users,
  UploadCloud,
  X as XIcon,
} from "lucide-react";

// --- Sub-component for Image Management ---
const ImageManager = ({ eventId }) => {
  const queryClient = useQueryClient();
  const fileInputRef = useRef(null);

  const { data: images, isLoading: isImagesLoading } = useQuery({
    queryKey: ["eventImages", eventId],
    queryFn: () => fetchEventImages(eventId),
  });

  const uploadMutation = useMutation({
    mutationFn: uploadEventImage,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["eventImages", eventId] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteEventImage,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["eventImages", eventId] });
    },
    onError: (error) => {
      alert(`Error deleting image: ${error.message}`);
    },
  });

  const handleDelete = (imageId) => {
    if (window.confirm("Are you sure you want to delete this image?")) {
      deleteMutation.mutate({ eventId, imageId });
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      uploadMutation.mutate({ eventId, file });
    }
  };

  return (
    <div className="mt-12">
      <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
        Manage Images
      </h2>
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 border border-gray-200 dark:border-gray-700">
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 mb-6">
          {isImagesLoading && (
            <div className="col-span-full flex justify-center p-4">
              <LoaderCircle className="animate-spin h-8 w-8 text-indigo-500" />
            </div>
          )}
          {images &&
            images.map((image) => (
              <div
                key={image.imageId}
                className="relative aspect-square rounded-lg overflow-hidden group shadow-sm"
              >
                <img
                  src={image.imageUrl}
                  alt={image.description || "Event image"}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <button
                    onClick={() => handleDelete(image.imageId)}
                    disabled={
                      deleteMutation.isPending &&
                      deleteMutation.variables?.imageId === image.imageId
                    }
                    className="p-2 rounded-full bg-red-600/80 text-white hover:bg-red-700 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800 focus:ring-white"
                  >
                    {deleteMutation.isPending &&
                    deleteMutation.variables?.imageId === image.imageId ? (
                      <LoaderCircle className="animate-spin w-5 h-5" />
                    ) : (
                      <XIcon className="w-5 h-5" />
                    )}
                  </button>
                </div>
              </div>
            ))}
          <button
            onClick={() => fileInputRef.current.click()}
            className="relative aspect-square rounded-lg border-2 border-dashed border-gray-300 dark:border-gray-600 flex flex-col items-center justify-center text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
            disabled={uploadMutation.isPending}
          >
            {uploadMutation.isPending ? (
              <LoaderCircle className="animate-spin h-8 w-8" />
            ) : (
              <UploadCloud className="w-8 h-8" />
            )}
            <span className="text-sm mt-2 font-semibold">
              {uploadMutation.isPending ? "Uploading..." : "Upload Image"}
            </span>
          </button>
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            className="hidden"
            accept="image/png, image/jpeg"
          />
        </div>
        {uploadMutation.isError && (
          <p className="text-red-500 text-sm">{uploadMutation.error.message}</p>
        )}
      </div>
    </div>
  );
};

// --- Main Page Component ---
const HostEventManagePage = () => {
  const { eventId } = useParams();

  const {
    data: event,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ["hostEvent", eventId],
    queryFn: () => fetchHostEventById(eventId),
    enabled: !!eventId,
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

  if (!event) {
    return <div className="p-6 text-center">Event could not be loaded.</div>;
  }

  return (
    <div className="container mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <Link
        to="/host/dashboard"
        className="inline-flex items-center gap-2 text-indigo-600 dark:text-indigo-400 hover:underline mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Dashboard
      </Link>

      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white">
          {event.eventName}
        </h1>
        <p className="text-lg text-gray-500 dark:text-gray-400">
          Management Center
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Management Card: Edit Details */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 flex flex-col items-start gap-4 border border-gray-200 dark:border-gray-700">
          <div className="bg-blue-100 dark:bg-blue-900/30 p-3 rounded-full">
            <Edit className="w-6 h-6 text-blue-600 dark:text-blue-400" />
          </div>
          <h3 className="text-lg font-semibold">Event Details</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400 flex-grow">
            Update your event's name, description, date, and location.
          </p>
          <Link
            to={`/host/events/${eventId}/edit`}
            className="font-semibold text-indigo-600 hover:underline"
          >
            Edit Details &rarr;
          </Link>
        </div>

        {/* Management Card: Manage Tickets */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 flex flex-col items-start gap-4 border border-gray-200 dark:border-gray-700">
          <div className="bg-green-100 dark:bg-green-900/30 p-3 rounded-full">
            <Ticket className="w-6 h-6 text-green-600 dark:text-green-400" />
          </div>
          <h3 className="text-lg font-semibold">Ticket Types</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400 flex-grow">
            Create new ticket types, set prices, and manage quantities.
          </p>
          <Link
            to={`/host/events/${eventId}/tickets`}
            className="font-semibold text-indigo-600 hover:underline"
          >
            Manage Tickets &rarr;
          </Link>
        </div>

        {/* Management Card: View Attendees */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 flex flex-col items-start gap-4 border border-gray-200 dark:border-gray-700">
          <div className="bg-yellow-100 dark:bg-yellow-900/30 p-3 rounded-full">
            <Users className="w-6 h-6 text-yellow-600 dark:text-yellow-400" />
          </div>
          <h3 className="text-lg font-semibold">Attendees</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400 flex-grow">
            View a list of all attendees who have purchased tickets for your
            event.
          </p>
          <Link
            to={`/host/events/${eventId}/attendees`}
            className="font-semibold text-indigo-600 hover:underline"
          >
            View Attendees &rarr;
          </Link>
        </div>
      </div>

      <ImageManager eventId={eventId} />
    </div>
  );
};

export default HostEventManagePage;
