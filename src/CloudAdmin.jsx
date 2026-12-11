import React,{useState,useEffect} from 'react';
import {Link} from 'react-router-dom';
import {LayoutDashboard,CalendarDays,Bike,IndianRupee,Settings,LogOut,Plus,Search,Camera,RefreshCw,CheckCircle2,XCircle,ShieldCheck,MapPin,LockKeyhole,ArrowRight,MessageCircle} from 'lucide-react';
import {cloudReady,currentSession,login,logout,getFleet,addUnitsBulk,setUnitActive,updateModel,updateBooking,extendBooking,deleteBooking,createVehicleModel,resetPasswordEmail,changePassword,uploadModelPhoto,editFleetQuantity,editBookingDetails} from './cloud';
import {money} from './data';
const fmt=s=>s?new Date(s).toLocaleString('en-IN',{dateStyle:'medium',timeStyle:'short'}):'—';
const labels={overview:'Overview',bookings:'Bookings',vehicles:'Vehicles',pricing:'Pricing & Photos',settings:'Settings'};
const shortRef=b=>b?.booking_number?`AGS-${String(b.booking_number).padStart(4,'0')}`:`AGS-${b?.id?.slice(0,6).toUpperCase()||'----'}`;
function ResetPassword(){
 const [password,setPassword]=useState(''),[message,setMessage]=useState(''),[busy,setBusy]=useState(false);
 const hash=new URLSearchParams(window.location.hash.slice(1));
 const token=hash.get('access_token');
 async function submit(e){e.preventDefault();if(password.length<10){setMessage('Use at least 10 characters.');return}setBusy(true);try{if(!token)throw Error('Reset link expired. Request a fresh recovery email.');await changePassword(password,token);history.replaceState(null,'','/admin');setMessage('Password updated. Return to Owner Login and sign in.')}catch(err){setMessage(err.message)}finally{setBusy(false)}}
 return <section className="container content-section"><div className="panel login-panel"><h1>Set your new password</h1><form onSubmit={submit} className="admin-form"><label>New password<input required type="password" minLength="10" value={password} onChange={e=>setPassword(e.target.value)}/></label><button disabled={busy} className="btn primary">Save new password</button></form><p aria-live="polite">{message}</p></div></section>;
}
export {ResetPassword};
export default function CloudAdmin(){
 const [session,setSession]=useState(currentSession()),[email,setEmail]=useState(''),[password,setPassword]=useState(''),[data,setData]=useState(null),[error,setError]=useState(''),[notice,setNotice]=useState(''),[busy,setBusy]=useState(false);
 const [tab,setTab]=useState('overview'),[modelId,setModelId]=useState(''),[location,setLocation]=useState('Nellore'),[quantity,setQuantity]=useState('1'),[search,setSearch]=useState(''),[status,setStatus]=useState('All'),[pw,setPw]=useState(''),[recovery,setRecovery]=useState(false),[photoBusy,setPhotoBusy]=useState(''),[selectedBooking,setSelectedBooking]=useState(null),[newName,setNewName]=useState(''),[newCategory,setNewCategory]=useState('Scooter'),[newSameDay,setNewSameDay]=useState(''),[newDay,setNewDay]=useState(''),[extensionBooking,setExtensionBooking]=useState(null),[extensionEnd,setExtensionEnd]=useState('');
 const refresh=async()=>{const fresh=await getFleet();setData(fresh);setModelId(old=>old||fresh.models[0]?.id||'')};
 useEffect(()=>{if(session&&cloudReady)refresh().catch(e=>{setError(e.message);setData({models:[],units:[],bookings:[]})})},[session]);
 async function execute(fn,success='Saved'){setBusy(true);setError('');setNotice('');try{await fn();await refresh();setNotice(success);return true}catch(e){setError(e.message);return false}finally{setBusy(false)}}
 async function signIn(e){e.preventDefault();setBusy(true);setError('');try{await login(email,password);setSession(currentSession());setPassword('')}catch(e){setError(e.message)}finally{setBusy(false)}}
 async function sendReset(e){e.preventDefault();setBusy(true);setError('');try{await resetPasswordEmail(email);setNotice('If the email exists, Supabase will send a password reset link.')}catch(e){setError(e.message)}finally{setBusy(false)}}
 if(!cloudReady)return <section className="container content-section"><div className="panel login-panel"><h1>Connect AGS to Supabase</h1><p>Configure VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in the deployment environment. Never put a service-role or secret key in frontend settings.</p></div></section>;
 if(!session)return <section className="container content-section"><div className="panel login-panel"><div className="login-icon"><ShieldCheck/></div><h1>{recovery?'Reset owner password':'AGS Owner Login'}</h1><p className="muted">Authorized AGS administrators only.</p><form className="admin-form" onSubmit={recovery?sendReset:signIn}><label>Email<input type="email" autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} required/></label>{!recovery&&<label>Password<input type="password" autoComplete="current-password" value={password} onChange={e=>setPassword(e.target.value)} required/></label>}<button className="btn primary" disabled={busy}>{busy?'Please wait…':recovery?'Email reset link':'Secure sign in'}</button></form><button className="admin-link" onClick={()=>{setRecovery(!recovery);setError('');setNotice('')}}>{recovery?'Back to sign in':'Forgot password?'}</button><div className="owner-return-home"><Link to="/">← Back to Website</Link></div>{error&&<p className="error" role="alert">{error}</p>}{notice&&<p className="success-note" role="status">{notice}</p>}</div></section>;
 const models=data?.models||[],units=data?.units||[],bookings=data?.bookings||[];

 async function handleEditFleet(model,loc,rows){
  const value=window.prompt(
   `Enter total quantity for ${model.name} at ${loc}`,
   String(rows.length)
  );
  if(value===null)return;
  const qty=Number(value);
  if(!value.trim()||!Number.isInteger(qty)||qty<0||qty>1000){
   setError('Enter a valid quantity from 0 to 1000.');
   return;
  }
  if(qty===rows.length)return;
  if(qty<rows.length&&!window.confirm('Reduce vehicle quantity? Bikes linked to booking history cannot be removed.'))return;
  await execute(
   ()=>editFleetQuantity(model.id,loc,qty),
   'Vehicle quantity updated successfully.'
  );
 }

 async function handleDeleteFleet(model, loc, rows) {
  const total = rows.length;

  if (total === 0) {
    setError('No vehicles available to delete.');
    return;
  }

  const value = window.prompt(
    `How many ${model.name} bikes do you want to delete from ${loc}?\nTotal bikes: ${total}`,
    '1'
  );

  if (value === null) return;

  const qty = Number(value);

  if (!value.trim() || !Number.isInteger(qty) ||
      qty < 1 || qty > total) {
    setError(`Enter a quantity between 1 and ${total}.`);
    return;
  }

  const remaining = total - qty;

  if (!window.confirm(
    `Delete ${qty} ${model.name} bike(s) from ${loc}?\n${remaining} bike(s) will remain.`
  )) return;

  await execute(
    () => editFleetQuantity(model.id, loc, remaining),
    'Vehicle quantity updated successfully.'
  );
}

 function localDate(value){
  const d=new Date(value);
  return new Date(d.getTime()-d.getTimezoneOffset()*60000)
   .toISOString().slice(0,16);
 }

 async function handleEditBooking(b){
  const name=window.prompt('Customer name',b.customer_name);
  if(name===null)return;

  const phone=window.prompt('Customer phone',b.customer_phone);
  if(phone===null)return;

  const start=window.prompt(
   'Pickup date and time (YYYY-MM-DDTHH:mm)',
   localDate(b.starts_at)
  );
  if(start===null)return;

  const end=window.prompt(
   'Return date and time (YYYY-MM-DDTHH:mm)',
   localDate(b.ends_at)
  );
  if(end===null)return;

  const price=window.prompt('Booking price in rupees',String(b.quoted_price));
  if(price===null)return;

  const startDate=new Date(start);
  const endDate=new Date(end);

  if(!name.trim()||
     !/^\+?[0-9]{10,15}$/.test(phone.trim())||
     !Number.isFinite(startDate.getTime())||
     !Number.isFinite(endDate.getTime())||
     endDate<=startDate||
     !price.trim()||
     !Number.isInteger(Number(price))||
     Number(price)<0){
   setError('Please enter valid booking details.');
   return;
  }

  if(!window.confirm('Save these booking changes?'))return;

  await execute(
   ()=>editBookingDetails(b.id,{
    p_name:name.trim(),
    p_phone:phone.trim(),
    p_start:startDate.toISOString(),
    p_end:endDate.toISOString(),
    p_price:Number(price)
   }),
   'Booking updated successfully.'
  );
 }

 const pending=bookings.filter(b=>b.status==='pending').length,confirmed=bookings.filter(b=>b.status==='confirmed').length,totalBookings=bookings.length,totalReturns=bookings.filter(b=>b.status==='completed').length;
 const today=new Date().toDateString();const pickups=bookings.filter(b=>b.status==='confirmed'&&new Date(b.starts_at).toDateString()===today).length;
 const filteredBookings=bookings.filter(b=>(!selectedBooking||b.id===selectedBooking)&&(status==='All'||b.status===(status==='Returned'?'completed':status.toLowerCase()))&&[b.customer_name,b.customer_phone,b.location,models.find(m=>m.id===b.model_id)?.name,b.id].join(' ').toLowerCase().includes(search.toLowerCase()));
 const filteredModels=models.filter(m=>[m.name,m.category].join(' ').toLowerCase().includes(search.toLowerCase()));
 const goTo=(nextTab,nextStatus='All')=>{setTab(nextTab);setStatus(nextStatus);setSelectedBooking(null);setSearch('');setError('');setNotice('')};
 const nav=<nav className="owner-nav" aria-label="Owner dashboard sections">{Object.entries(labels).map(([key,label])=><button key={key} className={tab===key?'selected':''} onClick={()=>{setTab(key);setError('');setNotice('');setSearch('')}}>{key==='overview'?<LayoutDashboard/>:key==='bookings'?<CalendarDays/>:key==='vehicles'?<Bike/>:key==='pricing'?<Camera/>:<Settings/>}<span>{label}</span></button>)}</nav>;
 return <section className="owner-shell"><aside className="owner-sidebar"><div className="owner-wordmark"><Bike size={25}/><div><strong>AGS FLEET</strong><small>OWNER PORTAL</small></div></div>{nav}<button className="owner-exit" onClick={async()=>{await logout();setSession(null);setData(null)}}><LogOut size={18}/> Sign out</button></aside><div className="owner-main"><div className="owner-mobile-nav">{nav}</div><header className="owner-top"><div><small>AGS SELF DRIVE WHEELS / {labels[tab]}</small><h1>{labels[tab]}</h1></div><button className="refresh-action" onClick={()=>execute(()=>Promise.resolve(), 'Dashboard updated')} disabled={busy} title="Refresh live data"><RefreshCw size={18}/> Refresh</button></header>{error&&<p className="error" role="alert">{error}</p>}{notice&&<p className="success-note" role="status">{notice}</p>}{!data?<p>Loading live fleet…</p>:<>
 {tab==='overview'&&<><div className="owner-metrics"><button type="button" onClick={()=>goTo('vehicles')}><span>Vehicle models</span><strong>{models.length}</strong><Bike/></button><button type="button" onClick={()=>goTo('vehicles')}><span>Physical units</span><strong>{units.length}</strong><MapPin/></button><button type="button" onClick={()=>goTo('bookings','Pending')}><span>Pending enquiries</span><strong>{pending}</strong><CalendarDays/></button><button type="button" onClick={()=>goTo('bookings','Confirmed')}><span>Confirmed bookings</span><strong>{confirmed}</strong><CheckCircle2/></button><button type="button" onClick={()=>goTo('bookings','All')}><span>Total bookings</span><strong>{totalBookings}</strong><CalendarDays/></button><button type="button" onClick={()=>goTo('bookings','Returned')}><span>Total returns</span><strong>{totalReturns}</strong><CheckCircle2/></button></div><div className="owner-panel"><div className="owner-panel-title"><h2>Today's operations</h2><span>{pickups} pickups scheduled</span></div><p className="muted">See incoming WhatsApp enquiries in Bookings. A booking blocks a unit only after you confirm it.</p><div className="owner-actions"><button onClick={()=>setTab('bookings')}><CalendarDays/> Manage bookings <ArrowRight/></button><button onClick={()=>setTab('vehicles')}><Plus/> Add vehicle <ArrowRight/></button><button onClick={()=>setTab('pricing')}><Camera/> Update photos <ArrowRight/></button><button onClick={()=>setTab('settings')}><LockKeyhole/> Account settings <ArrowRight/></button></div></div><div className="owner-panel"><h2>Latest enquiries</h2>{bookings.slice(0,5).map(b=><button type="button" className="compact-booking clickable-enquiry" key={b.id} onClick={()=>{setSelectedBooking(b.id);setTab('bookings');setSearch('');setStatus('All')}}><div><b>{models.find(m=>m.id===b.model_id)?.name} · {b.location}</b><small>{fmt(b.starts_at)} · {b.customer_name}</small></div><span className={`status-pill status-${b.status}`}>{b.status}</span><ArrowRight size={17}/></button>)}{!bookings.length&&<p className="muted">No enquiries yet.</p>}</div></>}
 {tab==='bookings'&&<div className="owner-panel"><div className="owner-panel-title"><div><h2>Booking management</h2><p className="muted">Confirm only after checking the WhatsApp message and physical bike readiness.</p></div><span>{filteredBookings.length} requests</span></div>{selectedBooking&&<button type="button" className="small-button ags-show-all-bookings" onClick={()=>setSelectedBooking(null)}>← Show all bookings</button>}<div className="owner-filters"><label className="owner-search"><Search size={18}/><input placeholder="Search name, phone, bike or ID" value={search} onChange={e=>setSearch(e.target.value)}/></label><select value={status} onChange={e=>setStatus(e.target.value)}><option>All</option>{['Pending','Confirmed','Returned','Cancelled','Rejected'].map(s=><option key={s}>{s}</option>)}</select></div>{filteredBookings.map(b=><article className="owner-booking" key={b.id}><div className="owner-booking-head"><strong>{models.find(m=>m.id===b.model_id)?.name||b.model_id} · {b.location}</strong><span className={`status-pill status-${b.status}`}>{b.status}</span></div><div className="booking-fields"><span><b>Customer</b>{b.customer_name} · {b.customer_phone}</span><span><b>Pickup</b>{fmt(b.starts_at)}</span><span><b>Return</b>{fmt(b.ends_at)}</span><span><b>Quote</b>{money(b.quoted_price)}</span></div><small className="friendly-ref">Reference: {shortRef(b)}</small><div className="owner-booking-actions"><a href={`https://wa.me/${b.customer_phone.replace(/\D/g,'').replace(/^(?!91)(?=\d{10}$)/,'91')}?text=${encodeURIComponent(`Hello ${b.customer_name}, this is AGS Self Drive Wheels about your ${models.find(m=>m.id===b.model_id)?.name} rental enquiry (${fmt(b.starts_at)} to ${fmt(b.ends_at)}). Please reply here to confirm details.`)}`} target="_blank" rel="noreferrer"><MessageCircle size={17}/> WhatsApp</a>{b.status==='pending'&&<><button disabled={busy} className="confirm" onClick={()=>execute(()=>updateBooking(b.id,'confirmed'),'Booking confirmed. One vehicle unit reserved.')}>Confirm</button><button disabled={busy} onClick={()=>execute(()=>updateBooking(b.id,'rejected'),'Booking rejected')}>Reject</button></>}{b.status==='confirmed'&&<><button disabled={busy} onClick={()=>execute(()=>updateBooking(b.id,'completed'),'Vehicle marked returned/completed')}>Returned</button><button disabled={busy} onClick={()=>{setExtensionBooking(b.id);const d=new Date(b.ends_at);setExtensionEnd(`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}T${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`)}}>Extended</button><button disabled={busy} onClick={()=>execute(()=>updateBooking(b.id,'cancelled'),'Booking cancelled')}>Cancel</button></>}<button
 type="button"
 className="ags-edit-button"
 disabled={busy}
 onClick={()=>handleEditBooking(b)}
>
 Edit
</button>

<button
 type="button"
 className="ags-delete-booking"
 disabled={busy||b.status==='confirmed'}
 title={b.status==='confirmed'?'Cancel or mark returned before deleting':'Delete booking'}
 onClick={()=>{
  if(window.confirm(`Permanently delete ${shortRef(b)} for ${b.customer_name}? This cannot be undone.`)){
   execute(()=>deleteBooking(b.id),'Booking deleted permanently.')
  }
 }}
>
 Delete
</button></div>{extensionBooking===b.id&&<form className="ags-extension-form" onSubmit={e=>{e.preventDefault();if(new Date(extensionEnd)<=new Date(b.ends_at)){setError('Choose a return time after the current booking end.');return}execute(()=>extendBooking(b.id,extensionEnd),'Booking extended; availability and price updated.').then(ok=>{if(ok)setExtensionBooking(null)})}}><label>New return date & time<input type="datetime-local" required value={extensionEnd} onChange={e=>setExtensionEnd(e.target.value)}/></label><button type="submit" disabled={busy}>Confirm extension</button><button type="button" onClick={()=>setExtensionBooking(null)}>Cancel</button></form>}</article>)}{!filteredBookings.length&&<p className="muted">No bookings match your search.</p>}</div>}
 {tab==='vehicles'&&<><div className="owner-panel"><div className="owner-panel-title"><h2>Add new vehicle model</h2></div><form className="owner-add-form ags-new-model" onSubmit={e=>{e.preventDefault();if(!newName.trim()||!newSameDay||!newDay)return;execute(async()=>{await createVehicleModel({name:newName,category:newCategory,same_day_price:Number(newSameDay),day_price:Number(newDay)});setNewName('');setNewSameDay('');setNewDay('')},'New vehicle model added to the website')}}><label>Bike name<input required maxLength="100" value={newName} onChange={e=>setNewName(e.target.value)}/></label><label>Category<select value={newCategory} onChange={e=>setNewCategory(e.target.value)}><option>Scooter</option><option>Motorcycle</option></select></label><label>Same day ₹<input required type="number" min="0" value={newSameDay} onChange={e=>setNewSameDay(e.target.value)}/></label><label>24 hours ₹<input required type="number" min="0" value={newDay} onChange={e=>setNewDay(e.target.value)}/></label><button className="btn primary" disabled={busy}><Plus size={18}/> Add model</button></form></div><div className="owner-panel"><div className="owner-panel-title"><div><h2>Manage vehicle quantities</h2><p className="muted">Enter how many actual bikes AGS has at each branch. No technical fleet codes are needed.</p></div></div><form className="owner-add-form quantity-form" onSubmit={e=>{e.preventDefault();execute(async()=>{await addUnitsBulk({model_id:modelId,location,quantity:Number(quantity)});setQuantity('1')},'Vehicle quantity added')}}><label>Bike model<select required value={modelId} onChange={e=>setModelId(e.target.value)}>{models.map(m=><option key={m.id} value={m.id}>{m.name}</option>)}</select></label><label>Branch<select value={location} onChange={e=>setLocation(e.target.value)}><option>Nellore</option><option>Ongole</option></select></label><label>Number of bikes<input type="number" min="1" max="50" required value={quantity} onChange={e=>setQuantity(e.target.value)}/></label><button className="btn primary" disabled={busy}><Plus size={18}/> Add bikes</button></form></div><div className="owner-panel"><div className="owner-panel-title"><h2>Fleet by location</h2><span>{units.filter(u=>u.active).length} active bikes</span></div><div className="fleet-summary-grid">{models.flatMap(m=>['Nellore','Ongole'].map(loc=>({m,loc,rows:units.filter(u=>u.model_id===m.id&&u.location===loc)}))).filter(item=>item.rows.length).map(({m,loc,rows})=><div className="fleet-summary-card" key={m.id+loc}><div><strong>{m.name}</strong><small>{loc}</small></div><span className="stock-count">{rows.filter(u=>u.active).length} active / {rows.length} total</span><div className="fleet-availability-actions"><button disabled={busy||!rows.some(u=>u.active)} onClick={()=>{const unit=rows.find(u=>u.active);if(unit)execute(()=>setUnitActive(unit.id,false),'One bike marked unavailable')}}>Mark 1 unavailable</button><button disabled={busy||!rows.some(u=>!u.active)} onClick={()=>{const unit=rows.find(u=>!u.active);if(unit)execute(()=>setUnitActive(unit.id,true),'One bike made available')}}>Restore 1 bike</button>
 <button
 type="button"
 className="ags-edit-button"
 disabled={busy}
 onClick={()=>handleEditFleet(m,loc,rows)}
>
 Edit
</button>

<button
 type="button"
 className="ags-delete-booking"
 disabled={busy}
 onClick={()=>handleDeleteFleet(m,loc,rows)}
>
 Delete
</button>
 </div></div>)}{!units.length&&<p className="muted">No actual bikes have been registered yet. Add the correct quantities supplied by the owner.</p>}</div></div></>}
 {tab==='pricing'&&<div className="owner-panel"><div className="owner-panel-title"><h2>Prices & vehicle photos</h2><span>{models.length} models</span></div><label className="owner-search"><Search size={18}/><input placeholder="Search vehicle model" value={search} onChange={e=>setSearch(e.target.value)}/></label><div className="model-edit-grid">{filteredModels.map(m=><div className="model-editor" key={m.id}><div className="model-thumb">{m.photo_url?<img src={m.photo_url} alt={m.name}/>:<Bike size={40}/>}</div><div className="model-editor-fields"><strong>{m.name}</strong><small>{m.category}</small><div className="price-inputs"><label>Same day ₹<input type="number" min="0" defaultValue={m.same_day_price} key={`${m.id}-same-${m.same_day_price}`} onBlur={e=>{const n=Number(e.target.value);if(Number.isInteger(n)&&n>=0&&n!==m.same_day_price)execute(()=>updateModel(m.id,{same_day_price:n}),'Price saved')}}/></label><label>24 hours ₹<input type="number" min="0" defaultValue={m.day_price} key={`${m.id}-day-${m.day_price}`} onBlur={e=>{const n=Number(e.target.value);if(Number.isInteger(n)&&n>=0&&n!==m.day_price)execute(()=>updateModel(m.id,{day_price:n}),'Price saved')}}/></label></div><div className="photo-actions"><label className="photo-upload"><Camera size={15}/>{photoBusy===m.id?'Uploading…':m.photo_url?'Replace photo':'Upload photo'}<input type="file" accept="image/png,image/jpeg,image/webp" disabled={busy||Boolean(photoBusy)} onChange={async e=>{const file=e.target.files?.[0];if(!file)return;setPhotoBusy(m.id);await execute(()=>uploadModelPhoto(m.id,file),'Photo updated on website');setPhotoBusy('');e.target.value=''}}/></label>{m.photo_url&&<button disabled={busy} onClick={()=>execute(()=>updateModel(m.id,{photo_url:null}),'Photo removed')}>Remove</button>}</div></div></div>)}</div></div>}
 {tab==='settings'&&<div className="owner-panel settings-panel"><LockKeyhole size={34}/><h2>Account security</h2><p className="muted">Signed in as {session.email}. New passwords must contain at least 10 characters.</p><form onSubmit={e=>{e.preventDefault();if(pw.length<10){setError('Use a password with at least 10 characters.');return}execute(async()=>{await changePassword(pw);setPw('')},'Password updated successfully')}} className="admin-form"><label>New password<input type="password" autoComplete="new-password" minLength="10" required value={pw} onChange={e=>setPw(e.target.value)}/></label><button className="btn primary" disabled={busy}>Change password</button></form><p className="muted">Forgot-password links can be requested from the owner login page. Supabase authentication redirect URLs must include your domain and /reset-password.</p></div>}
 </>}</div></section>;
}
