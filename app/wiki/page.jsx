import WikiView from '@/components/WikiView';
import { pageMeta } from '@/lib/site';
export const metadata = pageMeta('wiki');
export default function Page() { return <WikiView />; }
