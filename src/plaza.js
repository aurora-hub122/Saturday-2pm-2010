import { PLACES } from './memories.js';

export const FLOORS = [
  { id: '1F', name: 'Meet & linger', note: 'A peach soda after school. A bakery that stays open late.', event: 'Opening treat: a free peach-soda sticker with your first drink.', color: '#e6b2be' },
  { id: '2F', name: 'Make & remember', note: 'A first camera. A notebook for all the plans still to come.', event: 'Lens & Light is printing your first photo for free this weekend.', color: '#e5c79b' },
  { id: '3F', name: 'Listen & discover', note: 'A listening booth and a shop window to dream in.', event: 'Side B is hosting a listening party at 3:30. Bring a friend.', color: '#bdc3d7' },
  { id: '4F', name: 'One more round', note: 'Stay for the credits. Try again at the claw machine.', event: 'The new cinema has its first Saturday matinee today.', color: '#d7b4ce' },
  { id: '5F', name: 'A little more sky', note: 'The river looks different from up here. There is room to stay.', event: 'A little live set starts at four in the Roof Garden.', color: '#b1cdbb' },
];

export function mallDirectory(floorId, previewId, destination) {
  const floor = FLOORS.find(item => item.id === floorId) || FLOORS[0];
  const shops = PLACES.filter(place => place.floor === floor.id);
  const preview = shops.find(place => place.id === previewId) || shops[0];
  const saved = PLACES.find(place => place.id === destination);
  return `<section class="mall-directory" aria-label="Sunny Plaza mall directory">
    <header class="mall-header"><img src="illustrations/sunny-plaza.svg" alt="Sunny Plaza: a pink shopping mall with arched windows, a sun logo, and opening bunting"><div><small>YOUR OPENING-WEEKEND GUIDE</small><h3>Find your new<br>Saturday spot.</h3><p>Five floors to explore. Pick a floor, then a shop.</p></div></header>
    <div class="mall-floor-tabs" role="group" aria-label="Choose a mall floor">${FLOORS.map(item => `<button data-task="mallFloor" data-id="${item.id}" aria-pressed="${floor.id === item.id}" aria-label="${item.id}: ${item.name}"><b>${item.id}</b><span>${item.name}</span>${saved?.floor === item.id ? '<i aria-label="Saved meeting spot">★</i>' : ''}</button>`).join('')}</div>
    <div class="mall-floor-heading"><div><small>SUNNY PLAZA / ${floor.id}</small><h4>${floor.name}</h4></div><span>Lift & escalators on every floor</span></div>
    <div class="mall-plan" style="--floor-color:${floor.color}" role="group" aria-label="${floor.id} floor plan; choose a shop">
      <svg class="mall-plan-base" viewBox="0 0 600 380" preserveAspectRatio="none" aria-hidden="true">
        <defs><pattern id="mall-tiles" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M0 24V0H24" fill="none" stroke="#d6bfc0" stroke-width=".6"/></pattern></defs>
        <rect x="14" y="14" width="572" height="352" rx="38" fill="#f5e8db" stroke="#b390a1" stroke-width="2"/><rect x="22" y="22" width="556" height="336" rx="32" fill="url(#mall-tiles)"/>
        <rect x="236" y="51" width="128" height="178" rx="58" fill="#dfd2cf" stroke="#b9a4ab" stroke-dasharray="3 4"/>
        <ellipse cx="300" cy="123" rx="36" ry="40" fill="#b3cac2"/><ellipse cx="300" cy="123" rx="24" ry="28" fill="#d4e2da"/>
        <path d="M273 129q27-25 54 0M278 114q22 22 44 0" stroke="#85aaa1" stroke-width="2" fill="none"/>
        <g fill="#9fb39a"><circle cx="46" cy="42" r="12"/><circle cx="554" cy="42" r="12"/><circle cx="46" cy="337" r="12"/><circle cx="554" cy="337" r="12"/></g>
        <g fill="#cb9f9d"><rect x="242" y="252" width="42" height="10" rx="4"/><rect x="316" y="252" width="42" height="10" rx="4"/></g>
        <g stroke="#aa8296" stroke-width="3" fill="#ead2dd"><rect x="258" y="283" width="26" height="39" rx="5"/><path d="m262 314 18-23m-18 16 18-23"/><rect x="314" y="283" width="31" height="39" rx="5"/><path d="M329 289v27"/></g>
        <path d="M269 365v-25h62v25" fill="#f5e8db" stroke="#b390a1" stroke-width="2"/>
      </svg>
      <span class="atrium-label">${floor.id === '5F' ? 'SKY GARDEN' : 'OPEN ATRIUM'}<small>${floor.id === '5F' ? 'River breeze' : 'Look up. All that light.'}</small></span>
      ${shops.map((place, i) => `<button class="mall-shop mall-shop-${i}" data-task="inspectPlace" data-id="${place.id}" aria-label="Explore ${place.name}" aria-pressed="${preview.id === place.id}" style="--shop-color:${place.color}"><span class="shop-window" aria-hidden="true">${place.icon}</span><small>${place.unit}</small><strong>${place.name}</strong><span>${place.category}</span>${destination === place.id ? '<b>★ Meeting here</b>' : '<b>Newly open</b>'}</button>`).join('')}
      <span class="mall-entry">${floor.id === '1F' ? 'SOUTH ENTRANCE' : 'ESCALATORS / LIFT'}</span>
    </div>
    <div class="mall-shop-detail" aria-live="polite"><span class="selected-shop-icon" style="background:${preview.color}" aria-hidden="true">${preview.icon}</span><div><small>${preview.floor} / ${preview.unit} / ${preview.category}</small><h4>${preview.name}</h4><p>${preview.description}</p><button class="detail-action" data-task="destination" data-id="${preview.id}">${destination === preview.id ? '✓ Meeting here' : 'Meet here'}</button></div></div>
    <p class="opening-perk"><span aria-hidden="true">✳</span> ${floor.event}</p>
    <div class="plaza-next"><small>A LITTLE MORE TO LOOK FORWARD TO</small><p>${floor.note}</p><span>East Wing · a bookshop & community studio · opening next spring</span></div>
    ${saved ? `<p class="mall-saved">★ Your plan: ${saved.name}, ${saved.floor}, at three. Sarah’s chat and your afternoon card will remember.</p>` : ''}
  </section>`;
}

