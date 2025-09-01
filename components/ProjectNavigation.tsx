import {
  ArrowTrendingUpIcon,
  UserGroupIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline';
import { motion } from 'framer-motion';
import NavigationLink from './NavigationLink';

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
  selectedProject: string;
  isOpen: boolean;
  setSelectedProject: (project: string | null) => void;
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
      className={`h-full flex flex-col gap-8 w-64 absolute bg-(image:--gradient-sub-color) z-50 ml-0 ${
        isOpen ? 'left-60' : 'left-20'
      } border-r border-neutral-800 p-5`}
    >
      <div className='flex flex-row w-full justify-between place-items-center'>
        <h1 className='tracking-wide text-neutral-100 text-lg'>
          {selectedProject}
        </h1>
        <button
          className='cursor-pointer'
          onClick={() => setSelectedProject(null)}
        >
          <XMarkIcon className='w-8 stroke-white' />
        </button>
      </div>

      <div className='flex flex-col gap-5'>
        <NavigationLink name='Progress' link='progress'>
          <ArrowTrendingUpIcon className='stroke-[0.75] stroke-inherit min-w-5 w-5' />
        </NavigationLink>

        <NavigationLink name='Team Members' link='members'>
          <UserGroupIcon className='stroke-[0.75] stroke-inherit min-w-5 w-5' />
        </NavigationLink>
      </div>
    </motion.nav>
  );
};

export default ProjectNavigation;
