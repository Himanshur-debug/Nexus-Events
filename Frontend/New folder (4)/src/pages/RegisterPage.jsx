// // --- File: src/pages/RegisterPage.jsx ---

// import React, { useState, useEffect } from "react";
// import { Link, useNavigate } from "react-router-dom";
// import { useAuth } from "../contexts/AuthContext";
// import { motion } from "framer-motion";
// import { Ticket, AlertCircle, User, Briefcase, ArrowLeft } from "lucide-react";
// import { useForm } from "react-hook-form"; // Import useForm
// import { zodResolver } from "@hookform/resolvers/zod"; // Import the Zod resolver
// import { registrationSchema } from "../lib/validators"; // Import our new schema

// const bgVariants = {
//   animate: {
//     background: [
//       "linear-gradient(120deg, #6D28D9 0%, #111827 100%)",
//       "linear-gradient(120deg, #8B5CF6 0%, #111827 100%)",
//       "linear-gradient(120deg, #6D28D9 0%, #F3F4F6 100%)",
//       "linear-gradient(120deg, #6D28D9 0%, #111827 100%)",
//     ],
//     transition: {
//       duration: 8,
//       repeat: Infinity,
//       ease: "linear",
//     },
//   },
// };
// const RegisterPage = () => {
//   const [formData, setFormData] = useState({
//     username: "",
//     email: "",
//     password: "",
//     firstName: "",
//     lastName: "",
//     phoneNumber: "",
//     role: "CUSTOMER",
//   });

//   const { register, isLoading, error, user } = useAuth();
//   const navigate = useNavigate();

//   useEffect(() => {
//     if (user) {
//       if (user.role === "HOST") {
//         navigate("/host/dashboard");
//       } else {
//         navigate("/dashboard");
//       }
//     }
//   }, [user, navigate]);

//   const handleChange = (e) => {
//     const { name, value } = e.target;
//     setFormData((prevState) => ({ ...prevState, [name]: value }));
//   };

