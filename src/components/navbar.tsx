"use client";

import Link from "next/link";
import { useState } from "react";
import {
  BookOpen,
  GraduationCap,
  BarChart3,
  Headphones,
  Menu,
  X,
  Flame,
  PenTool,
  Languages,
  Target,
  Library,
} from "lucide-react";

const navLinks = [
  { href: "/study", label: "Study", icon: BookOpen },
  { href: "/kanji", label: "Kanji", icon: PenTool },
  { href: "/grammar", label: "Grammar", icon: Languages },
  { href: "/cando", label: "Can-Do", icon: Target },
  { href: "/flashcards", label: "Flashcards", icon: GraduationCap },
  { href: "/exams", label: "Mock Test", icon: Flame },
  { href: "/listening", label: "Listening", icon: Headphones },
  { href: "/resources", label: "Resources", icon: Library },
  { href: "/progress", label: "Progress", icon: BarChart3 },
];

export function Navbar() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <nav className="bg-gray-900/80 backdrop-blur-md border-b border-gray-800 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 group">
            <span className="text-2xl">🗾</span>
            <span className="text-xl font-bold bg-gradient-to-r from-pink-400 to-red-400 bg-clip-text text-transparent">
              Nihongo Quest
            </span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-gray-300 hover:text-white hover:bg-gray-800 transition-colors"
              >
                <link.icon size={16} />
                {link.label}
              </Link>
            ))}
          </div>

          {/* JLPT Level Selector */}
          <div className="hidden md:flex items-center gap-1">
            {["N5", "N4", "N3", "N2", "N1"].map((level) => (
              <Link
                key={level}
                href={`/study/${level.toLowerCase()}`}
                className={`px-2 py-1 rounded text-xs font-bold transition-colors ${
                  level === "N5"
                    ? "bg-green-500/20 text-green-400 hover:bg-green-500/30"
                    : level === "N4"
                    ? "bg-blue-500/20 text-blue-400 hover:bg-blue-500/30"
                    : level === "N3"
                    ? "bg-yellow-500/20 text-yellow-400 hover:bg-yellow-500/30"
                    : level === "N2"
                    ? "bg-orange-500/20 text-orange-400 hover:bg-orange-500/30"
                    : "bg-red-500/20 text-red-400 hover:bg-red-500/30"
                }`}
              >
                {level}
              </Link>
            ))}
          </div>

          {/* Mobile menu button */}
          <button
            className="md:hidden p-2 rounded-lg hover:bg-gray-800"
            onClick={() => setIsOpen(!isOpen)}
          >
            {isOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile Nav */}
      {isOpen && (
        <div className="md:hidden border-t border-gray-800 bg-gray-900">
          <div className="px-4 py-3 space-y-1">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="flex items-center gap-3 px-3 py-2 rounded-lg text-gray-300 hover:text-white hover:bg-gray-800"
                onClick={() => setIsOpen(false)}
              >
                <link.icon size={18} />
                {link.label}
              </Link>
            ))}
            <div className="flex gap-2 pt-3 border-t border-gray-800">
              {["N5", "N4", "N3", "N2", "N1"].map((level) => (
                <Link
                  key={level}
                  href={`/study/${level.toLowerCase()}`}
                  className="px-3 py-1 rounded text-sm font-bold bg-gray-800 hover:bg-gray-700"
                  onClick={() => setIsOpen(false)}
                >
                  {level}
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}
