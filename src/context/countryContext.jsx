import { createContext, useContext, useState, useCallback } from 'react';
import countryService from '../services/ApiServices';

const CountryContext = createContext(null);

export const CountryProvider = ({ children }) => {
    const [countries, setCountries] = useState([]);
        const [loading, setLoading] = useState(false);
        const [error, setError] = useState(null);
        const [searchTerm, setSearchTerm] = useState('');
        const [pagination, setPagination] = useState({
            currentPage: 1,
            totalPages: 1,
            totalCount: 0,
            pageSize: 10
        });
    
        const getCountryName = (nameObj) => {
        if (!nameObj) return 'بدون اسم'
        if (typeof nameObj === 'string') return nameObj
        if (nameObj.ar) return nameObj.ar
        const values = Object.values(nameObj)
        return values.length > 0 ? values[0] : 'اسم غير معروف'
    }
    
    const fetchCountries = useCallback(async (page = 1, pageSize = 10) => {
        try {
            setLoading(true);
            setError(null);
            
            console.log('🔄 جلب المدن - الصفحة:', page);
            
            const result = await countryService.getAllCountries(page, pageSize);
            
            console.log('✅ تم جلب المدن:', result);
            
            setCountries(result.countries || []);
            setPagination({
                currentPage: page,
                totalPages: result.pagination?.totalPages || 1,
                totalCount: result.pagination?.totalCount || 0,
                pageSize: pageSize
            });
            
            return { success: true, data: result };
        } catch (err) {
            console.error('❌ خطأ في جلب المدن:', err);
            setError(err.message || 'فشل في جلب المدن');
            return { success: false, error: err.message };
        } finally {
            setLoading(false);
        }
    }, []);

    const deleteCountry = useCallback(async (countryId) => {
        try {
            setLoading(true);
            await countryService.deleteCountry(countryId);
            
            setCountries(prevCountries => prevCountries.filter(country => country.id !== countryId));
            setPagination(prev => ({
                ...prev,
                totalCount: prev.totalCount - 1
            }));
            
            return { success: true };
        } catch (err) {
            console.error('❌ خطأ في حذف المدينة:', err);
            setError(err.message || 'فشل في حذف المدينة');
            return { success: false, error: err.message };
        } finally {
            setLoading(false);
        }
    }, []);

    const changePage = useCallback((page) => {
        if (page >= 1 && page <= pagination.totalPages) {
            fetchCountries(page, pagination.pageSize);
        }
    }, [pagination.totalPages, pagination.pageSize, fetchCountries]);

    const handleSearch = useCallback((term) => {
        setSearchTerm(term);
    }, []);

    const filteredCountries = countries.filter(country => {
        if (!searchTerm) return true;
        const countryName = getCountryName(country.name);
        return countryName.toLowerCase().includes(searchTerm.toLowerCase());
    });

    const value = {
        countries: filteredCountries,
        allCountries: countries,
        loading,
        error,
        searchTerm,
        pagination,
        
        fetchCountries,
        deleteCountry,
        changePage,
        setSearchTerm: handleSearch,
        getCountryName
    };

    return (
        <CountryContext.Provider value={value}>
            {children}
        </CountryContext.Provider>
    );
};

export const useCountry = () => {
    const context = useContext(CountryContext);
    if (context === null) {
        throw new Error('useCountry must be used within CountryProvider');
    }
    return context;
};

export default CountryContext;