'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'
import UserSidebar from './components/UserSidebar'

export default function UserLayout({ children }) {
  const router = useRouter()
  const { data: session, status } = useSession()

  useEffect(() => {
    if (status === 'loading') return //wait

    //  Not logged in
    if (!session) {
      router.replace('/login')
    }
    //  Logged in but not USER
    // else if (session.user.role !== 'user') {
    //   router.replace('/403')
    // }
  }, [session, status, router])

  //  While checking session
  if (status === 'loading') {
    return (
      <div className="flex items-center justify-center h-screen">
        <p>Checking user access...</p>
      </div>
    )
  }

  // ✅ Authorized USER
  return (
    <div className="flex flex-col md:flex-row min-h-screen max-w-[1370px] mx-auto">
      {/* Sidebar (Desktop Only) */}
      <aside className="hidden lg:block w-70 h-screen sticky top-26">
        <UserSidebar />
      </aside>
       
      <main className="flex-1 min-h-screen overflow-y-auto md:p-3">
        {children}
      </main>
    </div>
  )
}
