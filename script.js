const CONFIG={SUPABASE_URL:"",SUPABASE_ANON_KEY:"",BUCKET:"product-images"}; // preencha com os dados do seu projeto Supabase
const CATS=["Fones e áudio","Celulares e acessórios","Informática","Games","Outros produtos tecnológicos"];
const STORES={ML:"Mercado Livre",SH:"Shopee"};
const $=id=>document.getElementById(id);
let pend=null,products=[],demo=true,cat="Todos",term="",col=null,editing=null,imgUrl="",canEdit=false,assets=null;
const ph=t=>"data:image/svg+xml,"+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><rect width="200" height="200" fill="#16181b"/><rect x="60" y="50" width="80" height="100" rx="14" fill="none" stroke="#28A9FF" stroke-width="4"/><text x="100" y="175" fill="#9aa0a8" font-size="12" text-anchor="middle" font-family="Arial">${t||"imagem demonstrativa"}</text></svg>`);
const DEMO=[["Produto de exemplo 1","Fones e áudio","ML"],["Produto de exemplo 2","Celulares e acessórios","SH"],["Produto de exemplo 3","Informática","ML"],["Produto de exemplo 4","Games","SH"],["Produto de exemplo 5","Outros produtos tecnológicos","SH"],["Produto de exemplo 6","Fones e áudio","ML"]].map((d,i)=>({id:"d"+i,name:d[0],category:d[1],store:d[2],price:null,link:"",image:""}));
const brl=n=>Number(n).toLocaleString("pt-BR",{style:"currency",currency:"BRL"});
const num=s=>{s=String(s).trim().replace(/[R$\s]/g,"");if(s.includes(","))s=s.replace(/\./g,"").replace(",",".");const n=parseFloat(s);return isFinite(n)&&n>=0?n:NaN};
const okUrl=u=>{try{return new URL(u).protocol==="https:"}catch{return false}};
let tt;function toast(m,err){const t=$("toast");t.textContent=m;t.className=err?"err":"";t.style.display="block";clearTimeout(tt);tt=setTimeout(()=>t.style.display="none",3200)}

function render(){
  const list=(demo?DEMO:products).filter(p=>(cat==="Todos"||p.category===cat)&&p.name.toLowerCase().includes(term));
  $("demonote").style.display=demo?"block":"none";
  const g=$("grid");g.textContent="";
  list.forEach(p=>{
    const c=document.createElement("article");c.className="card";
    const box=document.createElement("div");box.className="ph";
    const im=document.createElement("img");im.loading="lazy";im.alt=p.name;im.src=p.image||ph();im.onerror=()=>{im.onerror=null;im.src=ph("imagem indisponível")};
    const tg=document.createElement("span");tg.className="tag "+p.store;tg.textContent=STORES[p.store]||"Loja";
    box.append(im,tg);if(demo){const d=document.createElement("span");d.className="demo";d.textContent="DEMO";box.append(d)}
    const inf=document.createElement("div");inf.className="info";
    const nm=document.createElement("div");nm.className="name";nm.textContent=p.name;
    const ol=document.createElement("div");ol.className="old";ol.textContent=p.oldPrice?brl(p.oldPrice):"";
    const pr=document.createElement("div");pr.className="price";pr.textContent=p.price!=null?brl(p.price):"Preço de exemplo";
    const b=document.createElement("a");b.className="btn";b.textContent="Ver oferta";
    if(okUrl(p.link)){b.href=p.link;b.target="_blank";b.rel="noopener noreferrer sponsored"}else{b.className+=" off";b.title="Link ainda não cadastrado";b.onclick=e=>{e.preventDefault();toast("Este produto ainda não tem link de oferta.",1)}}
    inf.append(nm,ol,pr,b);c.append(box,inf);g.append(c);
  });
  $("empty").style.display=list.length?"none":"block";
  const ch=$("chips");ch.textContent="";
  ["Todos",...CATS].forEach(k=>{const e=document.createElement("button");e.className="chip"+(k===cat?" on":"");e.textContent=k;e.onclick=()=>{cat=k;render()};ch.append(e)});
  renderList();
}
$("q").addEventListener("input",e=>{term=e.target.value.trim().toLowerCase();render();});
$("q").addEventListener("keydown",e=>{if(e.key==="Enter")location.hash="#vitrine"});

function renderList(){
  const l=$("list");if(!l)return;l.textContent="";
  if(!products.length){l.innerHTML='<div class="empty">Nenhum produto cadastrado ainda.</div>';return}
  products.forEach(p=>{
    const r=document.createElement("div");r.className="item";
    const i=document.createElement("img");i.src=p.image||ph();i.onerror=()=>{i.onerror=null;i.src=ph()};
    const s=document.createElement("span");s.textContent=p.name+" · "+(STORES[p.store]||"");
    const e=document.createElement("button");e.className="btn ghost";e.textContent="Editar";e.onclick=()=>edit(p);
    const d=document.createElement("button");d.className="btn danger";d.textContent="Excluir";d.onclick=()=>del(p);
    r.append(i,s,e,d);l.append(r);
  });
}
function setPrev(u){imgUrl=u;const p=$("prev");p.textContent="";if(!u){p.textContent="sem imagem";return}
  const i=document.createElement("img");i.src=u;i.onerror=()=>{p.textContent="imagem inválida";imgUrl=""};p.append(i)}
function clearForm(){editing=null;["fn","fp","fo","fl","fi","ff"].forEach(k=>$(k).value="");$("fs").value="ML";$("fc").value=CATS[0];$("ftitle").textContent="Novo produto";setPrev("")}
function edit(p){editing=p;$("fn").value=p.name;$("fp").value=String(p.price).replace(".",",");$("fo").value=p.oldPrice?String(p.oldPrice).replace(".",","):"";$("fs").value=p.store;$("fc").value=p.category;$("fl").value=p.link||"";$("fi").value=/^https?:/.test(p.image||"")?p.image:"";$("ftitle").textContent="Editar produto";setPrev(p.image||"");$("adm").scrollTop=0}
async function save(){
  const name=$("fn").value.trim(),price=num($("fp").value),old=$("fo").value.trim()?num($("fo").value):null,link=$("fl").value.trim();
  if(!canEdit)return toast("Faça login para salvar.",1);
  if(!name)return toast("Informe o nome do produto.",1);
  if(isNaN(price))return toast("Preço inválido. Use o formato 199,90.",1);
  if(old!==null&&(isNaN(old)||old<=price))return toast("O preço anterior deve ser maior que o preço atual.",1);
  if(!okUrl(link))return toast("Link inválido: use um endereço começando com https://",1);
  const typed=$("fi").value.trim();if(typed&&typed!==imgUrl)setPrev(typed);
  if(typed&&!okUrl(typed))return toast("URL da imagem inválida.",1);
  const data={name,price,old_price:old,store:$("fs").value,category:$("fc").value,link,image:imgUrl,updated:new Date().toISOString()};
  try{
    if(editing){await api("PATCH","products?id=eq."+editing.id,data);await load();toast("Produto atualizado.")}
    else{await api("POST","products",data);await load();toast("Produto adicionado.")}
    clearForm();
  }catch(e){toast("Não foi possível salvar: "+(e.message||e.code||"erro"),1)}
}
async function del(p){if(pend!==p.id){pend=p.id;toast("Clique em Excluir de novo para confirmar.",1);setTimeout(()=>{if(pend===p.id)pend=null},4000);return}pend=null;try{await api("DELETE","products?id=eq."+p.id);await load();toast("Produto excluído.");if(editing&&editing.id===p.id)clearForm()}catch(e){toast("Não foi possível excluir.",1)}}

$("fi").addEventListener("change",e=>{const v=e.target.value.trim();if(v&&!okUrl(v))return toast("URL da imagem inválida.",1);setPrev(v)});
$("ff").addEventListener("change",async e=>{
  const f=e.target.files[0];if(!f)return;
  if(!f.type.startsWith("image/"))return toast("Selecione um arquivo de imagem.",1);
  if(!canEdit)return toast("Faça login para enviar imagens.",1);
  try{toast("Enviando imagem…");const r=await uploadImage(f);$("fi").value="";setPrev(r.url);toast("Imagem enviada.")}catch(x){toast("Falha no envio da imagem.",1)}
});
$("fc").innerHTML=CATS.map(c=>`<option>${c}</option>`).join("");
$("save").onclick=save;$("cancel").onclick=clearForm;
function openAdmin(){if(!canEdit)return;$("adm").style.display="block";document.body.style.overflow="hidden"}
$("admbtn").onclick=openAdmin;
$("close").onclick=()=>{$("adm").style.display="none";document.body.style.overflow=""};


/* ===== Supabase (banco, login e imagens) ===== */
const ready=()=>!!(CONFIG.SUPABASE_URL&&CONFIG.SUPABASE_ANON_KEY);
let session=null;
const hdr=()=>({apikey:CONFIG.SUPABASE_ANON_KEY,Authorization:"Bearer "+(session?session.access_token:CONFIG.SUPABASE_ANON_KEY),"Content-Type":"application/json"});
async function api(method,path,body){
  if(!ready())throw new Error("Supabase não configurado");
  const r=await fetch(CONFIG.SUPABASE_URL+"/rest/v1/"+path,{method,headers:{...hdr(),Prefer:"return=minimal"},body:body?JSON.stringify(body):undefined});
  if(!r.ok){let m="erro "+r.status;try{m=(await r.json()).message||m}catch(e){}throw new Error(m)}
  return method==="GET"?r.json():null;
}
async function load(){
  if(!ready()){render();return}
  try{
    const rows=await api("GET","products?select=*&order=updated.desc");
    products=rows.map(r=>({id:r.id,name:r.name,price:Number(r.price),oldPrice:r.old_price==null?null:Number(r.old_price),store:r.store,category:r.category,link:r.link,image:r.image}));
    demo=!products.length;
  }catch(e){toast("Não foi possível carregar os produtos.",1)}
  render();
}
async function uploadImage(f){
  const ext=(f.name.split(".").pop()||"jpg").toLowerCase().replace(/[^a-z0-9]/g,"")||"jpg";
  const path=Date.now()+"-"+Math.random().toString(36).slice(2,8)+"."+ext;
  const r=await fetch(CONFIG.SUPABASE_URL+"/storage/v1/object/"+CONFIG.BUCKET+"/"+path,{method:"POST",headers:{apikey:CONFIG.SUPABASE_ANON_KEY,Authorization:"Bearer "+session.access_token,"Content-Type":f.type},body:f});
  if(!r.ok)throw new Error("upload");
  return{url:CONFIG.SUPABASE_URL+"/storage/v1/object/public/"+CONFIG.BUCKET+"/"+path};
}
function setAdmin(){
  if(session&&session.expires<=Date.now())session=null;
  canEdit=!!session;
  $("admbtn").style.display=canEdit?"":"none";
  if(!canEdit){$("adm").style.display="none";document.body.style.overflow=""}
}
async function login(email,pass){
  if(!ready())throw new Error("config");
  const r=await fetch(CONFIG.SUPABASE_URL+"/auth/v1/token?grant_type=password",{method:"POST",headers:{apikey:CONFIG.SUPABASE_ANON_KEY,"Content-Type":"application/json"},body:JSON.stringify({email,password:pass})});
  if(!r.ok)throw new Error("login");
  const j=await r.json();session={access_token:j.access_token,expires:Date.now()+(j.expires_in||3600)*1000};
  try{sessionStorage.setItem("nbs",JSON.stringify(session))}catch(e){}
}
$("lgf").addEventListener("submit",async e=>{
  e.preventDefault();
  try{await login($("lge").value.trim(),$("lgp").value);$("lgp").value="";$("lg").style.display="none";setAdmin();openAdmin();toast("Login realizado.")}
  catch(x){toast(x.message==="config"?"Site sem Supabase configurado (veja CONFIG no script.js).":"E-mail ou senha incorretos.",1)}
});
$("lgx").onclick=()=>$("lg").style.display="none";
$("logout").onclick=()=>{session=null;try{sessionStorage.removeItem("nbs")}catch(e){}setAdmin();toast("Você saiu da área administrativa.")};
// A área administrativa não tem link público: acesse seusite.com.br/#admin
function checkHash(){if(location.hash==="#admin"){history.replaceState(null,"",location.pathname+location.search);if(canEdit)openAdmin();else $("lg").style.display="grid"}}
addEventListener("hashchange",checkHash);
try{session=JSON.parse(sessionStorage.getItem("nbs")||"null")}catch(e){session=null}
setAdmin();render();load();checkHash();

