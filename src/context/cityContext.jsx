import React, { createContext, useContext, useState, useCallback } from 'react';
import cityService from '../services/CitiesApi';

const CityContext = createContext(null);

export const CityProvider = ({ children }) => {
    const [cities, setCities] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [pagination, setPagination] = useState({
        currentPage: 1,
        totalPages: 1,
        totalCount: 0,
        pageSize: 10
    });

    const getCityName = useCallback((nameObj) => {
        if (!nameObj) return 'بدون اسم';
        if (typeof nameObj === 'string') return nameObj;
        if (nameObj.ar) return nameObj.ar;
        const values = Object.values(nameObj);
        return values.length > 0 ? values[0] : 'اسم غير معروف';
    }, []);

    const fetchCities = useCallback(async (page = 1, pageSize = 10) => {
        try {
            setLoading(true);
            setError(null);
            
            console.log('🔄 جلب المدن - الصفحة:', page);
            
            const result = await cityService.getAllCities(page, pageSize);
            
            console.log('✅ تم جلب المدن:', result);
            
            setCities(result.cities || []);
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

    const deleteCity = useCallback(async (cityId) => {
        try {
            setLoading(true);
            await cityService.deleteCity(cityId);
            
            setCities(prevCities => prevCities.filter(city => city.id !== cityId));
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
            fetchCities(page, pagination.pageSize);
        }
    }, [pagination.totalPages, pagination.pageSize, fetchCities]);

    const handleSearch = useCallback((term) => {
        setSearchTerm(term);
    }, []);

    const filteredCities = cities.filter(city => {
        if (!searchTerm) return true;
        const cityName = getCityName(city.name);
        return cityName.toLowerCase().includes(searchTerm.toLowerCase());
    });

    const value = {
        cities: filteredCities,
        allCities: cities,
        loading,
        error,
        searchTerm,
        pagination,
        
        fetchCities,
        deleteCity,
        changePage,
        setSearchTerm: handleSearch,
        getCityName
    };

    return React.createElement(CityContext.Provider, { value }, children);
}

export const useCity = () => {
    const context = useContext(CityContext);
    if (context === null) {
        throw new Error('useCity must be used within CityProvider');
    }
    return context;
};

export default CityContext;