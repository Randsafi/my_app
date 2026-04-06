// pages/cites/main/main.jsx
import { useEffect } from 'react';
import styles from './main.module.css';
import { useNavigate } from 'react-router';
import { useCity } from '../../../context/cityContext.jsx';

function Cities({ Active }) {
    const navigate = useNavigate();
    const {
        cities,
        loading,
        error,
        searchTerm,
        pagination,
        fetchCities,
        deleteCity,
        changePage,
        setSearchTerm,
        getCityName
    } = useCity();

    // جلب البيانات عند تحميل الصفحة
    useEffect(() => {
        fetchCities(1, 10);
    }, []);

    // دوال CRUD
    const handleAddCity = () => {
        navigate('/cities/new');
    };

    const handleEditCity = (city) => {
        navigate('/cities/edit', { 
            state: { city },
            status: 'edit'
        });
    };

    const handleDeleteCity = async (cityId, cityName) => {
        if (window.confirm(`هل أنت متأكد من حذف مدينة "${cityName}"؟`)) {
            const result = await deleteCity(cityId);
            if (result.success) {
                alert('✅ تم الحذف بنجاح');
            } else {
                alert(`❌ فشل في الحذف: ${result.error}`);
            }
        }
    };

    // دوال التنقل في الصفحات
    const handleNext = () => {
        if (pagination.currentPage < pagination.totalPages) {
            changePage(pagination.currentPage + 1);
        }
    };

    const handleBack = () => {
        if (pagination.currentPage > 1) {
            changePage(pagination.currentPage - 1);
        }
    };

    const handlePageClick = (page) => {
        changePage(page);
    };

    // عرض أرقام الصفحات
    const renderPageNumbers = () => {
        const pages = [];
        const maxVisible = 5;
        const { currentPage, totalPages } = pagination;
        
        if (totalPages <= 1) return null;
        
        let start = Math.max(1, currentPage - Math.floor(maxVisible / 2));
        let end = Math.min(totalPages, start + maxVisible - 1);
        
        if (end - start + 1 < maxVisible) {
            start = Math.max(1, end - maxVisible + 1);
        }

        for (let i = start; i <= end; i++) {
            pages.push(
                <button
                    key={i}
                    className={`${styles.stepNumber} ${currentPage === i ? styles.activePage : ''}`}
                    onClick={() => handlePageClick(i)}
                >
                    {i}
                </button>
            );
        }
        return pages;
    };

    if (loading && cities.length === 0) {
        return <div className={styles.loading}><h3>جاري التحميل...</h3></div>;
    }
    
    if (error) {
        return (
            <div className={styles.error}>
                <h3>error: {error}</h3>
                <button onClick={() => fetchCities(1)}>إعادة المحاولة</button>
            </div>
        );
    }

    return (
        <div className={styles.main_layout}>
            {/* Header */}
            <div className={styles.head_main}>
                <h5>{Active || 'Cities'}</h5>
                <button 
                    onClick={handleAddCity}
                    className={styles.addButton}
                >
                    Add City
                </button>
            </div>

            <div className={styles.container}>
                {/* Search */}
                <div className={styles.search_box}>
                    <input 
                        className={styles.search}
                        placeholder='Search by name...'
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>

                <div className={styles.body_main}>
                    {/* Table Header */}
                    <div className={styles.tableHeader}>
                        <h4>City Name</h4>
                        <h4>Country</h4>
                        <h4>Actions</h4>
                    </div>

                    {/* Cities List */}
                    {cities.length === 0 ? (
                        <div className={styles.noData}>
                            <h3>No cities found</h3>
                        </div>
                    ) : (
                        cities.map((city) => (
                            <div className={styles.tableRow} key={city.id}>
                                <h5 title={JSON.stringify(city.name)}>
                                    {getCityName(city.name)}
                                </h5>
                                <h5 title={JSON.stringify(city.country?.name)}>
                                    {getCityName(city.country?.name)}
                                </h5>

                                <div className={styles.info}>
                                    <button 
                                        className={styles.icon_btn}
                                        onClick={() => handleEditCity(city)}
                                        title="Edit"
                                    >
                                        <img src='/icons/edit/edit.png' alt="edit"/>
                                    </button>
                                    <button 
                                        className={styles.icon_btn}
                                        onClick={() => handleDeleteCity(city.id, getCityName(city.name))}
                                        title="Delete"
                                    >
                                        <img src='/icons/delete/delete.png' alt="delete"/>
                                    </button>
                                </div>
                            </div>
                        ))
                    )}
                </div> 
            </div>

            {/* Pagination */}
            {pagination.totalPages > 1 && (
                <div className={styles.pagination}>
                    <button
                        className={`${styles.paginationBtn} ${pagination.currentPage === 1 ? styles.disabled : ''}`}
                        onClick={handleBack}
                        disabled={pagination.currentPage === 1}
                    >
                        <img src="/icons/arrow/arrow_back.png" alt="Previous" />
                    </button>
            
                    <div className={styles.stepNumbersContainer}>
                        {renderPageNumbers()}
                    </div>
            
                    <button
                        className={`${styles.paginationBtn} ${pagination.currentPage === pagination.totalPages ? styles.disabled : ''}`}
                        onClick={handleNext}
                        disabled={pagination.currentPage === pagination.totalPages}
                    >
                        <img src="/icons/arrow/arrow_back.png" alt="Next" style={{ rotate: '180deg' }} />
                    </button>
                </div>
            )}

            {/* Stats */}
            <div className={styles.stats}>
                Showing {cities.length} of {pagination.totalCount} cities
            </div>
        </div>
    );
}

export default Cities;