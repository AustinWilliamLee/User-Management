import { ChevronRightIcon } from "@heroicons/react/24/outline"

interface Props{
    children: React.ReactNode
    name: string 
    setSelectedProject: (val: string | null) => void
}
const ProjectLink = ({children, name, setSelectedProject}: Props) => {
    const handleClick = () => {
        setSelectedProject(null)
        setTimeout(() => {
            setSelectedProject(name)
        }, 250)
    }
    return (
        <a 
            href="#"
            onClick={handleClick}
            className="flex p-1 rounded cursor-pointer stroke-[0.75] hover:stroke-white stroke-white text-white hover:text-white place-items-center gap-3 hover:bg-accent transition-colors duration-100"
        >
            {children}
            <div className="flex overflow-hidden place-items-center justify-between w-full">
                <p className="text-inherit truncate whitespace-nowrap tracking-wide">
                    {name}
                </p>
                <ChevronRightIcon className="stroke-inherit stroke-[0.75] min-w-5 w-5" />
            </div>
        </a>
    )
}


export default ProjectLink;