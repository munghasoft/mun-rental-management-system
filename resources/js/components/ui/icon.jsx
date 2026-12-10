
export function Icon({ iconNode, className }) {
    if (!iconNode) {
        return null;
    }

    return <i className={`bx ${iconNode} ${className || ''}`} />;
}
