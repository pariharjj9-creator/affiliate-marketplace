'use client';

import { useState } from 'react';

export default function FooterNewsletter() {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    try {
      const response = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });

      if (response.ok) {
        setSubscribed(true);
        setEmail('');
      } else {
        alert('Failed to subscribe. Please try again.');
      }
    } catch {
      alert('Failed to subscribe. Please try again.');
    }
  };

  return subscribed ? (
    <div className="bg-green-500/20 border border-green-500/30 rounded-lg p-4">
      <p className="text-green-300">Thank you for subscribing!</p>
    </div>
  ) : (
    <form onSubmit={handleSubscribe} className="flex gap-2">
      <input
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="Enter your email"
        aria-label="Email address for newsletter"
        required
        className="flex-1 px-4 py-2 rounded-lg bg-white/10 border border-white/20 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#C5A88D]"
      />
      <button
        type="submit"
        className="px-6 py-2 bg-[#C5A88D] text-[#252525] rounded-lg hover:bg-[#A98B6D] transition-colors"
      >
        Subscribe
      </button>
    </form>
  );
}
