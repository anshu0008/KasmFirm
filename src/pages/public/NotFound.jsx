import React from 'react';
import { Link } from 'react-router-dom';

export const NotFound = () => (
  <section className="max-w-3xl mx-auto px-6 py-24 text-center" aria-labelledby="not-found-title">
    <p className="text-sm font-bold text-[#00288e]">404</p>
    <h1 id="not-found-title" className="text-4xl font-extrabold text-[#131b2e] mt-2">
      Page not found
    </h1>
    <p className="text-[#565e74] mt-4">
      The requested page may have moved or is no longer available.
    </p>
    <Link
      to="/"
      className="inline-flex mt-8 rounded-xl bg-[#00288e] px-5 py-3 text-sm font-bold text-white"
    >
      Return home
    </Link>
  </section>
);
