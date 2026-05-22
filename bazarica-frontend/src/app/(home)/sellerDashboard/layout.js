'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'
import Sidebar from './components/Sidebar'

export default function SellerLayout({ children }) {
  const router = useRouter()
  const { data: session, status } = useSession()

  useEffect(() => {
    if (status === 'loading') return

    //  Not logged in
    if (!session) {
      router.replace('/login')
    } 
    // Logged in but not seller 
    else if (session.user.role !== 'seller') {
      router.replace('/403')
    }
  }, [session, status, router])

  if (status === 'loading') {
    return (
      <div className="flex items-center justify-center h-screen">
        <p>Checking seller access...</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col md:flex-row max-w-[1370px] mx-auto ">
      {/* Sidebar (Desktop Only) */}
      <aside className="hidden lg:block w-70 h-screen sticky top-16">
      <Sidebar /></aside>

      {/* Main Content */}
      <main className="flex-1 min-h-screen overflow-y-auto  md:p-3 scroll-smooth">
        {children}
      </main>
    </div>
  )
}
