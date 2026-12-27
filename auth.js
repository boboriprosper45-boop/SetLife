(function(root,factory){const api=factory();if(typeof module!=='undefined'&&module.exports)module.exports=api;root.SetLifeAuth=api;})(typeof self!=='undefined'?self:this,function(){
'use strict';
function isEmail(v){return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(v||'').trim());}
function isPhone(v){return /^\+?[0-9\s-]{7,16}$/.test(String(v||'').trim())&&String(v).replace(/\D/g,'').length>=7;}
function hash(str){let h=5381;for(let i=0;i<str.length;i++)h=((h<<5)+h+str.charCodeAt(i))>>>0;return 'h'+h.toString(16);}
function validateSignup(input){
 const name=String((input&&input.name)||'').trim();
 const id=String((input&&input.identifier)||'').trim();
 const password=String((input&&input.password)||'');
 if(name.length<2)return{ok:false,error:'Enter your full name.'};
 if(!isEmail(id)&&!isPhone(id))return{ok:false,error:'Enter a valid email address or phone number.'};
 if(password.length<6)return{ok:false,error:'Password must be at least 6 characters.'};
 return{ok:true,user:{name,identifier:id.toLowerCase(),provider:isEmail(id)?'email':'phone',passwordHash:hash(password)}};
}
function validateProviderDetails(provider,input){
 // Gmail/Apple must ask details first — never sign straight in.
 const name=String((input&&input.name)||'').trim();
 const email=String((input&&input.email)||'').trim();
 if(provider!=='gmail'&&provider!=='apple')return{ok:false,error:'Unknown provider.'};
 if(name.length<2)return{ok:false,error:'Enter the name on your '+(provider==='apple'?'Apple ID':'Google account')+'.'};
 if(!isEmail(email))return{ok:false,error:'Enter a valid '+(provider==='apple'?'Apple ID email':'Gmail address')+'.'};
 if(provider==='gmail'&&!/@(gmail|googlemail)\.com$/i.test(email))return{ok:false,error:'That is not a Gmail address.'};
 return{ok:true,user:{name,identifier:email.toLowerCase(),provider}};
}
function validateLogin(input,users){
 const id=String((input&&input.identifier)||'').trim().toLowerCase();
 const password=String((input&&input.password)||'');
 const user=(users||[]).find(u=>u.identifier===id);
 if(!user)return{ok:false,error:'No account with that email or phone. Sign up first.'};
 if(user.passwordHash&&user.passwordHash!==hash(password))return{ok:false,error:'Wrong password.'};
 return{ok:true,user};
}
return{isEmail,isPhone,hash,validateSignup,validateProviderDetails,validateLogin};
});
