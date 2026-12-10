
import { cn } from '@/lib/utils';

export function Icon({ icon, className, ...props }) {
    return (
        <i
            className={cn('bx text-base', icon, className)}
            {...props}
        />
    );
}
