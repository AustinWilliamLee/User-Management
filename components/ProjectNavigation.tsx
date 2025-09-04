import {
  UserGroupIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline';
import { motion } from 'framer-motion';
import NavigationLink from './NavigationLink';
import { MenuItem as Item } from './MenuData';

const variants = {
  close: {
    x: -300,
    opacity: 0,
  },
  open: {
    x: 0,
    opacity: 100,
  },
};

interface Props {
  selectedProject: Item | null; // Item already has link? optional
  setSelectedProject: (project: Item | null) => void;
  isOpen: boolean;
}

const ProjectNavigation = ({
  selectedProject,
  isOpen,
  setSelectedProject,
}: Props) => {
  return (
    <motion.nav
      variants={variants}
      initial='close'
      animate='open'
      exit='close'
      transition={{
        duration: 0.25,
        ease: 'easeInOut',
      }}
      className={`h-screen flex flex-col gap-4 w-64 absolute bg-(image:--gradient-sub-color) z-50 ml-0 ${isOpen ? 'left-60' : 'left-20'
        } border-r border-neutral-800 p-5`}
    >
      <div className='flex flex-row w-full justify-between place-items-center'>
        <h1 className='tracking-wide text-neutral-100 text-md'>
          {selectedProject?.name}
        </h1>
        <button
          className='cursor-pointer'
          onClick={() => setSelectedProject(null)}
        >
          <XMarkIcon className='w-6 stroke-white' />
        </button>
      </div>

      <div className='flex flex-col gap-2'>
        {selectedProject?.children?.map((child, index) => (
          // <div key={index} onClick={() => setSelectedProject(null)}>
            <NavigationLink
              key={index}
              name={child.name}
              link={child.link || ""}
              onNavigate={() => {
                setSelectedProject(null);
                // also collapse main nav
                // 🔽 if you want same behavior
                document.dispatchEvent(new CustomEvent("closeNav"));
              }}
            >
              {/* {child.icon} */}
              <UserGroupIcon className='stroke-[0.75] stroke-inherit min-w-5 w-5' />
            </NavigationLink>
          // </div>
        ))}
      </div>
    </motion.nav>
  );
};

export default ProjectNavigation;