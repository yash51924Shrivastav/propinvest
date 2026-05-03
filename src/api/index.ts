// API Layer — public barrel
// Import everything from here: import { authService, propertyService, ApiError } from '@/api';

export { authService }     from './services/authService';
export { propertyService } from './services/propertyService';
export { profileService }  from './services/profileService';
export { kycService }      from './services/kycService';
export { ApiError }        from './ApiError';
export { MOCK_DELAY_BASE, MOCK_DELAY_FAST, MOCK_DELAY_SLOW } from './client';
