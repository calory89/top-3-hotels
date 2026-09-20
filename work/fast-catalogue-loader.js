// Only Rome is needed to render the first screen. The full catalogue remains available.
const catalogueRequests=new Map();
let catalogueSelection=0, retryCity=null;
const renderLoadedCity=renderCity;
function loadCatalogueCity(city){
  if(HOTELS[city.id])return Promise.resolve();
  if(catalogueRequests.has(city.file))return catalogueRequests.get(city.file);
  const controller=new AbortController();
  const timer=setTimeout(()=>controller.abort(),15000);
  const task=fetch(new URL(city.file,location.href).href,{signal:controller.signal})
    .then(response=>{if(!response.ok)throw Error('Catalogue unavailable');return response.json();})
    .then(data=>{
      if(!data[city.id]||!Array.isArray(data[city.id].hotels)||data[city.id].hotels.length!==3)throw Error('Incomplete catalogue');
      Object.assign(HOTELS,data);
    }).finally(()=>{clearTimeout(timer);catalogueRequests.delete(city.file);});
  catalogueRequests.set(city.file,task);return task;
}
renderCity=async function(id,announce=true){
  const city=destinationById(id);if(!city)return;
  const request=++catalogueSelection;
  closeOptions();retryCity=null;$('catalogue-retry').hidden=true;
  if(HOTELS[id]){
    $('cards').removeAttribute('aria-busy');$('catalogue-status').hidden=true;
    renderLoadedCity(id,announce);return;
  }
  $('catalogue-status').hidden=false;
  $('catalogue-status').textContent='Opening the three stays in '+city.city+'…';
  $('cards').setAttribute('aria-busy','true');
  try{
    await loadCatalogueCity(city);
    if(request!==catalogueSelection)return;
    renderLoadedCity(id,announce);$('catalogue-status').hidden=true;
  }catch(error){
    console.warn("Catalogue load failed",error.name,error.message);
    if(request!==catalogueSelection)return;
    retryCity=id;$('catalogue-retry').hidden=false;
    $('catalogue-status').textContent='Could not load '+city.city+'. Your current hotels and trip are still here. Check your connection and try again.';
    const previous=destinationById(currentCity);$('destination').value=previous.city+', '+previous.country;
  }finally{if(request===catalogueSelection)$('cards').removeAttribute('aria-busy');}
};
$('catalogue-retry').addEventListener('click',()=>{if(retryCity)renderCity(retryCity);});
