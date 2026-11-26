'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Menu, X, Heart, Search } from 'lucide-react';
import SearchBar from './SearchBar';

const NAV_LINKS = [
  { label: 'Home', href: '/' },
  { label: 'Amazon', href: '/amazon' },
  { label: 'Flipkart', href: '/flipkart' },
  { label: 'Meesho', href: '/meesho' },
  { label: 'Myntra', href: '/myntra' },
  { label: 'Pinterest', href: '/pinterest' },
  { label: 'All Products', href: '/products' },
  { label: 'Deals', href: '/deals' },
];

export default function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-gray-200">
      {/* Announcement Bar */}
      <div className="bg-[#233D35] text-white text-center py-2 text-xs sm:text-sm px-4">
        <p>Discover the Best Finds from Your Favourite Shopping Platforms</p>
      </div>

      {/* Main Header */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-3">
          {/* Mobile menu button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 -ml-2 text-gray-700"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>

          {/* Logo */}
          <Link href="/" className="text-xl sm:text-2xl font-bold font-serif text-[#233D35] whitespace-nowrap">
            Marketplace
          </Link>

          {/* Desktop search */}
          <div className="hidden md:flex flex-1 max-w-xl mx-4">
            <SearchBar />
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-6">
            {NAV_LINKS.slice(0, 5).map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-sm text-gray-700 hover:text-[#233D35] transition-colors whitespace-nowrap"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-1 sm:gap-2">
            <button
              onClick={() => setMobileSearchOpen(!mobileSearchOpen)}
              className="md:hidden p-2 hover:bg-gray-100 rounded-full transition-colors"
              aria-label="Search"
            >
              <Search className="w-5 h-5 text-gray-700" />
            </button>
            <Link
              href="/wishlist"
              className="p-2 hover:bg-gray-100 rounded-full transition-colors"
              aria-label="Wishlist"
            >
              <Heart className="w-5 h-5 text-gray-700" />
            </Link>
            <Link
              href="/admin/login"
              className="hidden sm:block px-3 py-1.5 text-sm font-medium text-[#233D35] border border-[#233D35] rounded-lg hover:bg-[#233D35] hover:text-white transition-colors"
            >
              Admin
            </Link>
          </div>
        </div>

        {/* Mobile search bar */}
        {mobileSearchOpen && (
          <div className="md:hidden pb-3">
            <SearchBar autoFocus onNavigate={() => setMobileSearchOpen(false)} />
          </div>
        )}
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-gray-200 bg-white">
          <nav className="px-4 py-3 space-y-1 max-h-[70vh] overflow-y-auto">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="block py-2.5 px-2 text-gray-700 hover:text-[#233D35] hover:bg-gray-50 rounded-lg"
                onClick={() => setMobileMenuOpen(false)}
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}
