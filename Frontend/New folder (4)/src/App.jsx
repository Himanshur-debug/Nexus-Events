import React from "react";
import { Outlet } from "react-router-dom";
import Layout from "./components/Layout"; // Assuming Layout is in 'src/components'

export default function App() {
  return (
    <Layout>
      <Outlet /> {/* This renders the active child route */}
    </Layout>
  );
}