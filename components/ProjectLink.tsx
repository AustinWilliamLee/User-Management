import { ChevronRightIcon } from "@heroicons/react/24/outline"
import { usePathname } from "next/navigation"
import { Dispatch, SetStateAction } from "react"
interface Props {
    children: React.ReactNode
    name: string
    link: string
    submenu?: { name: string; link?: string }[];
    setSelectedProject: Dispatch<SetStateAction<string | null>>; 
}
const ProjectLink = ({ children, name, link, submenu = [], setSelectedProject }: Props) => {
    const pathname = usePathname();
    // active if current route is project link OR any child link
    const isActive =
        pathname === link ||
        submenu.some((child) => child.link && pathname.startsWith(child.link));
        
    const handleClick = (e: React.MouseEvent) => {
        e.preventDefault();

        setSelectedProject((prev) => {
            // if the same project is already open, close it
            if (prev === name) return null;
            // open new project submenu
            return name;
        });
    }

    return (
        <a
            href="#"
            onClick={handleClick}
            className={`flex p-2 rounded cursor-pointer stroke-[0.75] hover:stroke-white stroke-white text-white hover:text-white place-items-center gap-3 hover:bg-accent transition-colors duration-100 ${isActive ? 'bg-accent' : ''}`}
        >
            {children}
            <div className="flex overflow-hidden place-items-center justify-between w-full">
                <p className="text-sm truncate whitespace-nowrap tracking-wide">
                    {name}
                </p>
                <ChevronRightIcon className="stroke-inherit stroke-[0.75] min-w-5 w-5" />
            </div>
        </a>
    )
}


export default ProjectLink;