import {categories,bookingUrl} from '../scripts/common.js';
import {card} from '../components/cards.js';
import {generalFields,limit} from '../scripts/validation.js';
import {displayValue} from '../scripts/privacyManager.js';
import {categoryPreparation} from '../components/categoryPreparation.js';
import {setupCard} from '../components/setupWizard.js';
import {t} from '../scripts/uiLocale.js';
export function dashboard(category,booking={},state={setupComplete:true}){
  const {pilgrims=[],generalDetails=null}=booking;
  const full=pilgrims.length>=limit;
  const list=pilgrims.length?'<div id="pilgrim-list"></div>':'<div class="empty"><strong>No pilgrims added</strong><p>Add each name exactly as it appears on the ID.</p></div>';
  const details=Object.entries(generalFields).map(([key,label])=>'<dt>'+label+'</dt><dd data-general="'+key+'">-</dd>').join('');
  return `<section class="hero"><div><h1>${categories[category]??categories.pilgrim}</h1>
  <p>One list shared across all booking categories.</p></div><div class="hero-meta"><span>${pilgrims.length} / ${limit} ${t('pilgrims')}</span><span>Local storage only</span></div></section>
  ${setupCard(booking,state)}
  <div class="actions"><button class="primary" data-action="quickfill">Data-entry assistance</button><a class="secondary" href="${bookingUrl}" target="_blank" rel="noopener noreferrer">Open Booking Page</a></div>
  <div class="profiles-grid">${card('Pilgrims',list+`<button class="secondary wide" data-action="add" ${full?'disabled':''}>+ Add Pilgrim</button>`,`<span class="count">${pilgrims.length}/6</span>`)}
  ${card('General Details','<dl>'+details+'</dl><button class="secondary wide" data-action="reveal-general">Show contact details</button>',`<button class="secondary" data-action="general">${generalDetails?'Edit':'Add details'}</button>`)}
  </div>${categoryPreparation(category,booking)}<div id="integration-panel"></div>
  ${card('Getting started','<p>Save details, open the official Special Entry Darshan or Arjitha Seva details form, select the saved pilgrim for each row and choose QuickFill, Quick Paste or Type Assist. Review every field and continue manually. Other categories remain read-only.</p>')}`;
}
function node(tag,text){const e=document.createElement(tag);e.textContent=text;return e;}
function button(action,label){const e=node('button',t(label));e.type='button';e.dataset.action=action;return e;}
export function populateDashboard(root,booking,revealed=new Set(),generalRevealed=false){
  const {pilgrims=[],generalDetails=null}=booking??{};
  const list=root.querySelector('#pilgrim-list');
  if(list){
    list.replaceChildren();
    pilgrims.forEach((p,i)=>{
      const show=revealed.has(p.id), article=node('article','');article.className='person';article.dataset.id=p.id;
      const metadata=node('div','');
      metadata.append(node('strong',show?p.name:t('Pilgrim')+' '+(i+1)),node('p',p.age+' '+t('yrs')+' · '+t(p.gender)),node('p',t(p.idProofType)+' · '+displayValue('idProofNumber',p.idProofNumber,show)));
      const actions=node('div','');const del=button('delete','Delete');del.className='danger';
      actions.append(button('reveal-pilgrim',show?'Hide details':'Show details'),button('edit','Edit'),del);
      article.append(metadata,actions);list.append(article);
    });
  }
  for(const e of root.querySelectorAll('[data-general]')){
    const key=e.dataset.general,value=displayValue(key,generalDetails?.[key],generalRevealed);e.textContent=!generalRevealed&&['Hidden','Hidden email'].includes(value)?t(value):value;
  }
  const toggle=root.querySelector('[data-action="reveal-general"]');
  if(toggle){toggle.disabled=!generalDetails;toggle.textContent=t(generalRevealed?'Hide contact details':'Show contact details');}
}
