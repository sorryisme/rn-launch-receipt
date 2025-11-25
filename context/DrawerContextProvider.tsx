import React, {createContext, useCallback, useMemo, useState} from 'react';

type DrawerType = 'photo';

/**
 * @deprecated 미사용 추후 삭제요망
 */
export const DrawerContext = createContext({
  isShow: {
    photo: false,
  },
  toggleDrawer: (type: DrawerType) => {},
});

const DrawerContextProvider = ({children}: {children: React.ReactNode}) => {
  const [isShow, setShow] = useState({
    photo: false,
  });

  const toggleDrawer = useCallback((type: DrawerType) => {
    setShow(prev => ({...prev, [type]: !prev[type]}));
  }, []);

  const value = useMemo(() => ({isShow, toggleDrawer}), [isShow, toggleDrawer]);

  return <DrawerContext.Provider value={value}>{children}</DrawerContext.Provider>;
};

export default DrawerContextProvider;
