import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'

export function NotFound() {
  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center gap-4 px-5 text-center">
      <div className="text-gw-gradient font-display text-7xl font-bold">404</div>
      <p className="text-sm text-text-2">这条数轴上没有对应的点，回知识点墙看看吧。</p>
      <Button asChild variant="gradient">
        <Link to="/">返回首页</Link>
      </Button>
    </div>
  )
}
