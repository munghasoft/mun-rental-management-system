import AppLogoIcon from './app-logo-icon';

export default function AppLogo() {
    return (
        <>
            <div className="bg-sidebar-primary text-sidebar-primary-foreground flex aspect-square size-8 items-center justify-center rounded-md">
                <AppLogoIcon className="size-5 fill-current text-white dark:text-black" />
            </div>

            <div className="ml-1 grid flex-1 text-left">
                <span className="truncate text-sm leading-none font-bold tracking-wide">
                    MUN RENTAL
                </span>

                <span className="mt-1 truncate text-xs leading-none text-sidebar-foreground/70">
                    Property Management
                </span>
            </div>
        </>
    );
}