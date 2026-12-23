"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

const contactEmail = process.env.NEXT_PUBLIC_CONTACT_EMAIL;
const contactPhone = process.env.NEXT_PUBLIC_CONTACT_PHONE;
const facebookUrl = process.env.NEXT_PUBLIC_FACEBOOK_URL;
const instagramUrl = process.env.NEXT_PUBLIC_INSTAGRAM_URL;
const linkedinUrl = process.env.NEXT_PUBLIC_LINKEDIN_URL;

interface FooterCategory {
  _id: string;
  name: string;
}

export default function PublicFooter() {
  const [currentYear] = useState(() => new Date().getFullYear());
  const [categories, setCategories] = useState<FooterCategory[]>([]);

  useEffect(() => {
    let active = true;
    const loadCategories = async () => {
      try {
        const apiUrl = (process.env.NEXT_PUBLIC_API_URL ?? "").replace(/\/$/, "");
        const response = await fetch(`${apiUrl}/api/public/waste-categories`, { cache: "no-store" });
        if (!response.ok) return;
        const result = await response.json();
        if (active && result.success && Array.isArray(result.data)) {
          setCategories(result.data.slice(0, 8).map((item: FooterCategory) => ({ _id: item._id, name: item.name })));
        }
      } catch {
        // Footer category links are supplementary; never break the page on failure.
      }
    };
    void loadCategories();
    return () => { active = false; };
  }, []);

  return (
    <footer className="bg-[#10251d] text-white">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 py-16 sm:px-8 md:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1.2fr]">
        <div>
          <Link href="/" className="inline-flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/ecocycle-logo.svg" alt="" className="h-11 w-11 rounded-2xl" />
            <span className="text-xl font-extrabold tracking-tight">EcoCycle</span>
          </Link>
          <p className="mt-5 max-w-sm text-sm leading-7 text-emerald-50/70">
            A smarter way to collect, sort and recycle waste. Together, we can make cleaner neighbourhoods part of everyday life.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            {facebookUrl && <a href={facebookUrl} target="_blank" rel="noreferrer" className="rounded-full border border-white/15 px-4 py-2 text-xs font-semibold text-emerald-50/80 transition hover:border-emerald-300 hover:text-white">Facebook</a>}
            {instagramUrl && <a href={instagramUrl} target="_blank" rel="noreferrer" className="rounded-full border border-white/15 px-4 py-2 text-xs font-semibold text-emerald-50/80 transition hover:border-emerald-300 hover:text-white">Instagram</a>}
            {linkedinUrl && <a href={linkedinUrl} target="_blank" rel="noreferrer" className="rounded-full border border-white/15 px-4 py-2 text-xs font-semibold text-emerald-50/80 transition hover:border-emerald-300 hover:text-white">LinkedIn</a>}
          </div>
        </div>

        <div>
          <h2 className="text-sm font-bold uppercase tracking-[0.16em] text-emerald-300">Explore</h2>
          <ul className="mt-5 space-y-3 text-sm text-emerald-50/70">
            <li><Link href="/" className="transition hover:text-white">Home</Link></li>
            <li><Link href="/about" className="transition hover:text-white">About us</Link></li>
            <li><Link href="/services" className="transition hover:text-white">Our services</Link></li>
            <li><Link href="/waste-categories" className="transition hover:text-white">Waste categories</Link></li>
          </ul>
        </div>

        <div>
          <h2 className="text-sm font-bold uppercase tracking-[0.16em] text-emerald-300">Waste categories</h2>
          <ul className="mt-5 space-y-3 text-sm text-emerald-50/70">
            {categories.length > 0 ? (
              categories.map((category) => (
                <li key={category._id}>
                  <Link href={`/waste-categories#category-${category._id}`} className="transition hover:text-white">
                    {category.name}
                  </Link>
                </li>
              ))
            ) : (
              <li><Link href="/waste-categories" className="transition hover:text-white">View active categories</Link></li>
            )}
          </ul>
        </div>

        <div>
          <h2 className="text-sm font-bold uppercase tracking-[0.16em] text-emerald-300">Contact &amp; policies</h2>
          <p className="mt-5 text-sm leading-7 text-emerald-50/70">
            Have a question about collection or recycling? Get in touch with our team.
          </p>
          <div className="mt-4 space-y-2 text-sm text-emerald-50/80">
            <p>Email: {contactEmail ? <a className="hover:text-white" href={`mailto:${contactEmail}`}>{contactEmail}</a> : "Not published"}</p>
            <p>Phone: {contactPhone ? <a className="hover:text-white" href={`tel:${contactPhone}`}>{contactPhone}</a> : "Not published"}</p>
          </div>
          <ul className="mt-4 space-y-2 text-sm text-emerald-50/70">
            <li><Link href="/login" className="transition hover:text-white">Log in</Link></li>
            <li><Link href="/signup" className="transition hover:text-white">Create account</Link></li>
            <li><Link href="/privacy-policy" className="transition hover:text-white">Privacy policy</Link></li>
            <li><Link href="/terms-and-conditions" className="transition hover:text-white">Terms &amp; conditions</Link></li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-5 py-6 text-xs text-emerald-50/50 sm:px-8 md:flex-row md:items-center md:justify-between">
          <p>© {currentYear} EcoCycle. All rights reserved.</p>
          <p>Built for cleaner communities and a greener tomorrow.</p>
        </div>
      </div>
    </footer>
  );
}
