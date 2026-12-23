import {validate, limit} from '../scripts/validation.js';
export {defaults, readPreferences, savePreferences} from './preferences.js';

export class BookingError extends Error {
  constructor(message, fields = {}) { super(message); this.fields = fields; }
}

export async function getAllBookingData() {
  const {booking} = await chrome.storage.local.get('booking');
  if (booking === undefined) return {version:1, pilgrims:[], generalDetails:null};
  if (booking?.version !== 1 || !Array.isArray(booking.pilgrims))
    throw new BookingError('Unknown data format. Your records have been left unchanged.');
  return booking;
}
export const getPilgrims = async () => (await getAllBookingData()).pilgrims;
export const getGeneralDetails = async () => (await getAllBookingData()).generalDetails;

// Serialize read-modify-write across every open extension page.
function change(edit) {
  return navigator.locks.request('quickfill-booking', async () => {
    const booking = await getAllBookingData();
    edit(booking);
    await chrome.storage.local.set({booking});
    return booking;
  });
}
function checked(kind,input) {
  const {data,errors} = validate(kind,input);
  if (Object.keys(errors).length) throw new BookingError('Check the highlighted fields.',errors);
  return data;
}
function savePilgrim(id,input) {
  return change(({pilgrims}) => {
    const data = checked('pilgrim',input);
    const current = pilgrims.find(p => p.id === id);
    if (id !== null && !current) throw new BookingError('This pilgrim was removed. Reopen the popup.');
    if (!current && pilgrims.length >= limit) throw new BookingError('Six pilgrims are already saved.');
    if (pilgrims.some(p => p !== current && p.idProofType === data.idProofType && p.idProofNumber === data.idProofNumber))
      throw new BookingError('Duplicate document.',{idProofNumber:'This document is already saved.'});
    const now = new Date().toISOString();
    if (current) Object.assign(current,data,{updatedAt:now});
    else pilgrims.push({...data,id:crypto.randomUUID(),createdAt:now,updatedAt:now});
  });
}
export const addPilgrim = input => savePilgrim(null,input);
export const updatePilgrim = (id,input) => {
  if (!id) throw new BookingError('Select a pilgrim to edit.');
  return savePilgrim(id,input);
};
export const deletePilgrim = id => change(booking => {
  booking.pilgrims = booking.pilgrims.filter(p => p.id !== id);
});
export const saveGeneralDetails = input => change(booking => {
  booking.generalDetails = checked('general',input);
});
export const clearPassengerData = () => navigator.locks.request('quickfill-booking',async () => {
  await chrome.storage.local.remove('booking');
  return getAllBookingData();
});
