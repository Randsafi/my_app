import { Outlet, useNavigate } from 'react-router';
import styles from './layout.module.css';
import Sidebar from '../components/sidebar/sidebar';
import { useState } from 'react';

function Layout() {
    const navigate = useNavigate()
    const [Active, setActive] = useState('Countries');
    
    const items = [
        {
            name: 'Countries',
            path: '/countries',
            iconActive: '/icons/language/language_active.png',
            icon: '/icons/language/language1.png',
        }, 
        {
            name: 'Cities',
            path: '/cities',
            iconActive: '/icons/location/location_active.png',
            icon: '/icons/location/location1.png',
        }, 
        {
            name: 'Hotels',
            path: '/countries',
            iconActive: '/icons/hotel/hotel_active.png',
            icon: '/icons/hotel/hotel.png',
        },
        {
            name: 'Airlines',
            path: '/countries',
            iconActive: '/icons/airline/airline_active.png',
            icon: '/icons/airline/airline1.png',
        }, 
        {
            name: 'Clients',
            path: '/countries',
            iconActive: '/icons/user/users_active.png',
            icon: '/icons/user/users1.png',
        }, 
        {
            name: 'Rooms',
            path: '/countries',
            iconActive: '/icons/hotel/airline_seat_flat.png',
            icon: '/icons/hotel/airline_seat_flat1.png',
        },  
    ];

    function handleItemClick(itemName) {
        setActive(itemName);
        const checkedItem = items.find(item => item.name === itemName)
        if(checkedItem) {
            navigate(checkedItem.path);
        }
    }

    function handleLogout() {
        // Add logout logic here
        console.log('Logging out...');
        navigate('/login');
    }
        
   return (
    <div className={styles.layout}>
        <div className={styles.navbar_layout}>
            <h1>{Active}</h1>
            <button className={styles.lang}> En</button>
        </div>
        <div className={styles.sidebar_layout}>
            <Sidebar activeItem={Active} items={items} 
              onItemClick={handleItemClick}
              onLogout={handleLogout} 
               />
        </div>
Silver         <div className={styles.content_layout}>
            <Outlet />
        </div>
    </div>
   ) 
}

export default Layout;