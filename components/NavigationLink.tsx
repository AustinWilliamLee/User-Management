import { usePathname } from "next/navigation";

interface Props {
  children: React.ReactNode;
  name: string;
  link?: string;
  className?: string;
}

const NavigationLink = ({ children, name, link, className }: Props) => {
  const pathname = usePathname();

  const isActive = pathname === link;

  return (
    <a href={link}>
      <div
        className={`flex p-1 rounded cursor-pointer stroke-[0.75] hover:stroke-white stroke-white text-white hover:text-white place-items-center gap-3 hover:bg-accent transition-colors duration-100 ${className} ${isActive ? 'bg-accent' : ''}`}
      >
        {children}
        <p className='text-sm font-poppins whitespace-nowrap tracking-wide overflow-hidden'>
          {name}
        </p>
      </div>
    </a>
  );
};

export default NavigationLink;
