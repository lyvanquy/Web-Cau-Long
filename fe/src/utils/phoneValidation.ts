/**
 * Phone validation utilities for Vietnamese phone numbers
 */

export interface PhoneValidationResult {
  isValid: boolean;
  error?: string;
}

/**
 * Validate Vietnamese phone number
 * @param phone - Phone number to validate
 * @param isRequired - Whether the phone number is required (default: false)
 * @returns Validation result
 */
export const validatePhoneNumber = (phone: string, isRequired = false): PhoneValidationResult => {
  const trimmedPhone = phone.trim();
  
  // If phone is empty and not required, it's valid
  if (!trimmedPhone && !isRequired) {
    return { isValid: true };
  }
  
  // If phone is empty but required, it's invalid
  if (!trimmedPhone && isRequired) {
    return { isValid: false, error: 'Số điện thoại không được để trống' };
  }
  
  // Remove all non-digit characters
  const phoneDigits = trimmedPhone.replace(/\D/g, '');
  
  // Check if phone has exactly 10 digits
  if (phoneDigits.length !== 10) {
    return { isValid: false, error: 'Số điện thoại phải có đúng 10 số' };
  }
  
  // Check if phone matches Vietnamese phone number format
  // Vietnamese mobile numbers start with 03, 05, 07, 08, or 09
  if (!/^0[3|5|7|8|9][0-9]{8}$/.test(phoneDigits)) {
    return { isValid: false, error: 'Số điện thoại không đúng định dạng Việt Nam' };
  }
  
  return { isValid: true };
};

/**
 * Format phone number for display
 * @param phone - Phone number to format
 * @returns Formatted phone number
 */
export const formatPhoneNumber = (phone: string): string => {
  const phoneDigits = phone.replace(/\D/g, '');
  
  if (phoneDigits.length === 10) {
    return `${phoneDigits.slice(0, 4)} ${phoneDigits.slice(4, 7)} ${phoneDigits.slice(7)}`;
  }
  
  return phone;
};

/**
 * Clean phone number (remove all non-digit characters)
 * @param phone - Phone number to clean
 * @returns Clean phone number with only digits
 */
export const cleanPhoneNumber = (phone: string): string => {
  return phone.replace(/\D/g, '');
};

/**
 * Check if phone number is Vietnamese mobile number
 * @param phone - Phone number to check
 * @returns true if Vietnamese mobile number
 */
export const isVietnameseMobile = (phone: string): boolean => {
  const phoneDigits = phone.replace(/\D/g, '');
  return /^0[3|5|7|8|9][0-9]{8}$/.test(phoneDigits);
};

/**
 * Handle phone input - only allow digits and limit to 10 characters
 * @param event - Input event
 * @returns Clean phone number with only digits (max 10)
 */
export const handlePhoneInput = (event: React.ChangeEvent<HTMLInputElement>): string => {
  const value = event.target.value;
  // Only keep digits and limit to 10 characters
  const cleanValue = value.replace(/\D/g, '').slice(0, 10);
  return cleanValue;
};

/**
 * Prevent non-numeric input on phone fields
 * @param event - Keyboard event
 */
export const preventNonNumericInput = (event: React.KeyboardEvent<HTMLInputElement>) => {
  // Allow backspace, delete, tab, escape, enter
  if ([8, 9, 27, 13, 46].indexOf(event.keyCode) !== -1 ||
    // Allow Ctrl+A, Ctrl+C, Ctrl+V, Ctrl+X
    (event.keyCode === 65 && event.ctrlKey === true) ||
    (event.keyCode === 67 && event.ctrlKey === true) ||
    (event.keyCode === 86 && event.ctrlKey === true) ||
    (event.keyCode === 88 && event.ctrlKey === true) ||
    // Allow home, end, left, right
    (event.keyCode >= 35 && event.keyCode <= 39)) {
    return;
  }
  // Ensure that it is a number and stop the keypress
  if ((event.shiftKey || (event.keyCode < 48 || event.keyCode > 57)) && (event.keyCode < 96 || event.keyCode > 105)) {
    event.preventDefault();
  }
};