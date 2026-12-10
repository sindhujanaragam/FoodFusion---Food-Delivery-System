const DEMO_CUSTOMER = { latitude: 17.3850, longitude: 78.4867 };
const DEMO_POSITIONS = [
    [35, 31], [66, 34], [25, 70], [78, 20], [17, 48], [57, 25], [73, 69]
];
let demoRestaurants = [];
let showNearbyOnly = false;
let simulationTimer = null;

window.addEventListener('DOMContentLoaded', async () => {
    updateCartCount();
    await loadDemoRestaurants();
});

async function loadDemoRestaurants(){
    try {
        const response = await apiGet('/restaurants');
        demoRestaurants = Array.isArray(response) ? response : [];
    } catch (e) {
        demoRestaurants = [];
        document.getElementById('restaurantList').innerHTML = `<div class="restaurant-route-item">Unable to load restaurants. Start the FoodFusion backend first.</div>`;
    }
    renderDemoMap();
}

function distanceKm(a,b){
    const R=6371, dLat=(b.latitude-a.latitude)*Math.PI/180, dLon=(b.longitude-a.longitude)*Math.PI/180;
    const x=Math.sin(dLat/2)**2 + Math.cos(a.latitude*Math.PI/180)*Math.cos(b.latitude*Math.PI/180)*Math.sin(dLon/2)**2;
    return R*2*Math.atan2(Math.sqrt(x),Math.sqrt(1-x));
}

function renderDemoMap(){
    const pins=document.getElementById('restaurantPins');
    const list=document.getElementById('restaurantList');
    const route=document.getElementById('routeLayer');
    pins.innerHTML=''; route.innerHTML=''; list.innerHTML='';

    let nearby=0, far=0;
    const visible=[];
    demoRestaurants.forEach((restaurant,index)=>{
        const hasCoordinates=Number.isFinite(Number(restaurant.latitude)) && Number.isFinite(Number(restaurant.longitude));
        const demoDistance=hasCoordinates ? distanceKm(DEMO_CUSTOMER,{latitude:Number(restaurant.latitude),longitude:Number(restaurant.longitude)}) : [2.1,3.4,4.1,7.8,9.5][index] || 6.5;
        const isNearby=demoDistance<=5;
        if(isNearby) nearby++; else far++;
        if(showNearbyOnly && !isNearby) return;
        visible.push({restaurant,index,distance:demoDistance,isNearby});
        const [left,top]=DEMO_POSITIONS[index%DEMO_POSITIONS.length];
        const pin=document.createElement('div');
        pin.className=`map-pin restaurant-pin ${isNearby?'':'far'}`;
        pin.style.left=`${left}%`; pin.style.top=`${top}%`;
        pin.innerHTML=`<span class="pin-icon">🍴</span><span class="pin-label">${esc(restaurant.name||'Restaurant')}<br><span class="restaurant-distance">${isNearby?'Nearby':'Far / Cancelled'} · ${demoDistance.toFixed(1)} km</span></span>`;
        pins.appendChild(pin);
        const item=document.createElement('div');
        item.className='restaurant-route-item';
        item.innerHTML=`<div><strong>${esc(restaurant.name||'Restaurant')}</strong><small>${esc(restaurant.cuisine||'Food')} · ${demoDistance.toFixed(1)} km from customer</small></div><span class="route-status ${isNearby?'nearby':'far'}">${isNearby?'✓ INCLUDED':'✕ CANCELLED'}</span>`;
        list.appendChild(item);
        if(isNearby) addRouteLine(48,47,left,top,false);
    });
    addRouteLine(60,55,48,47,false);
    document.getElementById('nearbyCount').textContent=nearby;
    document.getElementById('farCount').textContent=far;
    document.getElementById('feeValue').textContent=`₹${nearby ? 35 + Math.max(0,nearby-2)*10 : 35}`;
}

function addRouteLine(x1,y1,x2,y2,isFar){
    const line=document.createElement('div'); line.className=`route-line ${isFar?'far':''}`;
    const dx=x2-x1,dy=y2-y1,len=Math.sqrt(dx*dx+dy*dy),angle=Math.atan2(dy,dx)*180/Math.PI;
    line.style.left=`${x1}%`; line.style.top=`${y1}%`; line.style.width=`${len}%`; line.style.transform=`rotate(${angle}deg)`;
    document.getElementById('routeLayer').appendChild(line);
}

function showAllRestaurants(){showNearbyOnly=false;setActive('allButton');renderDemoMap();}
function showNearbyRestaurants(){showNearbyOnly=true;setActive('nearbyButton');renderDemoMap();}
function setActive(id){document.querySelectorAll('.demo-button').forEach(b=>b.classList.remove('active'));document.getElementById(id)?.classList.add('active');}

function simulateDelivery(){
    if(simulationTimer) return;
    setActive('simulateButton');
    const pin=document.getElementById('partnerPin');
    const badge=document.getElementById('simulationBadge'); badge.classList.remove('hidden');
    let step=0;
    const path=[[60,55],[56,53],[52,51],[48,47]];
    simulationTimer=setInterval(()=>{
        if(step>=path.length){clearInterval(simulationTimer);simulationTimer=null;badge.textContent='✓ Demo delivery route completed';return;}
        pin.style.left=`${path[step][0]}%`;pin.style.top=`${path[step][1]}%`;step++;
    },900);
}

function updateCartCount(){try{const cart=JSON.parse(localStorage.getItem('foodfusion_cart')||'[]');document.getElementById('cartCount').textContent=cart.reduce((n,i)=>n+Number(i.quantity||0),0);}catch{document.getElementById('cartCount').textContent='0';}}
function esc(v){return String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[c]));}
