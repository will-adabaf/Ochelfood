"use client";
import { useAuthGuard } from "@/lib/authGuard";

export default function ProtectedPage() {
  const { checking } = useAuthGuard();
  if (checking) return <p>Loading...</p>;
  return <h1>Protected Route</h1>;
}
