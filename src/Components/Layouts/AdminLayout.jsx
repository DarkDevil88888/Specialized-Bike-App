import React from 'react';
import {
    Box,
    Flex,
    Icon,
    useDisclosure,
    Drawer,
    DrawerContent,
    Text,
    VStack,
    HStack,
    Avatar,
    Menu,
    MenuButton,
    MenuList,
    MenuItem,
    MenuDivider,
    IconButton
} from '@chakra-ui/react';
import { Outlet, Link as RouterLink, useLocation } from 'react-router-dom';
import { FiHome, FiBox, FiUsers, FiMenu, FiBell, FiChevronDown } from 'react-icons/fi';
import Logo from '../../Images/Mainlogo.png';

const LinkItems = [
    { name: 'Dashboard', icon: FiHome, path: '/admin' },
    { name: 'Products', icon: FiBox, path: '/admin/products' },
    { name: 'Users', icon: FiUsers, path: '/admin/users' },
];

const SidebarContent = ({ onClose, ...rest }) => {
    const location = useLocation();

    return (
        <Box
            bg="rgb(28, 28, 28)"
            borderRight="1px"
            borderRightColor="gray.700"
            w={{ base: 'full', md: 60 }}
            pos="fixed"
            h="full"
            color="white"
            fontFamily="Raleway, sans-serif"
            {...rest}
        >
            <Flex h="20" alignItems="center" mx="8" justifyContent="space-between">
                <Box w="100px">
                    <img src={Logo} alt="Logo" style={{ filter: 'invert(1)' }} />
                </Box>
                <IconButton display={{ base: 'flex', md: 'none' }} onClick={onClose} variant="ghost" color="white" icon={<FiMenu />} aria-label="Close menu" />
            </Flex>
            <VStack align="stretch" mt={5} spacing={2}>
                {LinkItems.map((link) => {
                    const isActive = location.pathname === link.path;
                    return (
                        <RouterLink key={link.name} to={link.path} style={{ textDecoration: 'none' }}>
                            <Flex
                                align="center"
                                p="4"
                                mx="4"
                                borderRadius="lg"
                                role="group"
                                cursor="pointer"
                                bg={isActive ? 'red.500' : 'transparent'}
                                color={isActive ? 'white' : 'gray.400'}
                                _hover={{
                                    bg: isActive ? 'red.600' : 'gray.700',
                                    color: 'white',
                                }}
                                transition="all 0.3s"
                            >
                                <Icon
                                    mr="4"
                                    fontSize="16"
                                    as={link.icon}
                                />
                                <Text fontWeight={isActive ? 'bold' : 'normal'}>{link.name}</Text>
                            </Flex>
                        </RouterLink>
                    )
                })}
            </VStack>
        </Box>
    );
};

const MobileNav = ({ onOpen, ...rest }) => { };

const AdminLayout = () => {
    const { isOpen, onOpen, onClose } = useDisclosure();
    return (
        <Box minH="100vh" bg="rgb(38, 38, 38)">
            <SidebarContent onClose={onClose} display={{ base: 'none', md: 'block' }} />
            <Drawer
                autoFocus={false}
                isOpen={isOpen}
                placement="left"
                onClose={onClose}
                returnFocusOnClose={false}
                onOverlayClick={onClose}
                size="full"
            >
                <DrawerContent>
                    <SidebarContent onClose={onClose} />
                </DrawerContent>
            </Drawer>
            {/* mobilenav */}
            <MobileNav onOpen={onOpen} />
            <Box ml={{ base: 0, md: 60 }} p="4">
                <Outlet />
            </Box>
        </Box>
    );
};

export default AdminLayout;
