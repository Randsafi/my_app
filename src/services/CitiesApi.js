const API_URL = 'https://w8okc4k00cs4ks884w80s08s.72.62.154.150.sslip.io/api';

class CityService {
    constructor() {
        this.baseURL = API_URL;
        this.defaultPageSize = 10;
        this.requestTimeout = 15000; // 15 ثانية
    }

    // دالة مساعدة للـ headers
    getHeaders() {
        const headers = {
            'Accept': 'application/json',
            'Content-Type': 'application/json',
        };
        
        // const token = localStorage.getItem('token');
        // if (token) {
        //     headers['Authorization'] = `Bearer ${token}`;
        // }
        
        return headers;
    }

    // دالة مساعدة للـ fetch مع timeout
    async fetchWithTimeout(url, options = {}, timeout = this.requestTimeout) {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), timeout);

        try {
            const response = await fetch(url, {
                ...options,
                signal: controller.signal,
                mode: 'cors',
                cache: 'no-cache',
                credentials: 'omit'
            });
            clearTimeout(timeoutId);
            return response;
        } catch (error) {
            clearTimeout(timeoutId);
            if (error.name === 'AbortError') {
                throw new Error('انتهت مهلة الطلب. الخادم بطيء أو لا يستجيب');
            }
            throw error;
        }
    }

    // ============= COUNTRIES (الدول) =============
    async getAllCountries(page = 1, pageSize = this.defaultPageSize) {
        try {
            const url = `${this.baseURL}/Dashboard/Country/GetAllCountry?page=${page}&pageSize=${pageSize}`;
            
            console.log('🌐 جلب الدول:', url);

            const response = await fetch(url, {
                method: 'GET',
                headers: this.getHeaders()
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const data = await response.json();
            
            // تحويل البيانات إلى شكل موحد
            return this.formatCountryResponse(data, page, pageSize);
            
        } catch (error) {
            console.error('❌ Error fetching countries:', error);
            throw error;
        }
    }

    // ============= CITIES (المدن) =============
    async getAllCities(page = 1, pageSize = this.defaultPageSize) {
        try {
            const url = `${this.baseURL}/Dashboard/City/GetAllCity?page=${page}&pageSize=${pageSize}`;
            
            console.log('🌐 جلب المدن:', url);

            const response = await fetch(url, {
                method: 'GET',
                headers: this.getHeaders()
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const data = await response.json();
            
            // تحويل البيانات إلى شكل موحد
            return this.formatCityResponse(data, page, pageSize);
            
        } catch (error) {
            console.error('❌ Error fetching cities:', error);
            throw error;
        }
    }

    // جلب مدينة واحدة
    async getCityById(cityId) {
        try {
            const url = `${this.baseURL}/Dashboard/City/GetCityById/${cityId}`;
            
            console.log('🌐 جلب مدينة:', url);

            const response = await fetch(url, {
                method: 'GET',
                headers: this.getHeaders()
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const data = await response.json();
            
            // تنسيق بيانات المدينة الواحدة
            return {
                id: data.id,
                name: data.name?.ar || '',
                nameObject: data.name || { ar: '' },
                country: data.country ? {
                    id: data.country.id,
                    name: data.country.name?.ar || '',
                } : null,
                description: data.description || {}
            };
            
        } catch (error) {
            console.error('❌ Error fetching city:', error);
            throw error;
        }
    }

    // ============= CREATE (إنشاء مدينة) =============
    async createCity(cityData) {
        try {
            const url = `${this.baseURL}/Dashboard/City/CreateCity`;
            
            const formattedData = {
                name: {
                    ar: cityData.nameAr || cityData.name,
                    en: cityData.nameEn || cityData.name || '',
                },
                countryId: cityData.countryId,
                description: cityData.description || {}
            };

            console.log('🌐 إنشاء مدينة:', url, formattedData);

            const response = await fetch(url, {
                method: 'POST',
                headers: this.getHeaders(),
                body: JSON.stringify(formattedData)
            });

            if (!response.ok) {
                const errorText = await response.text();
                throw new Error(`HTTP error! status: ${response.status} - ${errorText}`);
            }

            const data = await response.json();
            console.log('✅ تم إنشاء المدينة:', data);
            
            return data;
            
        } catch (error) {
            console.error('❌ خطأ في إنشاء المدينة:', error);
            throw error;
        }
    }

    // ============= UPDATE (تحديث مدينة) =============
    async updateCity(cityId, cityData) {
        try {
            const url = `${this.baseURL}/Dashboard/City/UpdateCity/${cityId}`;
            
            const formattedData = {
                id: cityId,
                name: {
                    ar: cityData.nameAr || cityData.name,
                    en: cityData.nameEn || cityData.name || '',
                },
                countryId: cityData.countryId,
                description: cityData.description || {}
            };

            console.log('🌐 تحديث مدينة:', url, formattedData);

            const response = await fetch(url, {
                method: 'PUT',
                headers: this.getHeaders(),
                body: JSON.stringify(formattedData)
            });

            if (!response.ok) {
                const errorText = await response.text();
                throw new Error(`HTTP error! status: ${response.status} - ${errorText}`);
            }

            const data = await response.json();
            console.log('✅ تم تحديث المدينة:', data);
            
            return data;
            
        } catch (error) {
            console.error('❌ خطأ في تحديث المدينة:', error);
            throw error;
        }
    }

    // ============= DELETE (حذف مدينة) =============
    async deleteCity(cityId) {
        try {
            const url = `${this.baseURL}/Dashboard/City/DeleteCity/${cityId}`;
            
            console.log('🌐 حذف مدينة:', url);

            const response = await fetch(url, {
                method: 'DELETE',
                headers: this.getHeaders()
            });

            if (!response.ok) {
                const errorText = await response.text();
                throw new Error(`HTTP error! status: ${response.status} - ${errorText}`);
            }

            let data = null;
            try {
                data = await response.json();
            } catch (e) {
                // إذا ما في بيانات، عادي
            }
            
            console.log('✅ تم حذف المدينة:', data);
            return data;
            
        } catch (error) {
            console.error('❌ خطأ في حذف المدينة:', error);
            throw error;
        }
    }

    // ============= HELPER FUNCTIONS =============
    formatCountryResponse(data, page, pageSize) {
        if (!data || !data.data) {
            return {
                items: [],
                pagination: {
                    currentPage: page,
                    pageSize: pageSize,
                    totalPages: 0,
                    totalCount: 0,
                    hasNextPage: false,
                    hasPreviousPage: false
                }
            };
        }

        const formattedItems = data.data.map(item => ({
            id: item.id,
            name: item.name?.ar || '',
            nameObject: item.name || { ar: '' },
            description: item.description || {}
        }));

        return {
            items: formattedItems,
            pagination: {
                currentPage: page,
                pageSize: pageSize,
                totalPages: data.totalPages || 1,
                totalCount: data.totalDataCount || formattedItems.length,
                hasNextPage: page < (data.totalPages || 1),
                hasPreviousPage: page > 1
            }
        };
    }

    formatCityResponse(data, page, pageSize) {
        if (!data || !data.data) {
            return {
                cities: [],
                pagination: {
                    currentPage: page,
                    pageSize: pageSize,
                    totalPages: 0,
                    totalCount: 0
                }
            };
        }

        const formattedCities = data.data.map(city => ({
            id: city.id,
            name: city.name || { ar: '' },
            country: city.country ? {
                id: city.country.id,
                name: city.country.name?.ar || '',
            } : null,
            description: city.description || {}
        }));

        return {
            cities: formattedCities,
            pagination: {
                currentPage: page,
                pageSize: pageSize,
                totalPages: data.totalPages || 1,
                totalCount: data.totalDataCount || formattedCities.length,
                hasNextPage: page < (data.totalPages || 1),
                hasPreviousPage: page > 1
            }
        };
    }
}

export const cityService = new CityService();
export default cityService;