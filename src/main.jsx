import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
function Terms(){const terms=[
 ['Booking and availability','Availability depends on the selected bike, rental date and start time. A request is subject to rental-provider confirmation.'],
 ['Rental duration','Choose a same-day or 24-hour rental package. The rental clock begins at the selected start time.'],
 ['Included distance','The daily kilometre limit is 140 km as stated in the AGS rate chart.'],
 ['Additional usage','Additional kilometres cost ₹4/km. Late return after the 24-hour period costs ₹70/hour (up to three hours); confirm any further extension with AGS.'],
 ['Rider requirements','Riders must have a valid driving licence suitable for the selected two-wheeler and comply with applicable age and road safety requirements.'],
 ['Helmets and safety','Ask the rental business about included helmets, passenger helmets, damage policies, and any riding gear. Wear a helmet while riding.'],
 ['Fuel, tolls and parking','Confirm fuel arrangements, tolls, parking and other expenses before taking the bike.'],
 ['Changes and cancellations','Contact the rental team to confirm cancellation, refund, and schedule-change policies.'],
 ['Bike handover','Valid licence, identification and vehicle inspection are required. AGS advertises no security deposit and provides helmets.']
 ];return <><PageHero tag="RENTAL INFORMATION" title="Rental terms" copy="Everything to clarify before you ride."/><section className="section container terms-layout"><div className="glass terms-card">{terms.map(([title,body],i)=><div key={title} className="term"><span className="term-number">{String(i+1).padStart(2,'0')}</span><div><h3>{title}</h3><p>{body}</p></div></div>)}</div><div className="terms-side glass"><h3>Questions before you ride?</h3><p>Ask the team about licences, helmets, deposits, mileage and pickup.</p><Chat label="Ask on WhatsApp"/></div></section></>}
function Reviews() {
  const locations=[
    {name:'Nellore',map:'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3864.182108892941!2d79.95700817444283!3d14.416663286048303!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3a4cf3b925b414e9%3A0x416c91c04ec712d7!2sAGS%20Self%20Drive%20wheels!5e0!3m2!1sen!2sin!4v1795502054652!5m2!1sen!2sin',link:'https://www.google.com/maps/place/AGS+Self+Drive+wheels/@14.416728,79.958901,19.13z/data=!4m14!1m7!3m6!1s0x3a4cf3b925b414e9:0x416c91c04ec712d7!2sAGS+Self+Drive+wheels!8m2!3d14.4166633!4d79.9595831!16s%2Fg%2F11ywkmw67c!3m5!1s0x3a4cf3b925b414e9:0x416c91c04ec712d7!8m2!3d14.4166633!4d79.9595831!16s%2Fg%2F11ywkmw67c?entry=ttu&g_ep=EgoyMDI2MTEyMi4wIKXMDSoASAFQAw%3D%3D'},
    {name:'Ongole',map:'https://www.google.com/maps/embed?pb=!1m14!1m8!1m3!1d1922.349082522898!2d80.0458536!3d15.5006594!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3a4b01252fca2cff%3A0x7a53c4e825493f5!2sOngole%20Bike%20Rentals%20AGS%20self%20drive%20wheels!5e0!3m2!1sen!2sin!4v1795501803780!5m2!1sen!2sin',link:'https://www.google.com/maps/place/Ongole+Bike+Rentals+AGS+self+drive+wheels/@15.5006594,80.0458536,18.82z/data=!4m6!3m5!1s0x3a4b01252fca2cff:0x7a53c4e825493f5!8m2!3d15.500652!4d80.046407!16s%2Fg%2F11zdcfv_nn?entry=ttu&g_ep=EgoyMDI2MTEyMi4wIKXMDSoASAFQAw%3D%3D'}
  ];
  return <>
    <PageHero tag="FIND US" title="Our Rental Locations" copy="Choose Nellore or Ongole; confirm the exact AGS pickup point via WhatsApp."/>
    <section className="section container">
      <div className="ags-location-grid">
        {locations.map(place=><div className="reviews-panel glass" key={place.name}>
          <h2>{place.name}</h2>
          <p>{place.name}, Andhra Pradesh</p>
          <iframe title={`${place.name} location map`} src={place.map} width="100%" height="350" style={{border:0}} loading="lazy" referrerPolicy="no-referrer-when-downgrade"/>
          <a className="btn btn-primary" href={place.link} target="_blank" rel="noopener noreferrer">Open in Google Maps <ArrowRight size={17}/></a>
        </div>)}
      </div>
    </section>
  </>;
}
function Contact(){return <><PageHero tag="GET IN TOUCH" title="We're here to help" copy="Have a question about a bike, package or upcoming journey? Reach us directly."/><section className="section container contact-grid"><div className="contact-card glass"><div className="feature-icon"><MessageCircle/></div><h2>WhatsApp support</h2><p>
  Get assistance with bike selection, packages
  , availability and rental conditions.
  
  <br/> Phone/Call: +91 9110715599
  </p>
  
  <Chat label="Message on WhatsApp"/>
  </div><div className="contact-card glass"><div className="feature-icon"><MapPin/>

</div><h2>Our business location</h2><p>{business.location}</p><Link className="btn btn-outline" to="/ourlocation">View Business Location <ArrowRight size={17}/></Link><div className="location-surface"><MapPin size={42}/><span>Business location</span></div></div></section></>}
function NotFound(){return <div className="section container missing"><h1>Page not found</h1><p>We couldn't find that page.</p><Link to="/" className="btn btn-primary">Back to Home</Link></div>}
function Pages() {
  return (
    <RouterRoutes>
      <RouterRoute path="/" element={<Home />} />
      <RouterRoute path="/bikes" element={<Cars />} />
      <RouterRoute path="/bikes/:id" element={<CarDetails />} />
      <RouterRoute path="/booking" element={<Booking />} />
      <RouterRoute path="/about" element={<About />} />
      <RouterRoute path="/terms" element={<Terms />} />
      <RouterRoute path="/ourlocation" element={<Reviews />} />
      <RouterRoute path="/contact" element={<Contact />} />
      <RouterRoute path="/admin" element={<div className="ags-owner-route"><CloudAdmin/></div>} />
      <RouterRoute path="/reset-password" element={<ResetPassword />} />
      <RouterRoute path="*" element={<NotFound />} />
    </RouterRoutes>
  );
}

function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}


function Root() {
  const location=useLocation();
  const ownerRoute=location.pathname==="/admin"||location.pathname==="/reset-password";
  return (
    <>
      <ScrollToTop />
      {!ownerRoute&&<Header />}
      <main>
        <Pages />
      </main>
      {!ownerRoute&&<Footer />}
      {!ownerRoute&&<a
        className="floating-wa"
        href={waLink('Hello, I would like to enquire about renting a bike.')}
        target="_blank"
        rel="noreferrer"
        aria-label="Chat on WhatsApp"
      >
        <MessageCircle size={24} />
      </a>}
    </>
  );
}
createRoot(document.getElementById('root')).render(<BrowserRouter future={{v7_startTransition:true,v7_relativeSplatPath:true}}><Root/></BrowserRouter>);
