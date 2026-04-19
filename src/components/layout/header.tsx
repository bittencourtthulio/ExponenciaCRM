"use client";

import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/use-auth";

const ROLE_LABELS: Record<string, string> = {
  DONO: "Dono",
  GESTOR: "Gestor",
  VENDEDOR: "Vendedor",
};

export function Header() {
  const { user, logout } = useAuth();
  const router = useRouter();

  const handleLogout = () => {
    logout();
    router.push("/login");
  };

  return (
    <header className="fixed top-0 left-64 right-0 h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6">
      <span className="text-gray-700 font-medium">
        {user ? `Olá, ${ROLE_LABELS[user.role] ?? user.role}` : ""}
      </span>
      <button
        onClick={handleLogout}
        className="px-4 py-2 text-sm bg-red-500 text-white rounded hover:bg-red-600"
      >
        Sair
      </button>
    </header>
  );
}
