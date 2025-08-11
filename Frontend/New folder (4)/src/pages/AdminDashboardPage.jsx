// --- File: src/pages/AdminDashboardPage.jsx (NEW FILE) ---

import React from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { fetchAllUsers, updateUserRole } from "../lib/api";
import {
  LoaderCircle,
  AlertTriangle,
  ShieldCheck,
  User,
  Briefcase,
} from "lucide-react";

const AdminDashboardPage = () => {
  const queryClient = useQueryClient();

  const {
    data: users,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ["allUsers"],
    queryFn: fetchAllUsers,
  });

  const mutation = useMutation({
    mutationFn: updateUserRole,
    onSuccess: () => {
      // When a role is updated, refetch the list of users to show the change.
      queryClient.invalidateQueries({ queryKey: ["allUsers"] });
    },
  });

  const handleRoleChange = (userId, newRole) => {
    mutation.mutate({ userId, role: newRole });
  };

  const getRoleIcon = (role) => {
    switch (role) {
      case "ADMIN":
        return <ShieldCheck className="w-5 h-5 text-red-500" />;
      case "HOST":
        return <Briefcase className="w-5 h-5 text-blue-500" />;
      case "CUSTOMER":
        return <User className="w-5 h-5 text-green-500" />;
      default:
        return null;
    }
  };

  return (
    <div className="container mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white mb-8">
        Admin Dashboard
      </h1>

      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md border border-gray-200 dark:border-gray-700">
        <div className="p-6 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-xl font-semibold">User Management</h2>
        </div>

        {isLoading && (
          <div className="p-6 text-center">
            <LoaderCircle className="w-8 h-8 mx-auto animate-spin text-indigo-600" />
          </div>
        )}
        {isError && (
          <div className="p-6 text-red-500">
            <AlertTriangle className="inline w-5 h-5 mr-2" />
            {error.message}
          </div>
        )}

        {users && (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
              <thead className="bg-gray-50 dark:bg-gray-700/50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">
                    User
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">
                    Role
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                {users.map((user) => (
                  <tr key={user.userId}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="font-medium text-gray-900 dark:text-white">
                        {user.firstName} {user.lastName}
                      </div>
                      <div className="text-sm text-gray-500 dark:text-gray-400">
                        {user.email}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        {getRoleIcon(user.role)}
                        <span className="text-sm font-medium">{user.role}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                      {user.role !== "ADMIN" && (
                        <>
                          {user.role !== "HOST" && (
                            <button
                              onClick={() =>
                                handleRoleChange(user.userId, "HOST")
                              }
                              className="text-indigo-600 hover:underline disabled:text-gray-400"
                              disabled={mutation.isPending}
                            >
                              Make Host
                            </button>
                          )}
                          {user.role !== "CUSTOMER" && (
                            <button
                              onClick={() =>
                                handleRoleChange(user.userId, "CUSTOMER")
                              }
                              className="text-indigo-600 hover:underline disabled:text-gray-400"
                              disabled={mutation.isPending}
                            >
                              Make Customer
                            </button>
                          )}
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboardPage;
