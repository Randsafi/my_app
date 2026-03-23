// services/countryService.js

const API_URL = 'https://w8okc4k00cs4ks884w80s08s.72.62.154.150.sslip.io/api';

class CountryService {
    constructor() {
        this.baseURL = API_URL;
        this.defaultPageSize = 10;
        this.requestTimeout = 15000; // 15 ثانية
    }

    // دالة مساعدة للـ headers
    getHeaders(includeAuth = true) {
        const headers = {
            'Accept': 'application/json',
            'Content-Type': 'application/json',
        };
        
        if (includeAuth) {
            const token = localStorage.getItem('token');
            if (token) {
                headers['Authorization'] = `Bearer ${token}`;
            }
        }
        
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

    // جلب جميع الدول مع pagination
    async getAllCountries(page = 1, pageSize = this.defaultPageSize) {
        try {
            // التحقق من صحة parameters
            page = Math.max(1, page);
            pageSize = Math.max(1, pageSize);
            
            const url = `${this.baseURL}/Dashboard/Country/GetAllCountry?page=${page}&pageSize=${pageSize}`;
            console.log('📡 جاري جلب البيانات من:', url);
            
            // محاولة بدون token أولاً
            let response;
            try {
                response = await this.fetchWithTimeout(url, {
                    method: 'GET',
                    headers: this.getHeaders(false) // بدون token
                });
            } catch (networkError) {
                console.error('❌ خطأ في الشبكة:', networkError);
                
                if (!navigator.onLine) {
                    throw new Error('لا يوجد اتصال بالإنترنت. تحقق من اتصالك');
                }
                
                throw new Error('فشل الاتصال بالخادم. تحقق من الرابط');
            }

            console.log('📊 حالة الاستجابة:', response.status);
            console.log('📋 Headers:', Object.fromEntries(response.headers.entries()));

            // قراءة نص الاستجابة
            const responseText = await response.text();
            console.log('📝 نص الاستجابة:', responseText);

            // محاولة تحويل النص إلى JSON
            let responseData;
            try {
                responseData = JSON.parse(responseText);
            } catch (e) {
                console.error('❌ لا يمكن تحويل الاستجابة إلى JSON');
                
                // إذا كانت الاستجابة HTML
                if (responseText.trim().startsWith('<!DOCTYPE')) {
                    throw new Error('الخادم أرجع صفحة HTML. تأكد من صحة الرابط');
                }
                
                responseData = { 
                    errorMessage: 'استجابة غير صالحة',
                    rawResponse: responseText.substring(0, 200)
                };
            }

            if (!response.ok) {
                // رسالة خطأ مخصصة حسب status
                let errorMessage = this.getErrorMessage(response.status, responseData);
                
                console.error('❌ تفاصيل الخطأ من الخادم:', responseData);
                
                const error = new Error(errorMessage);
                error.status = response.status;
                error.data = responseData;
                error.url = url;
                
                throw error;
            }

            console.log('✅ البيانات المستلمة:', responseData);
            
            return this.handleResponse(responseData, page, pageSize);
            
        } catch (error) {
            console.error('❌ Error in getAllCountries:', error);
            
            // إضافة معلومات إضافية للخطأ
            error.userMessage = this.getUserFriendlyMessage(error);
            error.timestamp = new Date().toISOString();
            
            throw error;
        }
    }

    // رسائل خطأ مخصصة حسب status
    getErrorMessage(status, data) {
        const serverMessage = data?.errorMessage || data?.message || data?.title;
        
        switch (status) {
            case 400: return `طلب غير صالح (400)${serverMessage ? ': ' + serverMessage : ''}`;
            case 401: return 'غير مصرح. يرجى تسجيل الدخول مرة أخرى (401)';
            case 403: return 'ممنوع الوصول (403)';
            case 404: return 'الرابط غير موجود (404)';
            case 500: return `خطأ داخلي في الخادم (500)${serverMessage ? ': ' + serverMessage : ''}`;
            case 502: return 'خطأ في البوابة (502)';
            case 503: return 'الخدمة غير متاحة (503)';
            default: return serverMessage || `خطأ في الخادم (${status})`;
        }
    }

    // رسائل مفهومة للمستخدم
    getUserFriendlyMessage(error) {
        if (error.message.includes('مهلة')) {
            return 'الخادم بطيء جداً. يرجى المحاولة لاحقاً';
        }
        if (error.message.includes('اتصال')) {
            return 'تعذر الاتصال بالخادم. تحقق من اتصالك بالإنترنت';
        }
        if (error.message.includes('HTML')) {
            return 'الرابط غير صحيح. يرجى التحقق من عنوان الخادم';
        }
        if (error.status === 500) {
            return 'حدث خطأ داخلي في الخادم. يرجى المحاولة لاحقاً';
        }
        if (error.status === 401) {
            return 'انتهت الجلسة. يرجى تسجيل الدخول مرة أخرى';
        }
        return error.message || 'حدث خطأ غير متوقع';
    }

    // جلب دولة محددة بالـ ID
    async getCountryById(id) {
        try {
            if (!id) throw new Error('معرف الدولة مطلوب');
            
            const response = await this.fetchWithTimeout(
                `${this.baseURL}/Dashboard/Country/GetCountry/${id}`,
                {
                    method: 'GET',
                    headers: this.getHeaders()
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.errorMessage || `HTTP error! status: ${response.status}`);
            }

            return data;
            
        } catch (error) {
            console.error('❌ Error in getCountryById:', error);
            throw error;
        }
    }

    // إضافة دولة جديدة
    async addCountry(countryData) {
        try {
            if (!countryData?.name?.ar) {
                throw new Error('اسم الدولة مطلوب');
            }

            const response = await this.fetchWithTimeout(
                `${this.baseURL}/Dashboard/Country/AddCountry`,
                {
                    method: 'POST',
                    headers: this.getHeaders(),
                    body: JSON.stringify(countryData)
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.errorMessage || `HTTP error! status: ${response.status}`);
            }

            console.log('✅ Country added:', data);
            return data;
            
        } catch (error) {
            console.error('❌ Error in addCountry:', error);
            throw error;
        }
    }

    // تحديث دولة
    async updateCountry(id, countryData) {
        try {
            if (!id) throw new Error('معرف الدولة مطلوب');
            if (!countryData?.name?.ar) throw new Error('اسم الدولة مطلوب');

            const response = await this.fetchWithTimeout(
                `${this.baseURL}/Dashboard/Country/UpdateCountry/${id}`,
                {
                    method: 'PUT',
                    headers: this.getHeaders(),
                    body: JSON.stringify(countryData)
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.errorMessage || `HTTP error! status: ${response.status}`);
            }

            console.log('✅ Country updated:', data);
            return data;
            
        } catch (error) {
            console.error('❌ Error in updateCountry:', error);
            throw error;
        }
    }

    // حذف دولة
    async deleteCountry(id) {
        try {
            if (!id) throw new Error('معرف الدولة مطلوب');

            if (!window.confirm('هل أنت متأكد من حذف هذه الدولة؟')) {
                return { cancelled: true };
            }

            const response = await this.fetchWithTimeout(
                `${this.baseURL}/Dashboard/Country/DeleteCountry/${id}`,
                {
                    method: 'DELETE',
                    headers: this.getHeaders()
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.errorMessage || `HTTP error! status: ${response.status}`);
            }

            console.log('✅ Country deleted:', data);
            return data;
            
        } catch (error) {
            console.error('❌ Error in deleteCountry:', error);
            throw error;
        }
    }

    // معالجة الاستجابة (تطبيع البيانات)
    handleResponse(data, requestedPage = 1, requestedPageSize = this.defaultPageSize) {
        // إذا كانت البيانات بالشكل المتوقع
        if (data?.data && Array.isArray(data.data)) {
            return {
                countries: data.data,
                pagination: {
                    currentPage: (data.pageNumber || 0) + 1,
                    totalPages: data.totalPages || 1,
                    totalCount: data.totalDataCount || data.data.length,
                    pageSize: data.pageSize || requestedPageSize,
                    hasNext: ((data.pageNumber || 0) + 1) < (data.totalPages || 1),
                    hasPrevious: (data.pageNumber || 0) > 0
                }
            };
        }
        
        // إذا كانت البيانات مصفوفة مباشرة
        if (Array.isArray(data)) {
            return {
                countries: data,
                pagination: {
                    currentPage: 1,
                    totalPages: 1,
                    totalCount: data.length,
                    pageSize: data.length,
                    hasNext: false,
                    hasPrevious: false
                }
            };
        }
        
        // إذا كانت البيانات بكيان آخر
        const items = data?.items || data?.results || [];
        return {
            countries: items,
            pagination: {
                currentPage: data?.currentPage || requestedPage,
                totalPages: data?.totalPages || 1,
                totalCount: data?.totalCount || items.length,
                pageSize: data?.pageSize || requestedPageSize,
                hasNext: (data?.currentPage || requestedPage) < (data?.totalPages || 1),
                hasPrevious: (data?.currentPage || requestedPage) > 1
            },
            rawData: data // للتصحيح
        };
    }

    // فحص حالة الخادم
    async checkHealth() {
        try {
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 5000);
            
            const response = await fetch(`${this.baseURL}/health`, {
                method: 'GET',
                signal: controller.signal
            }).catch(() => null);
            
            clearTimeout(timeoutId);
            
            return response?.ok || false;
            
        } catch (error) {
            console.error('Health check failed:', error);
            return false;
        }
    }
}

// إنشاء instance وتصديره
export const countryService = new CountryService();
export default countryService;