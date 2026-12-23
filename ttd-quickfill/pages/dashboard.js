import { categories, bookingUrl } from '../scripts/common.js';
import { card, placeholderButton } from '../components/cards.js';

export function dashboard(category) {
  return `<section class="hero">
    <span class="eyebrow">WELCOME TO TTD QUICKFILL</span>
    <h1>${categories[category]}</h1>
    <p>Prepare your booking details ahead of quota release.</p>
    <div class="hero-meta"><span>0 / 6 pilgrims</span><span class="phase"><i></i> Foundation ready</span></div>
  </section>
  <div class="actions">
  ${placeholderButton('QuickFill','quickfill',true)}
  <a class="secondary" href="${bookingUrl}" target="_blank" rel="noopener noreferrer">Open Booking Page ↗</a>
  </div>
  ${card('Pilgrims', `<div class="empty"><span class="empty-icon" aria-hidden="true">♙</span>
  <strong>No pilgrims added</strong><p>Passenger profiles will be available in Phase 2.</p>
  ${placeholderButton('+ Add Pilgrim','add')}</div>`, '<span class="count">0/6</span>')}
  ${card('General Details', `<p class="muted">Preview only · profile saving arrives in Phase 2.</p>
  <fieldset disabled class="form-grid">
  ${[['Mobile Number','Mobile number'],['Email ID','Email address'],['City','City'],['State','State'],['Country','India'],['Pincode','Pincode'],['Gothram','If required']].map(([label,value]) =>
    `<label>${label}<input type="text" name="${label.toLowerCase().replaceAll(' ','-')}" placeholder="${value}" ${label==='Country'?'value="India"':''}></label>`).join('')}
  </fieldset>`)}
  ${card('Getting started', '<ol><li>Choose your booking category.</li><li>Review the profile setup preview.</li><li>Open the official TTD booking portal.</li></ol>')}
  `;
}

