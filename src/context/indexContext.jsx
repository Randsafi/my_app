import { CityProvider } from './cityContext.jsx';
import { CountryProvider } from './countryContext.jsx';

export const AppProviders = ({ children }) => {
    console.log('✅ AppProviders is rendering'); 
    
    return (
        <CountryProvider>
            <CityProvider>
                {children}
            </CityProvider>
        </CountryProvider>
    );
};

export default AppProviders;