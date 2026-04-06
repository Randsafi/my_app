import { useEffect, useState } from 'react'
import styles from './form.module.css'
import st from '../../countries/main/main.module.css'
import { useCity } from '../../../context/cityContext.jsx'
import { useCountry } from '../../../context/countryContext.jsx'
import cityService from '../../../services/CitiesApi.js'

function FormCities({status}) {
  const [isOpen, setIsOpen] = useState(false)
  const [isOpenC, setIsOpenC] = useState(false)
  const [selectedLang, setSelectedLang] = useState({
    id: 'en',
    label: 'Select langua...',
    icon: '/icons/language/language_24.png'
  })
  
  const [selectedCountry, setSelectedCountry] = useState ({
    id: null,
    name: 'Select country...',
    icon: '/icons/language/language_24.png'
    
  })

  const { allCountries } = useCountry()

  const languages = [
    { value: 'ar', label: 'العربية', icon: '/icons/language/language1.png' },
    { value: 'en', label: 'English', icon: '/icons/language/language1.png' },
  ]

  // useEffect(()=>{
  //     co
  // })

  const handleDeleteCountry = async (countryId) => {
    if (window.confirm('هل أنت متأكد من حذف هذه الدولة؟')) {
      try {
        setLoading(true)
        
        await cityService.deleteCity(countryId)
        
        // setCountrys(prev => prev.filter(c => c.id !== countryId))
        alert('✅ تم حذف الدولة بنجاح')
          
      } catch (error) {
        console.error('خطأ في حذف الدولة:', error)
        alert('❌ فشل في حذف الدولة')
      } finally {
        setLoading(false)
      }
    }
    }

  return(
    <div className={styles.lay}>
        <div className={styles.header}>
          <button className={styles.btn_Arrow} onClick={() => navigate(-1)}><img src="/icons/arrow/arrow_back.png" alt="" /></button>
          {status === 'add' ? (<h3>Add City</h3>) : (<h3>Edit city</h3>)}
        </div>
        <div className="card">
          <div>
            <h4>Country</h4>
            <div className={styles.dropdown}>
              <div 
                className={styles.dropdown_header} 
                onClick={() => setIsOpenC(!isOpenC)}
              >
                <div className={styles.selected_option}>
                  <img src={selectedCountry.icon} alt="" />
                  <span>{selectedCountry.name}</span>
                </div>
                <span className={`${styles.arrow} ${isOpenC ? styles.arrow_up : ''}`}><img src='/icons/arrow/arrow_back.png' alt='' /></span>
              </div>
    
              {isOpenC && (
                <div className={styles.dropdown_menu}>
                  {allCountries.map(country => (
                    <div 
                      key={country.id}
                      className={styles.dropdown_item}
                      onClick={() => {
                        setSelectedCountry({
                          id: country.id,
                          name: country.name?.ar || country.name,
                          icon: '/icons/language/language_24.png'
                        });
                        setIsOpenC(false)
                      }}
                    >
                      <img src={country.icon} alt="" />
                      <span>{country.name?.ar || country.name}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <h4>city name</h4>
          <div className={styles.body_card}>
            <div className={styles.form}>
              <div className={styles.header_card}>
                <label>Language</label>
                <button style={{width : '200px', borderRadius: '100px'}}>+ Add language</button>
              </div>
              <div className={styles.dropdown}>
                <div 
                  className={styles.dropdown_header} 
                  onClick={() => setIsOpen(!isOpen)}
                >
                  <div className={styles.selected_option}>
                    <img src={selectedLang.icon} alt="" />
                    <span>{selectedLang.label}</span>
                  </div>
                  <span className={`${styles.arrow} ${isOpen ? styles.arrow_up : ''}`}><img src='/icons/arrow/arrow_back.png' alt='' /></span>
                  
                </div>
    
                { status !== 'add' && (
                  <button 
                    className={st.icon_btn} style={{ height:'30px', width:'30px', border:'1px solid red'  }}
                    onClick={() => handleDeleteCountry(country.id)}
                    title="Delete"
                  >
                    <img src='/icons/delete/delete_24.png' alt="delete"/>
                  </button>
                )}
                  
                {isOpen && (
                  <div className={styles.dropdown_menu}>
                    {languages.map(lang => (
                      <div 
                        key={lang.value}
                        className={styles.dropdown_item}
                        onClick={() => {
                          setSelectedLang(lang)
                          setIsOpen(false)
                        }}
                      >
                        <img src={lang.icon} alt="" />
                        <span>{lang.label}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
            <div className={styles.form}>
              <label>city name</label>
              <input placeholder="Enter coutry name..." />
            </div>
          </div>
          <div className={styles.create}>
            <button style={{width : '300px', borderRadius: '100px'}}>Create</button>
          </div> 
      </div>
    </div>
  )
}

export default FormCities;