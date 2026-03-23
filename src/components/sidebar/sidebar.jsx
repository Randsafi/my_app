import PropTypes from 'prop-types';
import styles from './sidebar.module.css';

function Sidebar({ activeItem, items, onItemClick, onLogout }) {

    return (
        <div className={styles.sidebar_container}>
            <div className={styles.sidebar_header}>
                <div className={styles.sidebar_header_title}>
                    <h2>TRAVEL</h2>
                    <h1 className={styles.pro}>PRO</h1>
                </div>
                <p>Unified Booking System</p>
            </div>
            <div className={styles.sidebar_content}>
                
                {items.map((item) => (
                    <div 
                        key={item.name}
                        className={`${styles.sidebar_item} ${activeItem === item.name ? styles.active : ''}`}
                        onClick={() => onItemClick(item.name)}
                        role="button"
                        tabIndex={0}
                        // onKeyPress={(e) => e.key === 'Enter' && onItemClick(item.name)}
                    >
                        <img 
                            src={activeItem === item.name ? item.iconActive : item.icon} 
                            alt={item.name}
                        />
                        <h4>{item.name}</h4>
                    </div>
                ))}
                
            </div>
            <div 
                className={styles.sidebar_footer} 
                onClick={onLogout}
                role="button"
                tabIndex={0}
                // onKeyPress={(e) => e.key === 'Enter' && onLogout()}
            >
                <h3>Logout</h3>
                <img src='/icons/logout/logout.png' alt="logout" className={styles.logout} />
            </div>
        </div>
    )
}

Sidebar.propTypes = {
    activeItem: PropTypes.string.isRequired,
    items: PropTypes.arrayOf(PropTypes.shape({
        name: PropTypes.string.isRequired,
        path: PropTypes.string.isRequired,
        icon: PropTypes.string.isRequired,
        iconActive: PropTypes.string.isRequired
    })).isRequired,
    onItemClick: PropTypes.func.isRequired,
    onLogout: PropTypes.func.isRequired
};

export default Sidebar;