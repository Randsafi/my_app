// Main.jsx
import { useEffect, useState } from 'react'
import styles from './main.module.css'
import { useNavigate } from 'react-router'
import countryService from '../../../services/ApiServices'

function Main({Active}) {
    const [loading, setLoading] = useState(false)
    const [totalPages, setTotalPages] = useState(1)
    const [currentPage, setCurrentPage] = useState(1)
    const [error, setError] = useState(null)
    const [countrys, setCountrys] = useState([])
    const [searchTerm, setSearchTerm] = useState('')
    const [pagination, setPagination] = useState({
        currentPage: 1,
        totalPages: 1,
        totalCount: 0
    })

    const navigate = useNavigate()

    // دالة استخراج الاسم
    const getCountryName = (nameObj) => {
        if (!nameObj) return 'بدون اسم'
        if (typeof nameObj === 'string') return nameObj
        if (nameObj.ar) return nameObj.ar
        const values = Object.values(nameObj)
        return values.length > 0 ? values[0] : 'اسم غير معروف'
    }

    // جلب البيانات باستخدام الخدمة
    useEffect(() => {
        const fetchCountries = async () => {
            try {
                setLoading(true)
                setError(null)
                
                console.log('🔄 بدء جلب البيانات للصفحة:', currentPage)
                
                // استخدام الخدمة
                const result = await countryService.getAllCountries(currentPage, 10)
                
                console.log('✅ النتيجة:', result)
                
                // تعيين البيانات
                setCountrys(result.countries || [])
                
                // تعيين معلومات pagination
                if (result.pagination) {
                    setPagination(result.pagination)
                    setTotalPages(result.pagination.totalPages || 1)
                }
                
            } catch (error) {
                console.error('❌ خطأ في جلب البيانات:', error)
                
                
                // رسالة خطأ مخصصة
                let errorMessage = 'فشل في جلب البيانات'
                
                if (error.message.includes('500')) {
                    errorMessage = 'خطأ في الخادم (500). يرجى المحاولة لاحقاً أو الاتصال بالدعم الفني'
                } else if (error.message.includes('401')) {
                    errorMessage = 'غير مصرح. يرجى تسجيل الدخول مرة أخرى'
                } else if (error.message.includes('404')) {
                    errorMessage = 'الرابط غير موجود'
                }
                
                setError(errorMessage)
                
            } finally {
                setLoading(false)
            }
        }
        
        fetchCountries()
    }, [currentPage])

    // دوال التنقل
    const handleNext = () => {
        if (currentPage < totalPages) {
            setCurrentPage(prev => prev + 1)
        }
    }

    const handleBack = () => {
        if (currentPage > 1) {
            setCurrentPage(prev => prev - 1)
        }
    }

    const handleStepClick = (pageNumber) => {
        if (pageNumber >= 1 && pageNumber <= totalPages) {
            setCurrentPage(pageNumber)
        }
    }

    // دالة عرض أرقام الصفحات
    const renderStepNumbers = () => {
        const steps = []
        const maxVisiblePages = 5
        
        let startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2))
        let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1)
        
        if (endPage - startPage + 1 < maxVisiblePages) {
            startPage = Math.max(1, endPage - maxVisiblePages + 1)
        }

        for (let i = startPage; i <= endPage; i++) {
            steps.push(
                <button
                    key={i}
                    className={`${styles.stepNumber} ${currentPage === i ? styles.activeStep : ''}`}
                    onClick={() => handleStepClick(i)}
                >
                    {i}
                </button>
            )
        }
        return steps
    }

    // دالة حذف الدولة
    const handleDeleteCountry = async (countryId) => {
        if (window.confirm('هل أنت متأكد من حذف هذه الدولة؟')) {
            try {
                setLoading(true)
                
                // استخدام الخدمة للحذف
                await countryService.deleteCountry(countryId)
                
                // تحديث القائمة
                setCountrys(prev => prev.filter(c => c.id !== countryId))
                alert('✅ تم حذف الدولة بنجاح')
                
            } catch (error) {
                console.error('خطأ في حذف الدولة:', error)
                alert('❌ فشل في حذف الدولة')
            } finally {
                setLoading(false)
            }
        }
    }

    // دالة تعديل الدولة
    const handleEditCountry = (country) => {
        navigate(`/countries/edit`, { state: { country }, status: 'edite' })
    }

    // دالة إضافة دولة
    const handleAddCountry = () => {
        navigate('/countries/new')
    }

    // البحث المحلي
    const filteredCountrys = countrys.filter(country => {
        const countryName = getCountryName(country.name)
        return countryName.toLowerCase().includes(searchTerm.toLowerCase())
    })

    if(loading) return <div className={styles.loading}><h3>جاري التحميل...</h3></div>
    
    if(error) return (
        <div className={styles.error}>
            <h3>خطأ: {error}</h3>
            <button onClick={() => window.location.reload()}>إعادة المحاولة</button>
        </div>
    )

    return (
        <div className={styles.main_layout}>
        
            <div className={styles.head_main}>
                <h5>{Active || 'Countries'}</h5>
                <button 
                    style={{borderRadius: '100px'}}
                    onClick={handleAddCountry}
                    className={styles.add_button}
                >
                    Add Country
                </button>
            </div>

            <div className={styles.container}>
                <div className={styles.search_box}>
                    <input 
                        className={styles.search} 
                        placeholder='🔍 Search by name...' 
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>

                <div className={styles.body_main}>
                    <div className={styles.header_main}>
                        <h4>Country Name</h4>
                        <h4>Actions</h4>
                    </div>

                    {filteredCountrys.length === 0 ? (
                        <div className={styles.nodata}>
                            <h3>No countries found</h3>
                        </div>
                    ) : (
                        filteredCountrys.map((country, index) => (
                            <div className={styles.body} key={country.id}>
                                <div className={styles.index}>
                                    {(currentPage - 1) * 10 + index + 1}
                                </div>
                                <h5 title={JSON.stringify(country.name)}>
                                    {getCountryName(country.name)}
                                </h5>
                                <div className={styles.info}>
                                    <button 
                                        className={styles.icon_btn}
                                        onClick={() => handleEditCountry(country)}
                                        title="Edit"
                                    >
                                        <img src='/icons/edit/edit.png' alt="edit"/>
                                    </button>
                                    <button 
                                        className={styles.icon_btn}
                                        onClick={() => handleDeleteCountry(country.id)}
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
            
            {totalPages > 0 && (
                <div className={styles.pagination}>
                    <button
                        className={`${styles.paginationBtn} ${styles.prevBtn} ${currentPage === 1 ? styles.disabled : ''}`}
                        onClick={handleBack}
                        disabled={currentPage === 1}
                    >
                        <span className={styles.arrowIcon}><img src="/icons/arrow/arrow_back.png" alt="" /></span>
                    </button>

                    <div className={styles.stepNumbersContainer}>
                        {renderStepNumbers()}
                    </div>

                    <button
                        className={`${styles.paginationBtn} ${styles.nextBtn} ${currentPage === totalPages ? styles.disabled : ''}`}
                        onClick={handleNext}
                        disabled={currentPage === totalPages}
                    >
                        <span className={styles.arrowIcon}><img src="/icons/arrow/arrow_back.png" alt="" style={{rotate:'180deg' }} /></span>
                    </button>
                </div>
            )}

            <div className={styles.stats}>
                Showing {filteredCountrys.length} of {pagination.totalCount} countries
            </div>
        </div>
    )
}

export default Main