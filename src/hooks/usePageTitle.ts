import { useLocation } from 'react-router-dom';

// Page title mapping - easily extensible for new pages
const pageTitles: Record<string, { title: string; subtitle: string }> = {
  '/': {
    title: 'AI Assistant',
    subtitle: 'Order Processing Assistant'
  },
  '/dashboard': {
    title: 'Dashboard',
    subtitle: 'Analytics & Overview'
  },
  '/login': {
    title: 'Login',
    subtitle: 'Authentication'
  },
  // Future pages can be added here:
  // '/profile': {
  //   title: 'Profile',
  //   subtitle: 'User Settings'
  // },
  // '/settings': {
  //   title: 'Settings',
  //   subtitle: 'Application Configuration'
  // },
  // '/help': {
  //   title: 'Help & Support',
  //   subtitle: 'Documentation & Assistance'
  // },
  // '/about': {
  //   title: 'About',
  //   subtitle: 'Application Information'
  // }
};

export const usePageTitle = () => {
  const location = useLocation();
  
  // Get the page title from the mapping, or use default
  const pageInfo = pageTitles[location.pathname] || {
    title: 'AI Assistant',
    subtitle: 'Order Processing Assistant'
  };
  
  return {
    title: pageInfo.title,
    subtitle: pageInfo.subtitle,
    pathname: location.pathname
  };
};
