import React from "react";
import { motion } from "framer-motion";

// Utility for merging class names (optional, remove if not needed)
function cn(...classes) {
  return classes.filter(Boolean).join(" ");
}

export const Button = React.forwardRef(
  (
    {
      children,
      className = "",
      disabled = false,
      type = "button",
      ...props
    },
    ref
  ) => (
    <motion.button
      ref={ref}
      type={type}
      disabled={disabled}
      whileHover={{ scale: disabled ? 1 : 1.04, opacity: disabled ? 1 : 0.95 }}
      whileTap={{ scale: disabled ? 1 : 0.98 }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      className={cn(
        "inline-flex items-center justify-center rounded-md bg-indigo-600 px-4 py-2 text-base font-semibold text-white shadow transition-colors hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:bg-indigo-400 disabled:cursor-not-allowed",
        className
      )}
      {...props}
    >
      {children}
    </motion.button>
  )
);

Button.displayName = "Button";