export const omaniPhoneRegex = /^(?:\+968|0)?[279]\d{7}$/;

export const omaniPhoneMessage = "Invalid Omani phone. Accepted formats: 91234567, +96891234567, 091234567";

export function isValidOmaniPhone(phone: string): boolean {
  return omaniPhoneRegex.test(phone);
}
