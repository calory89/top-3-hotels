// Catalogue blocks are inert JSON. Only a selected destination becomes JS hotel objects.
let catalogueDictionary=null,catalogueSelection=0;
function unpackCatalogue(value){
  if(Array.isArray(value)){
    if(value[0]===-1)return value.slice(1).map(unpackCatalogue);
    const keys=catalogueDictionary[1][value[1]],result={};
    keys.forEach((key,i)=>{result[key]=unpackCatalogue(value[i+2]);});return result;
  }
  if(value&&typeof value==='object')return catalogueDictionary[0][value.s];
  return value;
}
function readCatalogueCity(id){
  if(HOTELS[id])return;
  if(!catalogueDictionary)catalogueDictionary=JSON.parse($('catalogue-dictionary').textContent);
  const data=unpackCatalogue(JSON.parse($('catalogue-'+id).textContent));
  if(data.id!==id||data.hotels.length!==3)throw Error('Invalid city catalogue');
  HOTELS[id]=data;
}
const renderLoadedCity=renderCity;
renderCity=function(id,announce=true){
  if(!destinationById(id))return;
  const selection=++catalogueSelection;
  if(!HOTELS[id]&&!$('catalogue-'+id)){
    closeOptions();$('catalogue-status').hidden=false;
    $('catalogue-status').textContent='Finishing the catalogue download…';
    document.addEventListener('DOMContentLoaded',()=>{if(selection===catalogueSelection)renderCity(id,announce);},{once:true});
    return;
  }
  readCatalogueCity(id);$('catalogue-status').hidden=true;renderLoadedCity(id,announce);
};
