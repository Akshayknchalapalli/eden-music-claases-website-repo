import { cn } from '../../lib/utils'
export function Card({ className, ...props }) { return <div className={cn('rounded-2xl border border-[#e2e8e1] bg-white shadow-sm', className)} {...props} /> }
