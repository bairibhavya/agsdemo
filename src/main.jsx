import React,{useEffect,useMemo,useState} from 'react';
import{createRoot}from'react-dom/client';
import {
  BrowserRouter,
  Link,
  NavLink,
  useNavigate,
  useParams,
  useSearchParams,
  useLocation,
  Routes as RouterRoutes,
  Route as RouterRoute
} from 'react-router-dom';
import{Bike,CalendarDays,Users,Fuel,Gauge,ArrowRight,MapPin,ShieldCheck,Clock3,Menu,X,MessageCircle,CheckCircle2,Search,SlidersHorizontal,ChevronRight,Star,Headphones,KeyRound,Route,PhoneCall,Check,AlertCircle}from'lucide-react';
import{business,bikes,money,waLink}from'./data';
import{cloudReady,getPublicModels,getAvailabilityDetail,submitPublicBooking}from'./cloud';
import CloudAdmin,{ResetPassword} from './CloudAdmin';
import{rentalQuote}from'./data';
import './style.css';

const today=()=>{const d=new Date();return`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
const formatDate=v=>{if(!v)return '';const d=new Date(v);if(Number.isNaN(d.getTime()))return '';const day=String(d.getDate()).padStart(2,'0'),month=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][d.getMonth()],year=String(d.getFullYear()).slice(2),hours=d.getHours(),min=String(d.getMinutes()).padStart(2,'0');return `${day}-${month}-${year} ${hours%12||12}:${min}${hours>=12?' PM':' AM'}`;};
const dtLocal=(date,hour='09:00')=>date?`${date}T${hour}`:'';

const pad=n=>String(n).padStart(2,'0');
const dateLocal=(d)=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
const defaultStart=()=>dateLocal(new Date(Date.now()+2*3600000));
const defaultEnd=()=>dateLocal(new Date(Date.now()+26*3600000));
function useModels() {
  const [models, setModels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    let running = false;

    const refresh = async () => {
      if (!active || running) return;
      running = true;

      try {
        if (!cloudReady) {
          throw new Error('Vehicle service not configured');
        }

        const data = await getPublicModels();

        if (!Array.isArray(data)) {
          throw new Error('Invalid vehicle response');
        }

        const updatedModels = data.map(x => {
          const original = bikes.find(b => b.id === x.id);
          const type = x.category;
          const sameDay = Number(x.same_day_price);
          const day = Number(x.day_price);

          return {
            ...(original || {}),
            id: x.id,
            name: x.name,
branch_inventory: x.branch_inventory || {},
            type,
            variant: original?.variant ||
              (type === 'Scooter' ? 'Scooter' : 'Self-drive Bike'),
            transmission: original?.transmission ||
              (type === 'Scooter' ? 'Automatic' : 'Manual'),
            seats: 2,
            fuel: 'Petrol',
            description: x.description ||
              `${x.name} self-drive rental in Nellore and Ongole.`,
            sameDay,
            day,
            self: {
              h12: sameDay,
              h24: day
            },
            image: x.photo_url || '',
            extraHour: 70,
            extraKm: 4,
            km12: 140,
            km24: 140
          };
        });

        if (active) {
          setModels(updatedModels);
          setError('');
        }

      } catch (err) {
        if (active) {
          setModels([]);
          setError(err.message || 'Could not load vehicles');
        }
