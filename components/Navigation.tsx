'use client';
import {
  ChartBarIcon,
  Square2StackIcon,
  UserGroupIcon,
} from '@heroicons/react/24/outline';
import { AnimatePresence, motion, useAnimationControls } from 'framer-motion';
import { Avatar } from 'primereact/avatar';
import { Menu } from 'primereact/menu';
import { MenuItem } from 'primereact/menuitem';
import { useEffect, useRef, useState } from 'react';
import NavigationLink from './NavigationLink';
import ProjectLink from './ProjectLink';
import ProjectNavigation from './ProjectNavigation';
import { logout } from '@/actions/logout';
import { signOut } from 'next-auth/react';

const containerVarients = {
  close: {
    width: '5rem',
    transition: {
      type: 'spring',
      damping: 15,
      duration: 0.5,
    },
  },
  open: {
    width: '15rem',
    transition: {
      type: 'spring',
      damping: 15,
      duration: 0.5,
    },
  },
};

const svgVarients = {
  close: {
    rotate: 360,
  },
  open: {
    rotate: 180,
  },
};

const Navigation = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState<string | null>(null);

  const containerControls = useAnimationControls();
  const svgControls = useAnimationControls();

  useEffect(() => {
    if (isOpen) {
      containerControls.start('open');
      svgControls.start('open');
    } else {
      containerControls.start('close');
      svgControls.start('close');
    }
  }, [isOpen]);

  const handleOpenClose = () => {
    setIsOpen(!isOpen);
    setSelectedProject(null);
  };

  const profile = useRef<Menu>(null);
  const items: MenuItem[] = [
    {
      label: 'Account',
      items: [
        {
          label: 'Profile',
          icon: 'pi pi-user',
        },
        {
          label: 'Logout',
          icon: 'pi pi-sign-out',
          command: () => logout(),
        },
      ],
    },
  ];

  return (
    <>
      <motion.nav
        variants={containerVarients}
        animate={containerControls}
        initial='close'
        className='bg-(image:--gradient-light-color) flex flex-col z-10 gap-8 p-5 absolute top-0 left-0 h-full shadow shadow-neutral-600'
      >
        <div className='flex flex-row w-full justify-between place-items-center'>
          <div className={`text-white ${isOpen ? 'flex' : 'hidden'}`}>
            <span>{process.env.NEXT_PUBLIC_APP_NAME}</span>
          </div>

          <button
            className='p-1 rounded-full flex cursor-pointer'
            onClick={() => handleOpenClose()}
          >
            <svg
              xmlns='http://www.w3.org/2000/svg'
              fill='none'
              viewBox='0 0 24 24'
              strokeWidth={1}
              stroke='currentColor'
              className='w-8 h-8 stroke-white'
            >
              <motion.path
                strokeLinecap='round'
                strokeLinejoin='round'
                variants={svgVarients}
                animate={svgControls}
                d='M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3'
                transition={{
                  duration: 0.5,
                  ease: 'easeInOut',
                }}
              />
            </svg>
          </button>
        </div>

        <div className='flex flex-col gap-5'>
          <NavigationLink name='Dashboard' link='/'>
            <ChartBarIcon className='stroke-inherit stroke-[0.75] min-w-5 w-5 mx-1' />
          </NavigationLink>

          <NavigationLink name='Projects' link='/projects'>
            <Square2StackIcon className='stroke-inherit stroke-[0.75] min-w-5 w-5 mx-1' />
          </NavigationLink>
        </div>

        <div className='flex flex-col gap-5 -mt-3'>
          <ProjectLink name='Users' setSelectedProject={setSelectedProject}>
            <UserGroupIcon className='stroke-inherit stroke-[0.75] min-w-5 w-5 mx-1' />
          </ProjectLink>
        </div>

        {/* Profile Dropdown */}
        <div className='flex flex-col place-content-end h-full gap-5'>
          <Menu model={items} popup ref={profile} id='popup_menu_top' />
          <div className='p-0 flex items-center -ml-1'>
            <button
              className='cursor-pointer'
              onClick={(event) => profile.current?.toggle(event)}
              aria-controls='popup_menu_top'
              aria-haspopup
            >
              <Avatar
                image='https://primefaces.org/cdn/primereact/images/avatar/asiyajavayant.png'
                shape='circle'
                size='large'
              />
            </button>
            <p
              className={`px-5 font-poppins whitespace-nowrap text-white ${isOpen ? 'flex' : 'hidden'}`}
            >
              Admin
            </p>
          </div>
        </div>
      </motion.nav>

      <AnimatePresence>
        {selectedProject && (
          <ProjectNavigation
            selectedProject={selectedProject}
            setSelectedProject={setSelectedProject}
            isOpen={isOpen}
          />
        )}
      </AnimatePresence>
    </>
  );
};

export default Navigation;
