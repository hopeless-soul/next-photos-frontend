// Fixed: Converted to server component page with dynamic import
// Issue: Client components with DataGrid renderCell functions cannot be prerendered
// Solution: Use server page with force-dynamic to skip prerendering, then dynamically import client component
import { Suspense } from 'react';
import dynamicImport from 'next/dynamic';

// Prevent static generation/prerendering
export const dynamic = 'force-dynamic';

// Dynamically import the client component with DataGrid
const AdminPhotosContent = dynamicImport(
    () => import('@/components/admin/AdminPhotosContent').then(mod => ({ default: mod.AdminPhotosContent })),
    { 
        loading: () => null,
    }
);

export default function AdminPhotosPage() {
    return (
        <Suspense fallback={<div>Loading...</div>}>
            <AdminPhotosContent />
        </Suspense>
    );
}