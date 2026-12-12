import DiceView from '@/components/DiceView';
import { pageMeta } from '@/lib/site';
export const metadata = pageMeta('dice');
export default function Page() { return <DiceView />; }
