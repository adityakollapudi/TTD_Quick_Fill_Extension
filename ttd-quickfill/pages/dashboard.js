import {categories, bookingUrl} from '../scripts/common.js';
import {card, placeholderButton} from '../components/cards.js';
import {generalFields,limit} from '../scripts/validation.js';

const escape = value => String(value).replaceAll('&','&amp;').replaceAll('<','&lt;')
  .replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');

function pilgrimCard(p) {
  const tail = p.idProofNumber.slice(-Math.min(4,p.idProofNumber.length-2));
  return `<article class="person" data-id="${escape(p.id)}">
    <div><strong>${escape(p.name)}</strong>
    <p>${escape(p.age)} yrs · ${escape(p.gender)}</p>
    <p>${escape(p.idProofType)} · •••• ${escape(tail)}</p></div>
    <div><button data-action="edit">Edit</button><button class="danger" data-action="delete">Delete</button></div>
  </article>`;
}

export function dashboard(category, {pilgrims=[],generalDetails=null} = {}) {
  const full = pilgrims.length >= limit;
  const list = pilgrims.length ? pilgrims.map(pilgrimCard).join('') :
    '<div class="empty"><strong>No pilgrims added</strong><p>Add each name exactly as it appears on the ID.</p></div>';
  const details = Object.entries(generalFields).map(([key,label]) =>
    `<dt>${label}</dt><dd>${escape(generalDetails?.[key] || (key==='country'?'India':'—'))}</dd>`).join('');
  return `<section class="hero">
    <span class="eyebrow">TTD QUICKFILL</span><h1>${categories[category]}</h1>
    <p>One list shared across all booking categories.</p>
    <div class="hero-meta"><span>${pilgrims.length} / ${limit} pilgrims</span><span>Local storage only</span></div>
  </section>
  <div class="actions"><button class="primary" data-action="quickfill">Data-entry assistance</button>
  <a class="secondary" href="${bookingUrl}" target="_blank" rel="noopener noreferrer">Open Booking Page ↗</a></div>
  ${card('Pilgrims',list + `<button class="secondary wide" data-action="add" ${full?'disabled':''}>+ Add Pilgrim</button>
  ${full?'<p>Six pilgrims saved. Remove one to add another.</p>':''}`,`<span class="count">${pilgrims.length}/6</span>`)}
  ${card('General Details','<dl>'+details+'</dl>',`<button class="secondary" data-action="general">${generalDetails?'Edit':'Add details'}</button>`)}
  ${card('Getting started','<p>Save your profiles here. Live assistance requires verified form mappings. Try the three modes using synthetic data.</p>')}`;
}


