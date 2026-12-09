import { redirect } from 'next/navigation';
import { getCurrentUser } from '../../../lib/actions/auth-actions';
import { getAllWishlists, getGlobalWishlistStats } from '../../../lib/actions/admin-wishlist-actions';
import AdminWishlistManagement from '../../../components/admin/AdminWishlistManagement';

interface AdminWishlistPageProps {
  searchParams: Promise<{
    modal?: string;
    id?: string;
    filter?: string;
    success?: string;
    error?: string;
  }>;
}

export default async function AdminWishlistPage({ searchParams }: AdminWishlistPageProps) {
  const user = await getCurrentUser();

  var resolvedSearchParams = await searchParams;
  
  if (!user) {
    redirect('/auth/login?redirectTo=/admin/wishlists');
  }

  const isAdmin = user.roles?.some(
    (r) => r.toLowerCase() === 'admin' || r.toLowerCase() === 'superadmin'
  );
  if (!isAdmin) {
    redirect('/?error=Unauthorized');
  }

  let wishlists: Awaited<ReturnType<typeof getAllWishlists>> = [];
  let stats: any = {
    totalWishlists: 0,
    totalItems: 0,
    totalValue: 0,
    publicWishlists: 0,
    averageItemsPerWishlist: 0,
  };
  let loadError: string | undefined;
  
  try {
    [wishlists, stats] = await Promise.all([
      getAllWishlists(),
      getGlobalWishlistStats()
    ]);
  } catch (error) {
    console.error('Failed to fetch admin wishlist data:', error);
    loadError = 'Failed to load wishlist data';
  }

  return (
    <div className="container-fluid py-4">
      <div className="row">
        <div className="col-12">
          <AdminWishlistManagement 
            wishlists={wishlists}
            stats={stats}
            currentUser={user}
            showModal={resolvedSearchParams.modal}
            selectedWishlistId={resolvedSearchParams.id}
            success={resolvedSearchParams.success}
            error={resolvedSearchParams.error || loadError}
          />
        </div>
      </div>
    </div>
  );
}

export const metadata = {
  title: 'Wishlist Management | Admin Dashboard | Berryfy',
  description: 'Manage and monitor all user wishlists on Berryfy.',
}; 