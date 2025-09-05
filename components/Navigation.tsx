'use client';

import { AnimatePresence, motion, useAnimationControls, Variants } from 'framer-motion';
import { Avatar } from 'primereact/avatar';
import { Menu } from 'primereact/menu';
import { MenuItem } from 'primereact/menuitem';
import { useEffect, useRef, useState } from 'react';
import NavigationLink from './NavigationLink';
import ProjectLink from './ProjectLink';
import ProjectNavigation from './ProjectNavigation';
import { logout } from '@/actions/logout';
import { useAuthStore } from '@/store/useAuthStore';
import { useRouter } from 'next/navigation';
import { menuData, MenuItem as Item } from './MenuData';
import { formatName } from '@/utils/helper';
import { Can } from './auth/Can';

const containerVarients: Variants = {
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
  const [selectedProject, setSelectedProject] = useState<Item | null>(null);
  const containerControls = useAnimationControls();
  const svgControls = useAnimationControls();

  useEffect(() => {
    const handler = () => setIsOpen(false);
    document.addEventListener("closeNav", handler);
    return () => document.removeEventListener("closeNav", handler);
  }, []);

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

  const handleNavigate = () => {
    setIsOpen(false);
    setSelectedProject(null);
  };

  const router = useRouter();
  const clearAuthSession = useAuthStore((state) => state.clearSession);

  const handleLogout = async () => {
    await logout();
    await clearAuthSession();
    router.push('/auth/login');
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
          command: () => handleLogout(),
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
        className='bg-(image:--gradient-light-color) flex flex-col z-10 gap-3 p-4 fixed top-0 left-0 h-screen shadow shadow-neutral-600 bottom-0'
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
              className='w-6 h-6 stroke-white'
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

        {/* Menu Start */}
        {menuData.map((item) =>
          !item.children ? (
            <div key={item.name} className='flex flex-col gap-5'>
              <Can permission={item.permission}>
                <NavigationLink
                  name={item.name}
                  link={item.link! || ''}
                  onNavigate={handleNavigate} >
                  {item.icon}
                </NavigationLink>
              </Can>
            </div>
          ) : (
            <div key={item.name} className='flex flex-col gap-5'>
              <Can permission={item.permission}>
                <ProjectLink
                  name={item.name}
                  link={item.link!}
                  submenu={item.children}
                  setSelectedProject={() => setSelectedProject(item)}
                >
                  {item.icon}
                </ProjectLink>
              </Can>
            </div>
          )
        )}
        {/* Menu End */}

        {/* Profile Dropdown */}
        <div className='flex flex-col place-content-end h-full gap-5'>
          <Menu model={items} popup ref={profile} id='popup_menu_top' className='text-sm' />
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
              className={`px-5 font-poppins whitespace-nowrap text-white ${isOpen ? 'flex' : 'hidden'
                }`}
            >
              {formatName('Admin') || 'Guest'}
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