export const TRANSIT_LINES = [
  { id: 'red', name: 'Red 01', color: '#bd6579', story: 'Old Town to Market Square. Familiar stops, with a new cinema just outside the station.' },
  { id: 'blue', name: 'Blue 02', color: '#648eaf', story: 'The riverside line. A new promenade is taking shape; its next two stations open next year.' },
  { id: 'gold', name: 'Gold 03', color: '#ae853e', story: 'The little neighbourhood line. The library and its new reading room are one stop away.' },
  { id: 'green', name: 'Green 04', color: '#578d75', story: 'The extension is being built. Next year, Sunny Plaza will be four stops from home, with an interchange at Library.' },
];

export function transitMapSVG(future, selected, route = 'bus12') {
  const opacity = id => id === selected ? '1' : '.6';
  const station = (x, y, color, extra = '') => `<circle cx="${x}" cy="${y}" r="5" fill="#fff9ed" stroke="${color}" stroke-width="3" ${extra}/>`;
  return `<div class="transit-map-viewport" tabindex="0" role="region" aria-label="City transit map; scroll sideways on a small screen"><svg class="transit-map" viewBox="0 0 640 410" role="img" aria-label="${future ? 'Next year: four metro stops from Home to Sunny Plaza on the new Green 04 extension, plus two new Blue 02 stations' : `Today: Red 01, Blue 02 and Gold 03 are open; Green 04 extensions are under construction. ${route === 'riverside' ? 'Follow the riverside walk from Home to Sunny Plaza.' : 'Take Bus 12 to South Gate and walk to Sunny Plaza.'}`}">
    <rect width="640" height="410" rx="18" fill="#eee6d9"/>
    <g stroke="#fff8ec" stroke-width="16"><path d="M0 72h640M0 180h640M0 270h640M0 365h640M55 0v410M180 0v410M410 0v410M555 0v410"/></g>
    <path d="M0 210Q140 175 260 215T640 203" fill="none" stroke="#c0d7d5" stroke-width="31"/><text x="505" y="217" fill="#5e8789" font-family="DotGothic16, monospace" font-size="13">RIVER WALK</text>
    <g data-line="red" opacity="${opacity('red')}" stroke="#bd6579" stroke-linecap="round" stroke-linejoin="round" fill="none"><path d="M55 310h510" stroke-width="7"/>${[55, 160, 290, 415, 565].map(x => station(x, 310, '#bd6579')).join('')}</g>
    <g data-line="blue" opacity="${opacity('blue')}" stroke="#648eaf" stroke-linecap="round" stroke-linejoin="round" fill="none"><path d="M290 47v263" stroke-width="7"/>${[47, 225, 310].map(y => station(290, y, '#648eaf')).join('')}<path data-extension="blue" d="M290 310v52h200" stroke-width="7" stroke-dasharray="${future ? 'none' : '8 9'}"/>${[385, 490].map(x => station(x, 362, '#648eaf')).join('')}</g>
    <g data-line="gold" opacity="${opacity('gold')}" stroke="#ae853e" stroke-linecap="round" stroke-linejoin="round" fill="none"><path d="M55 310V205h125V47" stroke-width="7"/>${[[55, 205], [180, 205], [180, 47]].map(([x, y]) => station(x, y, '#ae853e')).join('')}</g>
    <g data-line="green" opacity="${opacity('green')}" stroke="#578d75" stroke-linecap="round" fill="none"><path d="M30 130h80" stroke-width="7"/>${station(30, 130, '#578d75')}<path data-extension="green" d="M110 130h360" stroke-width="7" stroke-dasharray="${future ? 'none' : '8 9'}"/>${[110, 200, 290, 380, 470].map(x => station(x, 130, '#578d75')).join('')}</g>
    <g fill="#fff9ed" stroke="#6f6171" stroke-width="2"><circle cx="290" cy="310" r="8"/><circle cx="55" cy="310" r="8"/>${future ? '<circle cx="290" cy="130" r="8"/>' : ''}</g>
    <path class="today-route" d="${route === 'riverside' ? 'M110 130V205Q190 190 290 212T470 210V130' : 'M110 130v115h360'}" stroke="#805b72" stroke-width="4" fill="none" stroke-dasharray="3 6" opacity="${future ? '.25' : '1'}"/>
    ${route === 'bus12' ? '<path d="M470 245V130" stroke="#805b72" stroke-width="3" fill="none" stroke-dasharray="2 5"/>' : ''}
    <circle cx="470" cy="245" r="6" fill="#805b72" stroke="#fff9ed" stroke-width="2"/>
    <g fill="#67515f" font-family="DotGothic16, monospace" font-size="13"><text x="82" y="104" font-weight="bold">HOME</text><text x="438" y="103" font-weight="bold">SUNNY PLAZA</text><text x="180" y="157">East Field</text><text x="266" y="174">Library</text><text x="354" y="157">Arts Lane</text><text x="309" y="80">North Park</text><text x="128" y="28">Reading Room</text><text x="62" y="334">Old Town</text><text x="295" y="334">Market Sq.</text><text x="424" y="272">SOUTH GATE</text><text x="355" y="387">Promenade</text><text x="479" y="387">Pier</text><text x="150" y="235" fill="#805b72">${future ? 'Bus 12 still runs' : route === 'riverside' ? 'RIVER WALK / TODAY' : 'BUS 12 / TODAY'}</text><text x="485" y="179" fill="#805b72">WALK</text></g>
    <rect x="333" y="15" width="284" height="48" rx="8" fill="#faf4e8"/><text x="347" y="36" fill="#578d75" font-family="DotGothic16, monospace" font-size="13">${future ? 'GREEN 04 / FOUR STOPS TO GO' : 'GREEN 04 / WORK IN PROGRESS'}</text><text x="347" y="53" fill="#76685b" font-family="DotGothic16, monospace" font-size="12">${future ? 'New connections, more afternoons.' : 'A shorter trip, coming next year.'}</text>
  </svg></div><span class="transit-pan-hint">Swipe the map sideways to explore every stop.</span>`;
}