//   const handleRoleChange = (role) => {
//     setFormData((prevState) => ({ ...prevState, role: role }));
//   };

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     try {
//       await register(formData);
//     } catch (err) {
//       console.error("Registration failed:", err);
//     }
//   };

//   const inputStyles =
//     "appearance-none relative block w-full px-3 py-2 border border-gray-300 dark:border-gray-600 placeholder-gray-500 text-gray-900 dark:text-white dark:bg-gray-700/50 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm";

//   return (
//     <motion.div
//       initial={{ opacity: 0 }}
//       animate={{ opacity: 1 }}
//       transition={{ duration: 0.8 }}
//       className="flex items-center justify-center min-h-screen bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 dark:from-gray-900 dark:via-indigo-900 dark:to-purple-900 py-12 px-4"
//     >
//       <Link
//         to="/"
//         className="absolute top-6 left-6 text-white/80 hover:text-white transition-colors flex items-center gap-2"
//       >
//         <ArrowLeft className="w-5 h-5" />
//         Back to Home
//       </Link>
//       <motion.div
//         initial={{ y: 20, opacity: 0 }}
//         animate={{ y: 0, opacity: 1 }}
//         transition={{ duration: 0.5, delay: 0.2 }}
//         className="w-full max-w-md p-8 space-y-6 bg-white/90 dark:bg-gray-800/80 rounded-2xl shadow-2xl backdrop-blur-lg"
//       >
//         <div className="text-center">
//           <Ticket className="mx-auto h-12 w-12 text-indigo-600" />
//           <h2 className="mt-6 text-3xl font-extrabold text-gray-900 dark:text-white">
//             Create a new account
//           </h2>
//           <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
//             Already have an account?{" "}
//             <Link
//               to="/login"
//               className="font-medium text-indigo-600 hover:text-indigo-500"
//             >
//               Sign in
//             </Link>
//           </p>
//         </div>
//         <form className="space-y-4" onSubmit={handleSubmit}>
//           {error && (
//             <div
//               className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative"
//               role="alert"
//             >
//               <AlertCircle className="w-5 h-5 inline mr-2" />
//               <span className="block sm:inline">{error.message}</span>
//             </div>
//           )}
//           <div>
//             <label className="text-sm font-medium text-gray-900 dark:text-gray-200">
//               I am a...
//             </label>
//             <div className="mt-2 grid grid-cols-2 gap-3">
//               <button
//                 type="button"
//                 onClick={() => handleRoleChange("CUSTOMER")}
//                 className={`flex flex-col items-center justify-center p-4 rounded-lg border-2 transition-colors ${
//                   formData.role === "CUSTOMER"
//                     ? "border-indigo-600 bg-indigo-50 dark:bg-indigo-900/30"
//                     : "border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700/50"
//                 }`}
//               >
//                 <User
//                   className={`w-6 h-6 mb-2 ${
//                     formData.role === "CUSTOMER"
//                       ? "text-indigo-600"
//                       : "text-gray-400"
//                   }`}
//                 />
//                 <span className="font-semibold text-white">Customer</span>
//               </button>
//               <button
//                 type="button"
//                 onClick={() => handleRoleChange("HOST")}
//                 className={`flex flex-col items-center justify-center p-4 rounded-lg border-2 transition-colors ${
//                   formData.role === "HOST"
//                     ? "border-indigo-600 bg-indigo-50 dark:bg-indigo-900/30"
//                     : "border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700/50"
//                 }`}
//               >
//                 <Briefcase
//                   className={`w-6 h-6 mb-2 ${
//                     formData.role === "HOST"
//                       ? "text-indigo-600"
//                       : "text-gray-400"
//                   }`}
//                 />
//                 <span className="font-semibold text-white">Host</span>
//               </button>
//             </div>
//           </div>

//           <input
//             name="username"
//             value={formData.username}
//             onChange={handleChange}
//             placeholder="Username"
//             required
//             className={`${inputStyles} rounded-t-md`}
//           />
//           <input
//             name="email"
//             type="email"
//             value={formData.email}
//             onChange={handleChange}
//             placeholder="Email"
//             required
//             className={inputStyles}
//           />
//           <input
//             name="password"
//             type="password"
//             value={formData.password}
//             onChange={handleChange}
//             placeholder="Password"
//             required
//             className={inputStyles}
//           />
//           <input
//             name="firstName"
//             value={formData.firstName}
//             onChange={handleChange}
//             placeholder="First Name"
//             required
//             className={inputStyles}
//           />
//           <input
//             name="lastName"
//             value={formData.lastName}
//             onChange={handleChange}
//             placeholder="Last Name"
//             required
//             className={inputStyles}
//           />
//           <input
//             name="phoneNumber"
//             value={formData.phoneNumber}
//             onChange={handleChange}
//             placeholder="Phone Number"
//             required
//             className={`${inputStyles} rounded-b-md`}
//           />

//           <div>
//             <button
//               type="submit"
//               disabled={isLoading}
//               className="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:bg-indigo-400 mt-4"
//             >
//               {isLoading ? "Creating Account..." : "Create Account"}
//             </button>
//           </div>
//         </form>
//       </motion.div>
//     </motion.div>
//   );
// };

// export default RegisterPage;

// --- File: src/pages/RegisterPage.jsx ---

// --- File: src/pages/RegisterPage.jsx ---

import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { motion } from "framer-motion";
// --- FIX: Corrected the import statement for lucide-react icons ---
import { Ticket, AlertCircle, User, Briefcase, ArrowLeft } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

// Define the validation schema using Zod
const registrationSchema = z.object({
  username: z
    .string()
    .min(3, { message: "Username must be at least 3 characters." }),
  email: z.string().email({ message: "Please enter a valid email address." }),
  password: z
    .string()
    .min(8, { message: "Password must be at least 8 characters long." })
    .regex(/[0-9]/, { message: "Password must contain at least one number." })
    .regex(/[^a-zA-Z0-9]/, {
      message: "Password must contain at least one special character.",
    }),
  firstName: z.string().min(1, { message: "First name is required." }),
  lastName: z.string().min(1, { message: "Last name is required." }),
  phoneNumber: z.string().regex(/^\+?[0-9]{10,15}$/, {
    message: "Please enter a valid phone number.",
  }),
  role: z.enum(["CUSTOMER", "HOST"]),
});

const bgVariants = {
  animate: {
    background: [
      "linear-gradient(120deg, #6D28D9 0%, #111827 100%)",
      "linear-gradient(120deg, #8B5CF6 0%, #111827 100%)",
      "linear-gradient(120deg, #6D28D9 0%, #F3F4F6 100%)",
      "linear-gradient(120deg, #6D28D9 0%, #111827 100%)",
    ],
    transition: {
      duration: 8,
      repeat: Infinity,
      ease: "linear",
    },
  },
};

const RegisterPage = () => {
  const { register: authRegister, isLoading, error: authError } = useAuth();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
  } = useForm({
    resolver: zodResolver(registrationSchema),
    defaultValues: {
      role: "CUSTOMER",
    },
  });

  const selectedRole = watch("role");

  const onSubmit = async (data) => {
    try {
      const registeredUser = await authRegister(data);
      if (registeredUser) {
        if (registeredUser.role === "HOST") {
          navigate("/host/dashboard");
        } else {
          navigate("/dashboard");
        }
      } else {
        navigate("/");
      }
    } catch (err) {
      console.error("Registration failed:", err);
    }
  };

  const inputStyles =
    "appearance-none relative block w-full px-3 py-2 border placeholder-gray-500 text-gray-900 dark:text-white dark:bg-gray-700/50 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm";
  const errorInputStyles = "border-red-500 dark:border-red-500";
  const errorMessageStyles = "text-red-500 text-xs mt-1 px-1";

  return (
    <motion.div
      variants={bgVariants}
      animate="animate"
      className="flex items-center justify-center min-h-screen py-12 px-4"
    >
      <Link
        to="/"
        className="absolute top-6 left-6 text-white/80 hover:text-white transition-colors flex items-center gap-2 z-10"
      >
        <ArrowLeft className="w-5 h-5" />
        Back to Home
      </Link>
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className="w-full max-w-md p-8 space-y-6 bg-white/90 dark:bg-gray-800/80 rounded-2xl shadow-2xl backdrop-blur-lg"
      >
        <div className="text-center">
          <Ticket className="mx-auto h-12 w-12 text-indigo-600" />
          <h2 className="mt-6 text-3xl font-extrabold text-gray-900 dark:text-white">
            Create an Account
          </h2>
          <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
            Already have an account?{" "}
            <Link
              to="/login"
              className="font-medium text-indigo-600 hover:text-indigo-500"
            >
              Sign in
            </Link>
          </p>
        </div>

        <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
          {authError && (
            <div className="bg-red-100 text-red-700 p-3 rounded-md flex items-center gap-2">
              <AlertCircle className="w-5 h-5" />
              <span>{authError.message}</span>
            </div>
          )}

          <div>
            <label className="text-sm font-medium text-gray-900 dark:text-gray-200">
              I am a...
            </label>
            <div className="mt-2 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() =>
                  setValue("role", "CUSTOMER", { shouldValidate: true })
                }
                className={`flex flex-col items-center justify-center p-4 rounded-lg border-2 transition-colors ${
                  selectedRole === "CUSTOMER"
                    ? "border-indigo-600 bg-indigo-50 dark:bg-indigo-900/30"
                    : "border-gray-300 dark:border-gray-600"
                }`}
              >
                <User
                  className={`w-6 h-6 mb-2 ${
                    selectedRole === "CUSTOMER"
                      ? "text-indigo-600"
                      : "text-gray-400"
                  }`}
                />
                <span className="font-semibold text-white">Customer</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  setValue("role", "HOST", { shouldValidate: true })
                }
                className={`flex flex-col items-center justify-center p-4 rounded-lg border-2 transition-colors ${
                  selectedRole === "HOST"
                    ? "border-indigo-600 bg-indigo-50 dark:bg-indigo-900/30"
                    : "border-gray-300 dark:border-gray-600"
                }`}
              >
                <Briefcase
                  className={`w-6 h-6 mb-2 ${
                    selectedRole === "HOST"
                      ? "text-indigo-600"
                      : "text-gray-400"
                  }`}
                />
                <span className="font-semibold text-white">Host</span>
              </button>
            </div>
          </div>

          <div>
            <input
              {...register("username")}
              placeholder="Username"
              className={`${inputStyles} rounded-md ${
                errors.username
                  ? errorInputStyles
                  : "border-gray-300 dark:border-gray-600"
              }`}
            />
            {errors.username && (
              <p className={errorMessageStyles}>{errors.username.message}</p>
            )}
          </div>
          <div>
            <input
              {...register("email")}
              type="email"
              placeholder="Email"
              className={`${inputStyles} rounded-md ${
                errors.email
                  ? errorInputStyles
                  : "border-gray-300 dark:border-gray-600"
              }`}
            />
            {errors.email && (
              <p className={errorMessageStyles}>{errors.email.message}</p>
            )}
          </div>
          <div>
            <input
              {...register("password")}
              type="password"
              placeholder="Password"
              className={`${inputStyles} rounded-md ${
                errors.password
                  ? errorInputStyles
                  : "border-gray-300 dark:border-gray-600"
              }`}
            />
            {errors.password && (
              <p className={errorMessageStyles}>{errors.password.message}</p>
            )}
          </div>
          <div>
            <input
              {...register("firstName")}
              placeholder="First Name"
              className={`${inputStyles} rounded-md ${
                errors.firstName
                  ? errorInputStyles
                  : "border-gray-300 dark:border-gray-600"
              }`}
            />
            {errors.firstName && (
              <p className={errorMessageStyles}>{errors.firstName.message}</p>
            )}
          </div>
          <div>
            <input
              {...register("lastName")}
              placeholder="Last Name"
              className={`${inputStyles} rounded-md ${
                errors.lastName
                  ? errorInputStyles
                  : "border-gray-300 dark:border-gray-600"
              }`}
            />
            {errors.lastName && (
              <p className={errorMessageStyles}>{errors.lastName.message}</p>
            )}
          </div>
          <div>
            <input
              {...register("phoneNumber")}
              placeholder="Phone Number"
              className={`${inputStyles} rounded-md ${
                errors.phoneNumber
                  ? errorInputStyles
                  : "border-gray-300 dark:border-gray-600"
              }`}
            />
            {errors.phoneNumber && (
              <p className={errorMessageStyles}>{errors.phoneNumber.message}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3 text-base font-semibold rounded-md bg-indigo-600 hover:bg-indigo-700 text-white transition disabled:bg-indigo-400 mt-4"
          >
            {isLoading ? "Creating Account..." : "Create Account"}
          </button>
        </form>
      </motion.div>
    </motion.div>
  );
};

export default RegisterPage;
