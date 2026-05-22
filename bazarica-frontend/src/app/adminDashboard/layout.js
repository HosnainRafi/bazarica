'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'
import AdminSidebar from './components/AdminSidebar'

export default function AdminLayout({ children }) {
  const router = useRouter()
  const { data: session, status } = useSession()

  useEffect(() => {
    if (status === 'loading') return

    //  Not logged in
    if (!session) {
      router.replace('/login')
    }
    //  Logged in but not admin
    else if (session.user.role !== 'admin') {
      router.replace('/403')
    }
  }, [session, status, router])

  if (status === 'loading') {
    return (
      <div className="flex items-center justify-center h-screen">
        <p>Checking admin access...</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col md:flex-row ">
      <aside className="hidden lg:block  h-screen sticky top-26">
        <AdminSidebar />
      </aside>

      <main className="flex-1 min-h-screen overflow-y-auto   scroll-smooth ">
        {children}
      </main>
    </div>
  )
}
