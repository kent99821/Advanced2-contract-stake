"use client";
import { motion } from "framer-motion";
// import { ConnectButton } from "@rainbow-me/rainbowkit";
import { ConnectButton } from "@kent99821/wallet-connector";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { FiMenu, FiZap } from "react-icons/fi";
import { useState } from "react";
import { cn } from "../utils/cn";

const Header = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const Links = [
    {
      name: "Stake",
      path: "/",
    },
    {
      name: "Withdrawal",
      path: "/withdraw",
    },
    {
      name: "Claim",
      path: "/claim",
    },
  ];

  const pathname = usePathname();

  return (
    <motion.header
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      className="sticky top-0 z-50 bg-gray-900/80 backdrop-blur-xl border-b border-gray-800"
    >
      <div className="absolute inset-0 tech-grid pointer-events-none" />
      <div className="relative z-10 max-w-7xl mx-auto px-2 sm:px-4 lg:px-8">
        <div className="flex flex-wrap md:flex-nowrap justify-between items-center h-auto min-h-[56px] sm:min-h-[64px] py-2 gap-2 md:gap-0">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col md:flex-row items-center md:space-x-2 text-center md:text-left"
          >
            <FiZap className="w-5 h-5 sm:w-6 sm:h-6 text-primary-500 animate-pulse-slow mb-1 md:mb-0" />
            <Link
              href="/"
              className="text-lg sm:text-xl md:text-2xl font-bold bg-gradient-to-r from-primary-400 to-primary-600 bg-clip-text text-transparent leading-tight"
            >
              <span className="block md:inline">MetaNode</span>
              <span className="block md:inline"> Stake</span>
            </Link>
          </motion.div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-6 lg:space-x-8">
            {Links.map((link) => {
              const isActive =
                pathname === link.path || pathname === link.path + "/";
              return (
                <Link
                  key={link.name}
                  href={link.path}
                  className={cn(
                    "relative text-base lg:text-lg font-medium transition-all duration-300 group",
                    isActive
                      ? "text-primary-400"
                      : "text-gray-400 hover:text-primary-400",
                  )}
                >
                  {link.name}
                  {isActive && (
                    <motion.div
                      layoutId="activeTab"
                      className="absolute -bottom-[1.5px] left-0 right-0 h-0.5 bg-gradient-to-r from-primary-400 to-primary-600"
                      initial={false}
                      transition={{
                        type: "spring",
                        stiffness: 500,
                        damping: 30,
                      }}
                    />
                  )}
                  <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-primary-400 group-hover:w-full transition-all duration-300" />
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 md:gap-4 mt-2 md:mt-0">
            <div className="min-w-[120px] sm:min-w-[140px]">
              <ConnectButton.Custom>
                {({ isConnected, address, connect, disconnect }) => {
                  if (!isConnected) {
                    return (
                      <button
                        onClick={connect}
                        className="inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-sky-500 via-cyan-500 to-indigo-500 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-cyan-500/20 transition duration-200 hover:scale-[1.02] hover:shadow-xl focus:outline-none focus:ring-2 focus:ring-cyan-400"
                      >
                        🚀 Connect Wallet
                      </button>
                    );
                  }
                  return (
                    <div className="inline-flex items-center gap-3 rounded-full border border-slate-700 bg-slate-950/95 px-3 py-2 text-sm text-slate-100 shadow-sm shadow-slate-950/20">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-sky-500 to-indigo-500 text-xs font-bold uppercase text-white shadow-md shadow-sky-500/30">
                        {address?.slice(2, 4)}
                      </div>
                      <div className="flex flex-col leading-tight">
                        <span className="font-semibold text-slate-100">
                          {address?.slice(0, 6)}...{address?.slice(-4)}
                        </span>
                      </div>
                      <button
                        onClick={disconnect}
                        className="rounded-full p-1 transition-colors duration-200 text-slate-400 hover:bg-slate-800 hover:text-white"
                        aria-label="Disconnect wallet"
                      >
                        ❌
                      </button>
                    </div>
                  );
                }}
              </ConnectButton.Custom>
            </div>
            {/* Mobile menu button */}
            <button
              className="md:hidden p-1.5 sm:p-2 ml-1 rounded-lg hover:bg-gray-800 text-gray-400 hover:text-primary-400 transition-colors duration-200"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              <FiMenu className="w-5 h-5 sm:w-6 sm:h-6" />
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation */}
      <motion.div
        initial={false}
        animate={{ height: isMobileMenuOpen ? "auto" : 0 }}
        className="md:hidden overflow-hidden"
      >
        <div className="px-3 sm:px-4 py-2 space-y-1 bg-gray-900/95 backdrop-blur-xl border-t border-gray-800">
          {Links.map((link) => {
            const isActive =
              pathname === link.path || pathname === link.path + "/";
            return (
              <Link
                key={link.name}
                href={link.path}
                className={cn(
                  "block px-3 py-2 rounded-lg text-sm sm:text-base font-medium transition-colors duration-200",
                  isActive
                    ? "bg-primary-500/10 text-primary-400"
                    : "text-gray-400 hover:bg-gray-800 hover:text-primary-400",
                )}
                onClick={() => setIsMobileMenuOpen(false)}
              >
                {link.name}
              </Link>
            );
          })}
        </div>
      </motion.div>
    </motion.header>
  );
};

export default Header;
