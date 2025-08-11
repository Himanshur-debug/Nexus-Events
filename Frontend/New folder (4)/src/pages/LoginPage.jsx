// import React, { useState } from "react";
// import { Link, useNavigate } from "react-router-dom";
// import { Ticket, Mail, Lock, AlertCircle } from "lucide-react";
// import { useAuth } from "../contexts/AuthContext";
// import { motion } from "framer-motion";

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
// const LoginPage = () => {
//   const [formData, setFormData] = useState({ email: "", password: "" });
//   const { login, isLoading, error } = useAuth();
//   const navigate = useNavigate();

//   const handleChange = (e) => {
//     const { name, value } = e.target;
//     setFormData((prevState) => ({ ...prevState, [name]: value }));
//   };

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     try {
//       await login(formData);
//       navigate("/");
//       const loggedInUser = await login(formData);

//       // 2. We check the user's role and navigate to the appropriate dashboard.
//       if (loggedInUser) {
//         switch (loggedInUser.role) {
//           case "HOST":
//             navigate("/host/dashboard");
//             break;
//           case "ADMIN":
//             navigate("/admin/dashboard");
//             break;
//           default: // CUSTOMER and any other cases
//             navigate("/dashboard");
//             break;
//         }
//       } else {
//         // Fallback to homepage if user data isn't available for some reason
//         navigate("/");
//       }
//     } catch (err) {
//       // Error is handled by the context
//     }
//   };

//   return (
//      <motion.div
//           variants={bgVariants}
//           animate="animate"
//           className="flex items-center justify-center min-h-screen"
//           style={{
//             background: "linear-gradient(120deg, #6D28D9 0%, #111827 100%)",
//           }}
//         >
//     <div className="flex items-center justify-center min-h-screen bg-gray-50 dark:bg-gray-900">
//       <div className="w-full max-w-md p-8 space-y-8 bg-white dark:bg-gray-800 rounded-2xl shadow-lg">
//         <div className="text-center">
//           <Ticket className="mx-auto h-12 w-12 text-indigo-600" />
//           <h2 className="mt-6 text-3xl font-bold text-gray-900 dark:text-white">
//             Welcome Back
//           </h2>
//           <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
//             Don't have an account?{" "}
//             <Link
//               to="/register"
//               className="font-medium text-indigo-600 hover:text-indigo-500"
//             >
//               Sign up
//             </Link>
//           </p>
//         </div>
//         <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
//           {error && (
//             <div className="bg-red-100 text-red-700 p-3 rounded-md flex items-center gap-2">
//               <AlertCircle className="w-5 h-5" />
//               <span>{error.message}</span>
//             </div>
//           )}
//           <div className="relative">
//             <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
//             <input
//               name="email"
//               type="email"
//               value={formData.email}
//               onChange={handleChange}
//               placeholder="Email"
//               required
//               className="w-full pl-10 pr-4 py-2 border rounded-md dark:bg-gray-700 dark:border-gray-600"
//             />
//           </div>
//           <div className="relative">
//             <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
//             <input
//               name="password"
//               type="password"
//               value={formData.password}
//               onChange={handleChange}
//               placeholder="Password"
//               required
//               className="w-full pl-10 pr-4 py-2 border rounded-md dark:bg-gray-700 dark:border-gray-600"
//             />
//           </div>
//           <button
//             type="submit"
//             disabled={isLoading}
//             className="w-full py-2 text-base font-semibold rounded-md bg-indigo-600 hover:bg-indigo-700 text-white transition disabled:bg-indigo-400"
//           >
//             {isLoading ? "Signing In..." : "Sign In"}
//           </button>
//         </form>
//       </div>
//     </div>
//     </motion.div>
//   );
// };

// export default LoginPage;


// --- File: src/pages/LoginPage.jsx ---

import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Ticket, Mail, Lock, AlertCircle, ArrowLeft } from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import { motion } from "framer-motion";

const LoginPage = () => {
  const [formData, setFormData] = useState({ email: "", password: "" });
  const { login, isLoading, error, user } = useAuth();
  const navigate = useNavigate();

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
  useEffect(() => {
    if (user) {
      navigate("/");
    }
  }, [user, navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prevState) => ({ ...prevState, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const loggedInUser = await login(formData);
      if (loggedInUser) {
        switch (loggedInUser.role) {
          case 'HOST': navigate('/host/dashboard'); break;
          case 'ADMIN': navigate('/admin/dashboard'); break;
          default: navigate('/dashboard'); break;
        }
      } else {
        navigate('/');
      }
    } catch (err) {
      console.error("Login attempt failed:", err);
    }
  };

  return (
     <motion.div
          variants={bgVariants}
          animate="animate"
          className="flex items-center justify-center min-h-screen"
          style={{
            background: "linear-gradient(120deg, #6D28D9 0%, #111827 100%)",
          }}
        >
      <Link to="/" className="absolute top-6 left-6 text-white/80 hover:text-white transition-colors flex items-center gap-2">
        <ArrowLeft className="w-5 h-5" />
        Back to Home
      </Link>
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className="w-full max-w-md p-8 space-y-8 bg-white/90 dark:bg-gray-800/80 rounded-2xl shadow-2xl backdrop-blur-lg"
      >
        <div className="text-center">
          <Ticket className="mx-auto h-12 w-12 text-indigo-600 mb-2" />
          <h2 className="mt-2 text-3xl font-extrabold text-gray-900 dark:text-white">
            Welcome Back
          </h2>
          <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
            Don't have an account?{" "}
            <Link to="/register" className="font-medium text-indigo-600 hover:text-indigo-500">
              Sign up
            </Link>
          </p>
        </div>
        <form className="mt-8 space-y-4" onSubmit={handleSubmit}>
          {error && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative flex items-center gap-2" role="alert">
              <AlertCircle className="w-5 h-5" />
              <span>{error.message}</span>
            </div>
          )}
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-indigo-400" />
            <input
              name="email"
              type="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="Email"
              required
              className="appearance-none block w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-gray-600 placeholder-gray-500 text-gray-900 dark:text-white dark:bg-gray-700/50 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 rounded-md transition"
            />
          </div>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-indigo-400" />
            <input
              name="password"
              type="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Password"
              required
              className="appearance-none block w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-gray-600 placeholder-gray-500 text-gray-900 dark:text-white dark:bg-gray-700/50 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 rounded-md transition"
            />
          </div>
          <div>
            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 text-base font-semibold rounded-md bg-indigo-600 hover:bg-indigo-700 text-white transition disabled:bg-indigo-400"
            >
              {isLoading ? "Signing In..." : "Sign In"}
            </button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
};

export default LoginPage;
