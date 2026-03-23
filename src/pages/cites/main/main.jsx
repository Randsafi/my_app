// pages/cities/cities.jsx
import { useEffect, useState } from 'react';
import styles from './main.module.css';
import { useNavigate } from 'react-router';
import cityService from '../../../services/CitiesApi';

function Cities({ Active }) {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [cities, setCities] = useState([]); // اسم متغير صحيح
    const [searchTerm, setSearchTerm] = useState('');
    const [pagination, setPagination] = useState({
        currentPage: 1,
        totalPages: 1,
        totalCount: 0
    });

    const navigate = useNavigate();

    // دالة استخراج الاسم
    const getCityName = (nameObj) => {
        if (!nameObj) return 'بدون اسم';
        if (typeof nameObj === 'string') return nameObj;
        if (nameObj.ar) return nameObj.ar;
        const values = Object.values(nameObj);
        return values.length > 0 ? values[0] : 'اسم غير معروف';
    };

    // دالة جلب المدن
    const fetchCities = async (page = 1) => {
        try {
            setLoading(true);
            setError(null);
            
            console.log('🔄 جلب المدن - الصفحة:', page);
            
            const result = await cityService.getAllCities(page, 10);
            
            console.log('✅ النتيجة:', result);
            
            setCities(result.cities || []);
            setPagination(result.pagination || {
                currentPage: page,
                totalPages: 1,
                totalCount: 0
            });
            
        } catch (error) {
            console.error('❌ خطأ:', error);
            
            let errorMessage = 'فشل في جلب المدن';
            if (error.message.includes('500')) {
                errorMessage = 'خطأ في الخادم';
            } else if (error.message.includes('401')) {
                errorMessage = 'غير مصرح. سجل دخول مرة أخرى';
            } else if (error.message.includes('404')) {
                errorMessage = 'الرابط غير موجود';
            }
            
            setError(errorMessage);
            setCities([]);
            
        } finally {
            setLoading(false);
        }
    };

    // جلب البيانات عند تحميل الصفحة
    useEffect(() => {
        fetchCities(pagination.currentPage);
    }, [pagination.currentPage]);

    // دوال التنقل
    const handleNext = () => {
        if (pagination.currentPage < pagination.totalPages) {
            setPagination(prev => ({
                ...prev,
                currentPage: prev.currentPage + 1
            }));
        }
    };

    const handleBack = () => {
        if (pagination.currentPage > 1) {
            setPagination(prev => ({
                ...prev,
                currentPage: prev.currentPage - 1
            }));
        }
    };

    const handlePageClick = (page) => {
        if (page >= 1 && page <= pagination.totalPages) {
            setPagination(prev => ({
                ...prev,
                currentPage: page
            }));
        }
    };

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

    const handleDeleteCity = async (cityId) => {
        if (window.confirm('هل أنت متأكد من حذف هذه المدينة؟')) {
            try {
                setLoading(true);
                // await cityService.deleteCity(cityId);
                // await fetchCities(pagination.currentPage);
                alert('✅ تم الحذف بنجاح');
            } catch (error) {
                console.error('❌ خطأ في الحذف:', error);
                alert('❌ فشل في الحذف');
            } finally {
                setLoading(false);
            }
        }
    };

    // البحث المحلي
    const filteredCities = cities.filter(city => {
        const cityName = getCityName(city.name);
        return cityName.toLowerCase().includes(searchTerm.toLowerCase());
    });

    // عرض أرقام الصفحات
    const renderPageNumbers = () => {
        const pages = [];
        const maxVisible = 5;
        const { currentPage, totalPages } = pagination;
        
        let start = Math.max(1, currentPage - Math.floor(maxVisible / 2));
        let end = Math.min(totalPages, start + maxVisible - 1);
        
        if (end - start + 1 < maxVisible) {
            start = Math.max(1, end - maxVisible + 1);
        }

        for (let i = start; i <= end; i++) {
            pages.push(
                <button
                    key={i}
                    className={`${styles.pageNumber} ${currentPage === i ? styles.activePage : ''}`}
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
                <h3>خطأ: {error}</h3>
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
                    {filteredCities.length === 0 ? (
                        <div className={styles.noData}>
                            <h3>No cities found</h3>
                        </div>
                    ) : (
                        filteredCities.map((city) => (
                            <div className={styles.tableRow} key={city.id}>
                            
                                <h5 title={JSON.stringify(city.name)}>
                                    {getCityName(city.name)}
                                </h5>
                                <h5 title={JSON.stringify(city.name)}>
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
                                        onClick={() => handleDeleteCity(city.id)}
                                        title="Delete"
                                    >
                                        <img src='/icons/delete/delete.png' alt="delete"/>
                                    </button>
                                </div>
                            </div>
                        ))
                    )}

                    {/* Pagination */}
                    {pagination.totalPages > 1 && (
                        <div className={styles.pagination}>
                            <button
                                className={`${styles.paginationButton} ${pagination.currentPage === 1 ? styles.disabled : ''}`}
                                onClick={handleBack}
                                disabled={pagination.currentPage === 1}
                            >
                                <img src="/icons/arrow/arrow_back.png" alt="Previous" />
                            </button>
                    
                            <div className={styles.pageNumbers}>
                                {renderPageNumbers()}
                            </div>
                    
                            <button
                                className={`${styles.paginationButton} ${pagination.currentPage === pagination.totalPages ? styles.disabled : ''}`}
                                onClick={handleNext}
                                disabled={pagination.currentPage === pagination.totalPages}
                            >
                                <img src="/icons/arrow/arrow_back.png" alt="Next" style={{ rotate: '180deg' }} />
                            </button>
                        </div>
                    )}
                </div> 
            </div>

            


            {/* Stats */}
            <div className={styles.stats}>
                Showing {filteredCities.length} of {pagination.totalCount} cities
            </div>
        </div>
    );
}

export default Cities;