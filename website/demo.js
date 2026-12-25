(() => {
  const profiles = ['Asha','Kiran','Leela','Mohan','Nila','Ravi'];
  const get = id => document.getElementById(id);
  const count = get('tickets'), people = get('people'), watch = get('watch');
  const fields = () => Array.from(people.querySelectorAll('select'));
  let timer, step = 0;
  function stop() {
    clearTimeout(timer);
    watch.textContent = 'Play walkthrough';
    step = 0;
  }
  function render(fill = false) {
    const rows = fields();
    const chosen = new Set(rows.map(row => row.value).filter(Boolean));
    const ready = chosen.size === rows.length;
    get('fill').disabled = !ready;
    get('result').replaceChildren(...rows.map((row,i) => {
      for (const option of row.options) option.disabled = !option.selected && chosen.has(option.value);
      const line = document.createElement('div');
      const value = document.createElement('strong');
      value.textContent = fill && ready ? row.value + ' / Sample ' + row.selectedIndex : 'Empty';
      line.append('Row ' + (i+1),value);
      return line;
    }));
    get('progress').textContent = fill && ready ? 'Check every row. No ticket has been booked.' :
      chosen.size + ' of ' + rows.length + ' assigned. ' + (ready ? 'Try QuickFill to preview the order.' : 'Choose a different pilgrim for each ticket.');
  }
  function reset() {
    stop();
    people.replaceChildren();
    for(let i=1;i<=Number(count.value);i++){
      const label = document.createElement('label'), row = document.createElement('select');
      row.add(new Option('Choose profile',''));
      profiles.forEach(name => row.add(new Option(name,name)));
      row.onchange = () => { stop(); render(); };
      label.append('Ticket ' + i,row);
      people.append(label);
    }
    render();
  }
  profiles.forEach((_,i) => count.add(new Option(i+1,i+1)));
  count.value = '3';
  count.onchange = get('reset').onclick = reset;
  get('fill').onclick = () => { stop(); render(true); };
  function advance(){
    const rows = fields();
    if(step === rows.length){ stop(); render(true); return; }
    rows[step].value = profiles[rows.length-1-step];
    step++;
    render();
    watch.textContent = 'Pause';
    timer = setTimeout(advance,1500);
  }
  watch.onclick = () => {
    if(watch.textContent === 'Pause'){clearTimeout(timer); watch.textContent='Resume'; return;}
    if(!step)reset();
    advance();
  };
  reset();
  document.querySelector('.trainer').hidden = false;
})();
