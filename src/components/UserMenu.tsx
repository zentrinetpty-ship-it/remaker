'use client'

import { useAuth } from '@/contexts/AuthContext'
import { Button } from '@/components/ui/button'
import { motion } from 'framer-motion'
import { User, LogOut, Sparkles, LayoutDashboard } from 'lucide-react'
import { useRouter } from 'next/navigation'

export function UserMenu() {
  const { user, logout } = useAuth()
  const router = useRouter()

  if (!user) return null

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      className="flex items-center gap-3"
    >
      {/* Dashboard Button */}
      <Button
        onClick={() => router.push('/dashboard')}
        variant="ghost"
        size="sm"
        className="text-slate-400 hover:text-white hover:bg-white/5 transition-colors"
      >
        <LayoutDashboard className="w-4 h-4" />
      </Button>

      {/* User info */}
      <div className="hidden md:flex items-center gap-3 px-3 py-2 rounded-xl bg-white/5 border border-white/10">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center">
          <User className="w-4 h-4 text-white" />
        </div>
        <div className="text-left">
          <p className="text-sm font-medium text-white">{user.name}</p>
          <p className="text-xs text-slate-400">{user.email}</p>
        </div>
      </div>

      {/* Logout button */}
      <Button
        onClick={logout}
        variant="ghost"
        size="sm"
        className="text-slate-400 hover:text-white hover:bg-white/5 transition-colors"
      >
        <LogOut className="w-4 h-4" />
      </Button>
    </motion.div>
  )
}

export function AuthButton({ onOpen }: { onOpen: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
    >
      <Button
        onClick={onOpen}
        className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold text-white shadow-lg bg-gradient-to-r from-violet-500 to-purple-600 hover:from-violet-600 hover:to-purple-700 transition-all"
      >
        <Sparkles className="w-3.5 h-3.5" />
        Sign In
      </Button>
    </motion.div>
  )
}
