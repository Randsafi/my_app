import { useState } from 'react';
import styles from './Login.module.css';
import './App.css';
import { useNavigate } from 'react-router';

function App() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});

  const navigate = useNavigate()

  const validateForm = () => {
    const newErrors = {};
    
    if (!email) {
      newErrors.email = 'البريد الإلكتروني مطلوب';
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = 'البريد الإلكتروني غير صالح';
    }
    
    if (!password) {
      newErrors.password = 'كلمة المرور مطلوبة';
    } else if (password.length < 6) {
      newErrors.password = 'كلمة المرور يجب أن تكون 6 أحرف على الأقل';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validateForm()) {
      console.log('Login:', { email, password });
      navigate('/countries')
      // هنا منطق تسجيل الدخول الفعلي
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1>TRAVEL</h1>
        <h1 className={styles.pro}>PRO</h1>
      </div>
      
      <p className={styles.welcome}>Welcome back! Please sign in to continue.</p>
      
      <form onSubmit={handleSubmit} className={styles['form-layout']}>
        <div className={styles.Login}>
          <div className={styles.icon_header}>
            <img src='/icons/lock/lock.png' alt="login" />
          </div>
          <h2>Login</h2>
        </div>

        {/* حقل البريد الإلكتروني */}
        <div style={{width: '400px'}}>
          <label>Email or Username</label>
          <div className={styles['input-wrapper']}>
            <img src='/icons/mail/mail.png' alt="mail" className={styles.mail} />
            <input 
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder='agent@gmail.com'
              style={errors.email ? {borderColor: 'red'} : {}}
            />
          </div>
          {errors.email && <span style={{color: 'red', fontSize: '12px'}}>{errors.email}</span>}
        </div>

        {/* حقل كلمة المرور */}
        <div style={{width: '400px'}}>
          <label>Password</label>
          <div className={styles['input-wrapper']}>
            <img src='/icons/lock/lock.png' alt="lock" className={styles.mail} />
            <input 
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder='Password'
              style={errors.password ? {borderColor: 'red'} : {}}
            />
            <img 
              src={showPassword ? '/icons/eye/noEye.png' : '/icons/eye/eye.png'} 
              alt="toggle password"
              className={styles.eye}
              onClick={() => setShowPassword(!showPassword)}
            />
          </div>
          {errors.password && <span style={{color: 'red', fontSize: '12px'}}>{errors.password}</span>}
        </div>

        <button className={styles.Signin} type='submit'>Sign In</button>

        <div className={styles.links}>
          <a href="#">Forgot password?</a>
          <a href="#">Create new account</a>
        </div>
      </form>
    </div>
  );
}

export default App;