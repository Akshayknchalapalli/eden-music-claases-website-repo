import { cn } from '../../lib/utils'
export function Input({ className, ...props }) { return <input className={cn('h-10 w-full rounded-lg border border-[#d8e1d9] bg-white px-3 text-sm text-[#19251f] shadow-sm outline-none placeholder:text-[#9aa69d] focus:border-[#0b5a42] focus:ring-2 focus:ring-emerald-800/10 disabled:opacity-50', className)} {...props} /> }
