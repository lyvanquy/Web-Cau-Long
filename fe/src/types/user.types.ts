// User Types
export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  name?: string; // Full name (firstName + lastName)
  phone?: string;
  gender?: 'male' | 'female' | 'other';
  dateOfBirth?: string; // ISO date string (YYYY-MM-DD)
  avatar?: string;
  role: 'customer' | 'admin' | 'manager';
  addresses?: Address[];
  defaultAddressId?: string;
  wishlist?: string[]; // Array of product IDs
  isEmailVerified?: boolean;
  provider?: 'local' | 'facebook' | 'google';
  facebookId?: string;
  socialProviders?: {
    facebook?: {
      id: string;
      name: string;
      picture?: string;
    };
  };
  createdAt?: string;
  updatedAt?: string;
}

// Location Types (Updated: Removed district level)
export interface VietnameseLocation {
  id: number;
  name: string;
  type: 'province' | 'ward'; // Removed 'district'
  code?: string;
  parent_id?: number;
}

// Enhanced Address Type (Updated: Removed district fields)
export interface Address {
  id: string;
  
  // New enhanced fields
  receiverName: string;
  phone: string;
  province: string;
  ward: string;
  detailAddress: string;
  addressLabel: 'home' | 'office' | 'other';
  notes?: string;
  isDefault: boolean;
  
  // Location references (Removed district fields)
  provinceId?: number;
  wardId?: number;
  provinceLocation?: VietnameseLocation;
  wardLocation?: VietnameseLocation;
  
  // Legacy fields (kept for backward compatibility)
  name?: string;
  firstName?: string;
  lastName?: string;
  company?: string;
  address1?: string;
  address2?: string;
  city?: string;
  state?: string;
  zip?: string;
  country?: string;
  
  // System fields
  createdAt?: string;
  updatedAt?: string;
}

// Address Form Data (Updated: Removed district fields)
export interface AddressFormData {
  receiverName: string;
  phone: string;
  provinceId: number | null;
  wardId: number | null;
  province: string;
  ward: string;
  detailAddress: string;
  addressLabel: 'home' | 'office' | 'other';
  notes: string;
  isDefault: boolean;
}
