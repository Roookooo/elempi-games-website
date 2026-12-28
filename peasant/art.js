const D='#00000038', W='#8a5a35'
const shapes={
  log: (a, b) => `<path d="M3 13 20 5C29 1 35 17 27 20L11 28" fill="${a}"/><path d="m8 23 22-10q2 5-4 8l-16 7Z" fill="${D}"/><path d="m7 13 16-7m-13 9 12-6" stroke="${b}" stroke-width="1.5"/><path d="m15 17 6-3m-4 7 10-5" stroke="#63371e" stroke-width="2"/><ellipse cx="8" cy="20" rx="7" ry="9" transform="rotate(-20 8 20)" fill="${b}" stroke="#8a512c" stroke-width="1.6"/><path fill="none" stroke="#b17443" stroke-width="2" d="M8 21Q5 16 9 17C13 18 12 26 7 24Q4 23 4 18"/>`,
  rock: (a, b) => `<path d="M5 23 7 13l7-5 9 3 4 8-3 5z" fill="${a}"/><path d="M7 13l7-5 9 3-7 4z" fill="${b}"/><path d="M16 15l7-4 4 8-3 5h-7z" fill="${D}"/>`,
  ore: (a, b) => `<path d="M5 23 7 13l7-5 9 3 4 8-3 5z" fill="${a}"/><path d="M16 15l7-4 4 8-3 5h-7z" fill="${D}"/><g fill="${b}"><path d="m9 14 3-2 2 3-3 2zM17 18l3-2 3 2-2 3zM9 20l3-1 1 3H9zM17 11l2-1 2 1-2 2z"/></g>`,
  fish: (a, b) => `<path fill="${b}" d="m11 10 4-6 6 6 6 6-12 11-2-5"/><path fill="${a}" d="M1 17Q9 2 24 14L31 8Q28 16 31 23L24 19Q8 30 1 17"/><path fill="${b}" d="M1 17Q14 21 25 16L22 20Q8 30 1 17"/><path d="M11 11q-3 6 0 11m6-10 2 2m-5 1 2 1m5-2 1 1" stroke="#405570" fill="none" stroke-width="1.7"/><circle cx="6.5" cy="15.5" r="2" fill="#212441"/><circle cx="7" cy="15" r=".8" fill="#fff"/>`,
  turnip: (a, b) => `<path d="M16 28c-1-3-9-4-9-10 0-5 5-6 9-6s9 1 9 6c0 6-8 7-9 10z" fill="${a}"/><path d="M7.300 16C8 12.500 12 12 16 12s8 .5 8.700 4c-5 2.500-12 2.500-17.400 0z" fill="${b}"/><path d="M16 12c-6-1-7-5-6-8 4 1 6 3 6 8zm0 0c0-5 3-8 7-8 0 4-2 8-7 8z" fill="#8fae52"/>`,
  wheat: (a, b) => `<path d="M16 29V13" stroke="${b}" stroke-width="2"/><g fill="${a}"><ellipse cx="16" cy="6" rx="2.600" ry="4"/><ellipse cx="11.500" cy="11" rx="2.500" ry="4" transform="rotate(-28 11.500 11)"/><ellipse cx="20.500" cy="11" rx="2.500" ry="4" transform="rotate(28 20.500 11)"/><ellipse cx="11.500" cy="18" rx="2.500" ry="4" transform="rotate(-28 11.500 18)"/><ellipse cx="20.500" cy="18" rx="2.500" ry="4" transform="rotate(28 20.500 18)"/></g>`,
  plank: (a, b) => `<path d="m4 12 18-5 6 4-18 5z" fill="${a}"/><path d="m4 12 6 4v4l-6-4zM10 16l18-5v4l-18 5z" fill="${b}"/><path d="m4 19 6 4 18-5v4l-18 5-6-4z" fill="${a}"/>`,
  bar: (a, b) => `<path d="m1 22 3-10 18-7 6 3 3 10-18 9Z" fill="${a}"/><path d="M4 12 22 5 28 8 10 15Z" fill="${b}"/><path d="M10 15 28 8 31 18 13 27Z" fill="${D}"/><path d="m7 13 10-4m-5 7 14-6" stroke="#fff5c8" stroke-width="1.3"/><path d="m2 20 10 4 18-8" stroke="${D}" stroke-width="2" fill="none"/>`,
  nails: (a, b) => `<g stroke="${a}" stroke-width="2.600" stroke-linecap="round"><path d="M9 8v17M16 6v20M23 8v17"/></g><g stroke="${b}" stroke-width="3" stroke-linecap="round"><path d="M6.500 8h5M13.500 6h5M20.500 8h5"/></g>`,
  bowl: (a, b) => `<path d="M4 15h24c0 7-5 11-12 11S4 22 4 15z" fill="${b}"/><ellipse cx="16" cy="15" rx="12" ry="4" fill="${a}"/><circle cx="12" cy="15" r="1.800" fill="#f0e0c0"/><circle cx="19" cy="14.500" r="1.800" fill="#8fae52"/><path d="M12 9c-2-2 2-3 0-6M19 9c-2-2 2-3 0-6" stroke="#f6e8d2" stroke-width="1.300" fill="none" opacity=".6"/>`,
  gem: (a, b) => `<path fill="${a}" d="M1 12 8 4H24L31 12 16 29Z"/><path fill="${b}" d="M1 12 8 4H24L31 12Z"/><path fill="#fff4dd" d="M4 11 9 5H15L9 11Z"/><path fill="${D}" d="m9 12 7-8 7 8-7 17ZM23 12 31 12 16 29Z"/><path fill="${b}" d="M9 12H16L16 29Z"/>`,
  axe: (a, b) => `<path d="M5 28 21 5" stroke="#925438" stroke-width="5" stroke-linecap="round"/><path d="m6 26 13-19" stroke="#edb879" stroke-width="2"/><path fill="${a}" d="M9 6 13 1 18 5Q25 4 30 9L25 20Q20 14 15 13L15 10Z"/><path fill="${b}" d="M11 5 13 2 17 6 24 6 19 8ZM28 8 31 9 26 21 22 17Z"/><path fill="${D}" d="m16 11 4-2 6 4-3 4-9-4Z"/><circle cx="18" cy="8" r="1.7" fill="#604044"/><path stroke="#4d3344" stroke-width="2" d="m5 22 6 3M3 25l6 3"/>`,
  hammer: (a, b) => `<path stroke="#9e5534" stroke-width="6" stroke-linecap="round" d="M6 27 19 10"/><path stroke="#f8be73" stroke-width="2" d="M6 26 19 9"/><path fill="${a}" d="m12 1 18 12-6 10L6 10z"/><path fill="${b}" d="m12 1 18 12-5 1L8 4Z"/><path fill="${D}" d="m25 14 5-1-6 10-5-3zM6 10l2-4 14 10-3 4z"/><path fill="#ffc874" d="m16 4 5 4-6 9-5-4Z"/><circle cx="15" cy="11" r="2" fill="#603f48"/>`,
  crown:()=>'<path d="M2 7l7 7 7-10 7 10 7-7-4 19H6z" fill="#ffcc72"/><path d="M6 22h20v4H6z" fill="#c38446"/><path d="M13 17l3-5 3 5-3 4" fill="#e35a48"/>',
  coat:(a,b)=>'<path d="M10 4 2 10l4 9 4-2v11h13V17l3 2 4-9-8-6z" fill="'+a+'"/><path d="M10 4l6 10 6-10M9 22h14" stroke="'+b+'" stroke-width="3" fill="none"/>',
  roll:(a,b)=>'<path d="M8 5h16v22H8z" fill="'+a+'"/><path d="M6 5h20M6 27h20M8 14l16-5M8 23l16-5" stroke="'+b+'" stroke-width="3"/>',
  brick:(a,b)=>'<path d="M3 13 22 6l7 5v10l-19 6-7-4z" fill="'+a+'"/><path d="M3 13 22 6l7 5-19 6z" fill="'+b+'"/>',
}
shapes.rope=()=>'<g fill="none" stroke="#eab575" stroke-width="3"><circle cx="14" cy="15" r="11"/><circle cx="14" cy="15" r="6"/><path d="M22 8q-2 17 8 19"/></g>'
shapes.seal=()=>'<path fill="#d53e4f" d="M9 16h14l3 15-10-6-10 6z"/><circle cx="16" cy="13" r="11" fill="#ff9779"/><circle cx="16" cy="13" r="8" fill="#bb3845"/><path fill="#ffce78" d="M10 10l4 2 2-5 2 5 4-2-2 7h-8z"/>'
shapes.sword=()=>'<path stroke="#b46b42" stroke-width="4" d="M3 29l8-8"/><path fill="#d0e0ec" d="M8 19L23 4l7-2-2 8-14 15z"/><path stroke="#ffbf55" stroke-width="4" d="M4 16l13 13"/>'
shapes.boot=()=>'<path fill="#bb734b" d="M5 3h16l-3 15 11 4v6H6z"/><path stroke="#fed380" stroke-width="4" d="M4 6h18M5 26h24"/>'
shapes.helmet=()=>'<path fill="#9ebad0" d="M4 20V14a12 12 0 0124 0v12l-8 3V16H12v13l-8-4Z"/><path stroke="#f6c465" stroke-width="3" d="M3 14h26M16 2v20"/><path d="M8 11Q9 6 13 6" stroke="#e1f4ff" stroke-width="2" fill="none"/>'
shapes.gloves=()=>'<path fill="#cf8653" d="M8 24 2 14q0-5 5-2l3 4V5q2-4 4 0v7h1V3q2-4 4 0v9h1V5q2-4 4 0v9h1V9q2-4 4 0l-2 12-4 5H9Z"/><path fill="#ffca77" d="M8 23h16v7H8z"/><path stroke="#a9573c" stroke-width="2" d="M8 26h16"/>'
shapes.lunchbox=()=>'<path stroke="#ffc37b" fill="none" stroke-width="3" d="M10 10V5h12v5"/><rect x="2" y="9" width="28" height="19" rx="4" fill="#aa5b42"/><rect x="2" y="9" width="28" height="8" rx="3" fill="#e99a5c"/><path fill="#ffdf95" d="M13 14h6v7h-6Z"/>'
shapes.chair=()=>'<path d="M5 3h4v26H5zm19 13h3v13h-3z" fill="#be7446"/><path d="M8 5h14v8H8z" fill="#e9a761"/><path fill="#985034" d="M7 17h21v5H7z"/><path fill="#f3bf80" d="M7 16h21v3H7z"/><path stroke="#ffd679" stroke-width="2" d="m25 11 4-4m-3 7 5-1"/>'
shapes.cart=()=>'<path d="m1 8 21 3-4 12H5z" fill="#c47b4c"/><path stroke="#ffd492" stroke-width="3" d="m1 8 21 3m-19 2 17 2m-4 5 15-6"/><circle cx="11" cy="23" r="7" fill="#422d35" stroke="#dd9c65" stroke-width="2"/><circle cx="11" cy="23" r="2" fill="#ffd492"/>'
shapes.box=()=>'<path fill="#ac6b50" d="M3 13h26v16H3z"/><path fill="#e8a455" d="M2 10h28v6H2z"/><path stroke="#563847" stroke-width="3" d="M8 13h16"/><path fill="#f8e6c6" d="M9 3 21 1l2 11H11z"/><path stroke="#618b74" fill="none" stroke-width="2" d="m13 7 3 2 3-5"/><path fill="#f6bd65" d="m16 18 4 4-4 4-4-4z"/>'
const art={
 Chairs:['chair'],Carts:['cart'],Boxes:['box'],
 Helmet:['helmet'],Armor:['coat','#76aca3','#e5b168'],Boots:['boot'],Gloves:['gloves'],Lunchbox:['lunchbox'],Hat:['crown'],
 Logs:['log','#b97241','#ffd48f'],Stone:['rock','#acaab9','#ece3e1'],
 Turnips:['turnip','#ffe5db','#de639d'],Planks:['plank','#f1b067','#ac6536'],
 Ore:['ore','#926f74','#a9d8e6'],Iron:['bar','#90a7bc','#deefff'],
 Flax:['wheat','#8cc789','#d6baed'],Rope:['rope'],Fish:['fish','#85ccd1','#ff9885'],
 Stew:['bowl','#ef9c49','#af5e44'],Bricks:['brick','#df7958','#ffb976'],
 Cloth:['roll','#ab80d5','#ecceff'],Nails:['nails','#a6bbc9','#ddefff'],
 Tools:['hammer','#a8b7c3','#eff6ff'],Seals:['seal'],Head:['crown'],
 Body:['coat','#76aca3','#e5b168'],Weapon:['sword'],Feet:['boot'],
 Ring:['gem','#9b6bcc','#efc2ff'],Tool:['axe','#94bbd2','#fff6db']
}
function icon(key){
 if(!Object.hasOwn(art,key))return ''
 const [shape,a,b]=art[key]
 return '<svg class="icon" aria-hidden="true" viewBox="0 0 32 32">'+shapes[shape](a,b)+'</svg>'
}
