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
 onClick={()=>setEditor({type:'deleteBooking',id:b.id,ref:shortRef(b)})}
>
 Delete
</button></div>{extensionBooking===b.id&&<form className="ags-extension-form" onSubmit={e=>{e.preventDefault();if(new Date(extensionEnd)<=new Date(b.ends_at)){setError('Choose a return time after the current booking end.');return}execute(()=>extendBooking(b.id,extensionEnd),'Booking extended; availability and price updated.').then(ok=>{if(ok)setExtensionBooking(null)})}}><label>New return date & time<input type="datetime-local" required value={extensionEnd} onChange={e=>setExtensionEnd(e.target.value)}/></label><button type="submit" disabled={busy}>Confirm extension</button><button type="button" onClick={()=>setExtensionBooking(null)}>Cancel</button></form>}</></article>)}{!filteredBookings.length&&<p className="muted">No bookings match your search.</p>}</div>}
 {tab==='vehicles'&&<><div className="owner-panel"><div className="owner-panel-title"><h2>Add new vehicle model</h2></div><form className="owner-add-form ags-new-model" onSubmit={e=>{e.preventDefault();if(!newName.trim()||!newSameDay||!newDay)return;execute(async()=>{await createVehicleModel({name:newName,category:newCategory,same_day_price:Number(newSameDay),day_price:Number(newDay)});setNewName('');setNewSameDay('');setNewDay('')},'Vehicle model created. Add bikes to display it on the website.')}}><label>Bike name<input required maxLength="100" value={newName} onChange={e=>setNewName(e.target.value)}/></label><label>Category<select value={newCategory} onChange={e=>setNewCategory(e.target.value)}><option>Scooter</option><option>Motorcycle</option></select></label><label>Same day ₹<input required type="number" min="0" value={newSameDay} onChange={e=>setNewSameDay(e.target.value)}/></label><label>24 hours ₹<input required type="number" min="0" value={newDay} onChange={e=>setNewDay(e.tar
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
 Remove Quantity
</button>
 </div></></div>)}{!units.length&&<p className="muted">No actual bikes have been registered yet. Add the correct quantities supplied by the owner.</p>}</div></div></>}
 {tab==='pricing'&&<div className="owner-panel"><div className="owner-panel-title"><h2>Prices & vehicle photos</h2><span>{models.length} models</span></div><label className="owner-search"><Search size={18}/><input placeholder="Search vehicle model" value={search} onChange={e=>setSearch(e.target.value)}/></label><div className="model-edit-grid">{filteredModels.map(m=><div className="model-editor" key={m.id}><div className="model-thumb">{m.photo_url?<img src={m.photo_url} alt={m.name}/>:<Bike size={40}/>}</div><div className="model-editor-fields"><strong>{m.name}</strong><small>{m.category}{!m.active?" · Hidden from website":""}</small><div className="price-inputs"><label>Same day ₹<input type="number" min="0" defaultValue={m.same_day_price} key={`${m.id}-same-${m.same_day_price}`} onBlur={e=>{const n=Number(e.target.value);if(Number.isInteger(n)&&n>=0&&n!==m.same_day_price)execute(()=>updateModel(m.id,{same_day_price:n}),'Price saved')}}/></label><label>24 hours ₹<input type="number" mi
 {tab==='settings'&&<div className="owner-panel settings-panel"><LockKeyhole size={34}/><h2>Account security</h2><p className="muted">Signed in as {session.email}. New passwords must contain at least 10 characters.</p><form onSubmit={e=>{e.preventDefault();if(pw.length<10){setError('Use a password with at least 10 characters.');return}execute(async()=>{await changePassword(pw);setPw('')},'Password updated successfully')}} className="admin-form"><label>New password<input type="password" autoComplete="new-password" minLength="10" required value={pw} onChange={e=>setPw(e.target.value)}/></label><button className="btn primary" disabled={busy}>Change password</button></form><p className="muted">Forgot-password links can be requested from the owner login page. Supabase authentication redirect URLs must include your domain and /reset-password.</p></div>}
 </>}{editorPanel}</div></section>;
}
