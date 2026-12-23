export const proofs = ['Aadhaar Card', 'Passport'];
export const genders = ['Male', 'Female', 'Other'];
export const limit = 6;
export const generalFields = {
  mobileNumber:'Mobile Number', email:'Email ID', city:'City', state:'State',
  country:'Country', pincode:'Pincode', gothram:'Gothram'
};
export const pilgrimFields = {
  name:'Name (as per ID)', age:'Age', gender:'Gender',
  idProofType:'ID Proof Type', idProofNumber:'ID Proof Number'
};

export function validate(kind, input) {
  const fields = kind === 'general' ? generalFields : pilgrimFields;
  const data = {}, errors = {};
  for (const [key,label] of Object.entries(fields)) {
    const value = String(input[key] ?? '').trim();
    data[key] = value;
    if (!value && key !== 'gothram') errors[key] = label + ' is required.';
    if (value.length > 150) errors[key] = 'Use at most 150 characters.';
  }
  if (kind === 'general') {
    const india = /^india$/i.test(data.country);
    const phone = data.mobileNumber.replace(/[\s()-]/g,'');
    if (phone && !(india ? /^(?:\+91)?[6-9]\d{9}$/ : /^\+?[1-9]\d{6,14}$/).test(phone))
      errors.mobileNumber = india ? 'Enter 10 digits starting with 6–9, optionally with +91.' : 'Use 7–15 digits including the country code.';
    if (!phone) errors.mobileNumber = 'Enter a mobile number.';
    if (data.email && !/^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(data.email))
      errors.email = 'Enter an email such as name@example.org.';
    if (data.pincode && !(india ? /^[1-9]\d{5}$/ : /^[\p{L}\d][\p{L}\d -]{1,11}$/u).test(data.pincode))
      errors.pincode = india ? 'Enter a six-digit Indian PIN starting with 1–9.' : 'Check your postal code.';
  } else {
    if (data.name && !/^(?=.*\p{L})[\p{L}\p{M} .’'-]+$/u.test(data.name))
      errors.name = 'Use letters, spaces, periods, apostrophes or hyphens.';
    if (!/^\d{1,3}$/.test(data.age) || +data.age < 1 || +data.age > 120)
      errors.age = 'Enter a whole number from 1 to 120.';
    data.age = Number(data.age);
    if (!genders.includes(data.gender)) errors.gender = 'Choose a gender.';
    if (!proofs.includes(data.idProofType)) errors.idProofType = 'Choose a document type.';
    data.idProofNumber = data.idProofNumber.replace(/\s/g,'').toUpperCase();
    if (data.idProofType === 'Aadhaar Card') {
      if (!/^[2-9]\d{11}$/.test(data.idProofNumber)) errors.idProofNumber = 'Enter 12 digits starting with 2–9.';
    } else if (!/^[A-Z0-9]{4,20}$/.test(data.idProofNumber)) {
      errors.idProofNumber = 'Use 4–20 letters or digits.';
    }
  }
  return {data,errors};
}
