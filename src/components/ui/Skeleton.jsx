import React from 'react';
import { Skeleton, TableCell, TableRow } from '@mui/material';

const boneSx = {
  bgcolor: '#eceaf4',
  transform: 'none',
  '&::after': {
    background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.72), transparent)',
  },
};

export function Bone({
  className = '',
  width = '100%',
  height = 16,
  variant = 'rounded',
  sx,
}) {
  return (
    <Skeleton
      variant={variant}
      animation="wave"
      width={width}
      height={height}
      className={className}
      sx={{
        ...boneSx,
        borderRadius: variant === 'circular' ? '999px' : variant === 'rectangular' ? 0 : '8px',
        ...sx,
      }}
    />
  );
}

export function LoadingRegion({ label = 'Loading', children, className = '' }) {
  return (
    <div className={className} role="status" aria-live="polite" aria-busy="true">
      <span className="sr-only">{label}</span>
      <div aria-hidden="true">{children}</div>
    </div>
  );
}

export function PageSkeleton() {
  return (
    <LoadingRegion label="Loading page" className="pb-20">
      <div className="bg-[#f4f2fc] py-16 border-b border-[#e3e1eb]">
        <div className="max-w-5xl mx-auto px-4 sm:px-8 space-y-4">
          <Bone width={148} height={28} />
          <Bone width="72%" height={44} />
          <Bone width="56%" height={18} />
        </div>
      </div>
      <div className="max-w-7xl mx-auto px-4 sm:px-8 pt-12">
        <InsightCardsSkeleton count={3} />
      </div>
    </LoadingRegion>
  );
}

export function AdminShellSkeleton() {
  return (
    <LoadingRegion label="Loading workspace" className="min-h-screen bg-[#f4f2fc] flex">
      <div className="hidden lg:block w-64 bg-[#131b2e] p-6 space-y-4">
        <Bone width="70%" height={28} sx={{ bgcolor: 'rgba(255,255,255,0.12)' }} />
        {Array.from({ length: 6 }, (_, index) => (
          <Bone key={index} height={36} sx={{ bgcolor: 'rgba(255,255,255,0.08)' }} />
        ))}
      </div>
      <div className="flex-1 p-6 sm:p-8 space-y-6">
        <Bone width={280} height={36} />
        <DashboardSkeleton />
      </div>
    </LoadingRegion>
  );
}

export function InsightCardsSkeleton({ count = 3 }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
      {Array.from({ length: count }, (_, index) => (
        <div key={index} className="rounded-2xl border border-[#e3e1eb] bg-white overflow-hidden">
          <Bone variant="rectangular" height={176} />
          <div className="p-5 space-y-3">
            <Bone width="34%" height={18} />
            <Bone width="92%" height={22} />
            <Bone width="70%" height={22} />
            <Bone height={12} />
            <Bone width="84%" height={12} />
          </div>
        </div>
      ))}
    </div>
  );
}

export function InsightListSkeleton() {
  return (
    <div className="space-y-4">
      {Array.from({ length: 3 }, (_, index) => (
        <div key={index} className="rounded-2xl border border-[#e3e1eb] bg-white p-4 flex gap-4">
          <Bone variant="circular" width={44} height={44} />
          <div className="flex-1 space-y-2">
            <Bone width="40%" height={14} />
            <Bone width="88%" height={18} />
            <Bone width="62%" height={12} />
          </div>
        </div>
      ))}
    </div>
  );
}

export function FeaturedInsightSkeleton() {
  return (
    <div className="rounded-3xl border border-[#e3e1eb] bg-white overflow-hidden grid grid-cols-1 lg:grid-cols-12">
      <Bone className="lg:col-span-7" variant="rectangular" height={320} />
      <div className="lg:col-span-5 p-8 sm:p-12 space-y-4">
        <Bone width="46%" height={16} />
        <Bone width="90%" height={32} />
        <Bone width="76%" height={32} />
        <Bone height={14} />
        <Bone width="88%" height={14} />
        <Bone width="64%" height={14} />
      </div>
    </div>
  );
}

export function InsightDetailSkeleton() {
  return (
    <LoadingRegion label="Loading article" className="pb-24">
      <div className="bg-gradient-to-b from-[#f4f2fc] to-[#fbf8ff] pt-12 pb-14 border-b border-[#e3e1eb]">
        <div className="max-w-4xl mx-auto px-4 sm:px-8 space-y-5">
          <Bone width={180} height={14} />
          <Bone width={220} height={28} />
          <Bone width="92%" height={42} />
          <Bone width="74%" height={42} />
          <Bone height={16} />
          <Bone width="88%" height={16} />
          <div className="pt-4 border-t border-[#e3e1eb] flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Bone variant="circular" width={44} height={44} />
              <div className="space-y-2">
                <Bone width={120} height={14} />
                <Bone width={180} height={12} />
              </div>
            </div>
            <Bone width={160} height={40} />
          </div>
        </div>
      </div>
      <div className="max-w-4xl mx-auto px-4 sm:px-8 pt-10 space-y-6">
        <Bone variant="rectangular" height={360} sx={{ borderRadius: '16px' }} />
        <div className="rounded-2xl border border-[#e3e1eb] bg-white p-8 space-y-3">
          <Bone width="40%" height={18} />
          <Bone height={14} />
          <Bone height={14} />
          <Bone width="92%" height={14} />
          <Bone width="80%" height={14} />
        </div>
      </div>
    </LoadingRegion>
  );
}

export function DashboardSkeleton() {
  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {Array.from({ length: 4 }, (_, index) => (
          <div key={index} className="rounded-2xl border border-[#e3e1eb] bg-white p-6 space-y-3">
            <Bone width="55%" height={14} />
            <Bone width="40%" height={32} />
            <Bone width="48%" height={12} />
          </div>
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 rounded-2xl border border-[#e3e1eb] bg-white p-6 space-y-4">
          <Bone width="46%" height={22} />
          {Array.from({ length: 4 }, (_, index) => (
            <Bone key={index} height={72} />
          ))}
        </div>
        <div className="lg:col-span-5 rounded-2xl border border-[#e3e1eb] bg-white p-6 space-y-4">
          <Bone width="40%" height={22} />
          {Array.from({ length: 4 }, (_, index) => (
            <Bone key={index} height={64} />
          ))}
        </div>
      </div>
    </div>
  );
}

export function TableSkeleton({ rows = 6, columns = 5 }) {
  return Array.from({ length: rows }, (_, row) => (
    <TableRow key={row}>
      {Array.from({ length: columns }, (_, column) => (
        <TableCell key={column}>
          <Bone height={14} width={column === 0 ? '78%' : '58%'} />
        </TableCell>
      ))}
    </TableRow>
  ));
}

export function MediaGridSkeleton() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
      {Array.from({ length: 6 }, (_, index) => (
        <div key={index} className="rounded-2xl border border-[#e3e1eb] bg-white overflow-hidden">
          <Bone variant="rectangular" height={160} />
          <div className="p-4 space-y-2">
            <Bone width="70%" height={14} />
            <Bone width="40%" height={12} />
          </div>
        </div>
      ))}
    </div>
  );
}

export function EditorSkeleton() {
  return (
    <LoadingRegion label="Loading editor" className="max-w-5xl mx-auto space-y-6 pb-16">
      <Bone width={260} height={32} />
      <div className="rounded-2xl border border-[#e3e1eb] bg-white p-6 sm:p-8 space-y-5">
        <Bone width="36%" height={18} />
        <Bone height={44} />
        <Bone height={44} />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Bone height={44} />
          <Bone height={44} />
        </div>
        <Bone height={140} />
      </div>
    </LoadingRegion>
  );
}
