import { useState, useEffect, useRef, FormEvent } from "react";
import { APIProvider, Map, AdvancedMarker, Pin } from "@vis.gl/react-google-maps";
import { 
  User, 
  Calendar, 
  MessageSquare, 
  Heart, 
  ShoppingBag, 
  MapPin, 
  Check, 
  AlertCircle, 
  CheckCircle, 
  ChevronDown, 
  ChevronUp, 
  Trash2,
  Lock,
  Mail,
  Dribbble,
  Map as MapIcon,
  HelpCircle,
  Loader2,
  Bomb,
  Coins,
  Handshake
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
// @ts-ignore
import spatialBg from "./assets/images/spatial_bg_1781455392346.jpg";

// Get Google Maps Platform secret key
const API_KEY =
  process.env.GOOGLE_MAPS_PLATFORM_KEY ||
  (import.meta as any).env?.VITE_GOOGLE_MAPS_PLATFORM_KEY ||
  (globalThis as any).GOOGLE_MAPS_PLATFORM_KEY ||
  "";

const hasValidKey = Boolean(API_KEY) && API_KEY !== "YOUR_API_KEY";

// Coordinates for Jeddah, KSA as a natural Arabic location default center
const DIRECT_DEFAULT_CENTER = { lat: 21.5433, lng: 39.1728 };

// Standard Saudi Cities and Districts list
const CITIES_DISTRICTS: Record<string, string[]> = {
  "جدة": [
    "النسيم", "السليمانية", "الصفا", "الروضة", "السامر", "المروة", "الحمراء", "النعيم", "البوادي", "الشرفية", "السلامة", "أبحر الجنوبية", "أبحر الشمالية", "الحمدانية", "الفيصلية", "الوزيرية", "السنابل", "الرحمانية", "البساتين", "المرجان", "حي آخر"
  ],
  "الرياض": [
    "الياسمين", "الملقا", "الصحافة", "النرجس", "العقيق", "الغدير", "الروضة", "الريان", "السلي", "الملز", "العليا", "السليمانية", "النخيل", "حطين", "طويق", "المنار", "النسيم", "الشفا", "السويدي", "حي آخر"
  ],
  "مكة المكرمة": [
    "العوالي", "بطحاء قريش", "الشوقية", "العزيزية", "النسيم", "النزهة", "الزاهر", "الشرايع", "الهجرة", "حي آخر"
  ],
  "المدينة المنورة": [
    "العزيزية", "الفيصلية", "العريض", "الحزام", "الهجرة", "سيد الشهداء", "القبلتين", "شوران", "النهلة", "حي آخر"
  ],
  "الدمام": [
    "الفيصلية", "الشاطئ", "النزهة", "المباركية", "الجلوية", "الزهور", "الريان", "المنار", "حي آخر"
  ],
  "الخبر": [
    "الحزام الذهبي", "الحزام الأخضر", "الراكة", "العقربية", "البايونية", "الجسر", "الخزامى", "حي آخر"
  ],
  "الطائف": [
    "شهار", "الجال", "الفيصلية", "القيم", "الحوية", "السامر", "الوشحاء", "حي آخر"
  ],
  "خميس مشيط": [
    "الراكي", "العزيزية", "النهضة", "المنتزه", "حسام", "الشفاء", "حي آخر"
  ],
  "أبها": [
    "الموظفين", "المروج", "المنهل", "الربوة", "السد", "البديع", "حي آخر"
  ],
  "أخرى": [
    "حي آخر"
  ]
};

export default function App() {
  // Parallax background tilt offset state
  const [bgOffset, setBgOffset] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      const { innerWidth, innerHeight } = window;
      const x = (e.clientX / innerWidth - 0.5) * -25;
      const y = (e.clientY / innerHeight - 0.5) * -25;
      setBgOffset({ x, y });
    };

    const handleOrientation = (e: DeviceOrientationEvent) => {
      if (e.gamma !== null && e.beta !== null) {
        const x = (e.gamma / 30) * -15;
        const y = ((e.beta - 45) / 30) * -15;
        setBgOffset({
          x: Math.min(Math.max(x, -30), 30),
          y: Math.min(Math.max(y, -30), 30),
        });
      }
    };

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("deviceorientation", handleOrientation);
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("deviceorientation", handleOrientation);
    };
  }, []);

  // Form States
  const [name, setName] = useState("");
  const [age, setAge] = useState<string>("");
  const [snapchat, setSnapchat] = useState("");
  const [orientation, setOrientation] = useState("");
  
  // Products multi-select states
  const [showProductsDropdown, setShowProductsDropdown] = useState(false);
  const [selectedProducts, setSelectedProducts] = useState<string[]>([]);
  
  // Conditional Counts/Amounts
  const [bombCount, setBombCount] = useState<number>(1);
  const [cashAmount, setCashAmount] = useState<string>("");
  const [meetingDate, setMeetingDate] = useState("");
  const [meetingTime, setMeetingTime] = useState("");
  const [city, setCity] = useState("");
  const [district, setDistrict] = useState("");
  
  // Dropdown States for City and District
  const [citySelect, setCitySelect] = useState("");
  const [districtSelect, setDistrictSelect] = useState("");
  const [customCity, setCustomCity] = useState("");
  const [customDistrict, setCustomDistrict] = useState("");

  // Sync city selects to final city value
  useEffect(() => {
    if (citySelect === "أخرى") {
      setCity(customCity);
    } else {
      setCity(citySelect);
    }
  }, [citySelect, customCity]);

  // Sync district selects to final district value
  useEffect(() => {
    if (districtSelect === "حي آخر") {
      setDistrict(customDistrict);
    } else {
      setDistrict(districtSelect);
    }
  }, [districtSelect, customDistrict]);
  
  // Warnings
  const [bombWarning, setBombWarning] = useState(false);
  const [cashWarning, setCashWarning] = useState(false);
  
  // Location selectors
  const [location, setLocation] = useState<{ lat: number; lng: number; address?: string } | null>(null);
  const [showMap, setShowMap] = useState(false);
  const [manualLat, setManualLat] = useState("21.5433");
  const [manualLng, setManualLng] = useState("39.1728");

  // App submission statuses
  const [loading, setLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [submittedData, setSubmittedData] = useState<any>(null);
  const [showTelegramModal, setShowTelegramModal] = useState(false);

  // Close product dropdown on clicking outside
  const productsTriggerRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (productsTriggerRef.current && !productsTriggerRef.current.contains(event.target as Node)) {
        setShowProductsDropdown(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Enforce limitations and toggle warning alerts when values modify
  const handleBombChange = (val: number) => {
    if (val > 3) {
      setBombWarning(true);
      setBombCount(3);
    } else {
      setBombWarning(false);
      setBombCount(Math.max(1, val));
    }
  };

  const handleCashChange = (valStr: string) => {
    const cleanStr = valStr.replace(/\D/g, "");
    const numericVal = parseInt(cleanStr, 10) || 0;
    if (numericVal > 50) {
      setCashWarning(true);
      setCashAmount("50");
    } else {
      setCashWarning(false);
      setCashAmount(cleanStr);
    }
  };

  const toggleProduct = (product: string) => {
    if (selectedProducts.includes(product)) {
      setSelectedProducts(selectedProducts.filter((p) => p !== product));
      if (product === "قنابل") setBombWarning(false);
      if (product === "مبلغ كاش") setCashWarning(false);
      if (product === "مقابله") {
        setMeetingDate("");
        setMeetingTime("");
      }
    } else {
      setSelectedProducts([...selectedProducts, product]);
    }
  };

  // Select location on actual Google Map
  const handleGoogleMapClick = (e: any) => {
    if (e.detail?.latLng) {
      const lat = e.detail.latLng.lat;
      const lng = e.detail.latLng.lng;
      setLocation({ lat, lng, address: `إحداثيات مختارة (${lat.toFixed(4)}, ${lng.toFixed(4)})` });
    }
  };

  // Select simulated location coordinates
  const handleMockMapSelect = (lat: number, lng: number) => {
    setLocation({ lat, lng, address: `موقع افتراضي (${lat.toFixed(4)}, ${lng.toFixed(4)})` });
  };

  const handleManualCoordsSubmit = () => {
    const lat = parseFloat(manualLat);
    const lng = parseFloat(manualLng);
    if (!isNaN(lat) && !isNaN(lng)) {
      setLocation({ lat, lng, address: `إحداثيات يدوية (${lat.toFixed(4)}, ${lng.toFixed(4)})` });
    }
  };

  // Submit form data
  const handleSubmitForm = async (e: FormEvent) => {
    e.preventDefault();
    
    // Validations
    if (!name || !age || !snapchat || !orientation || !city || !district || selectedProducts.length === 0 || !location) {
      setStatusMessage({
        type: "error",
        text: "الرجاء استكمال ملء جميع الحقول المطلوبة (بما في ذلك المدينة والحي وتحديد الموقع)."
      });
      return;
    }

    if (selectedProducts.includes("مقابله") && (!meetingDate || !meetingTime)) {
      setStatusMessage({
        type: "error",
        text: "الرجاء تحديد تاريخ ووقت المقابلة الفورية."
      });
      return;
    }

    const finalCashVal = parseFloat(cashAmount) || 0;
    if (selectedProducts.includes("مبلغ كاش") && finalCashVal > 50) {
      setCashWarning(true);
      setStatusMessage({
        type: "error",
        text: "عذراً، يرجى تعديل كاش الطلب بما يتناسب مع الحد الأقصى للمستوى الأول."
      });
      return;
    }

    setLoading(true);
    setStatusMessage(null);

    try {
      const response = await fetch("/api/submit-form", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          name,
          age,
          snapchat,
          orientation,
          selectedProducts,
          bombCount: selectedProducts.includes("قنابل") ? bombCount : 0,
          cashAmount: selectedProducts.includes("مبلغ كاش") ? finalCashVal : 0,
          meetingDate: selectedProducts.includes("مقابله") ? meetingDate : "",
          meetingTime: selectedProducts.includes("مقابله") ? meetingTime : "",
          city,
          district,
          location
        })
      });

      const resJson = await response.json();

      if (response.ok && resJson.success) {
        setSubmittedData({
          name,
          age,
          snapchat,
          orientation,
          selectedProducts,
          bombCount: selectedProducts.includes("قنابل") ? bombCount : 0,
          cashAmount: selectedProducts.includes("مبلغ كاش") ? finalCashVal : 0,
          meetingDate: selectedProducts.includes("مقابله") ? meetingDate : "",
          meetingTime: selectedProducts.includes("مقابله") ? meetingTime : "",
          city,
          district,
          location,
          testUrl: resJson.info?.testUrl
        });
        setStatusMessage({
          type: "success",
          text: resJson.message
        });
        setShowTelegramModal(true);
      } else {
        setStatusMessage({
          type: "error",
          text: resJson.message || "حدث خطأ غير متوقع أثناء إرسال البيانات."
        });
      }
    } catch (err: any) {
      setStatusMessage({
        type: "error",
        text: "لم نتمكن من الوصول للمخدم. يرجى محاولة الإرسال مجدداً."
      });
    } finally {
      setLoading(false);
    }
  };

  const handleResetForm = () => {
    setName("");
    setAge("");
    setSnapchat("");
    setOrientation("");
    setSelectedProducts([]);
    setBombCount(1);
    setCashAmount("");
    setMeetingDate("");
    setMeetingTime("");
    setCity("");
    setDistrict("");
    setCitySelect("");
    setDistrictSelect("");
    setCustomCity("");
    setCustomDistrict("");
    setBombWarning(false);
    setCashWarning(false);
    setLocation(null);
    setShowMap(false);
    setSubmittedData(null);
    setStatusMessage(null);
    setShowTelegramModal(false);
  };

  return (
    <div className="min-h-screen bg-black flex flex-col items-center justify-center p-3 font-sans antialiased text-slate-800 select-none relative overflow-hidden" dir="rtl">
      
      {/* Mobile Viewport Simulation Container - now houses the responsive spatial image background inside it */}
      <div className="bg-slate-900 w-full max-w-[375px] h-[720px] rounded-[42px] shadow-[0_32px_80px_rgba(0,0,0,0.5)] border-[6px] border-slate-900 overflow-hidden flex flex-col relative my-text z-10 transition-all duration-300">
        
        {/* Dynamic Spatial Parallax Background Photo (Inside the Screen Viewport) */}
        <div 
          className="absolute inset-0 pointer-events-none z-0 overflow-hidden"
          style={{ width: "116%", height: "116%", top: "-8%", left: "-8%" }}
        >
          <img 
            src={spatialBg} 
            alt="Spatial Background" 
            className="w-full h-full object-cover select-none scale-105"
            style={{
              transform: `translate3d(${bgOffset.x}px, ${bgOffset.y}px, 0)`,
              transition: "transform 0.15s cubic-bezier(0.25, 0.8, 0.25, 1)",
              filter: "brightness(0.95) contrast(1.02)",
            }}
          />
          {/* Soft premium light atmosphere gradient wash over the photo so that all form elements contrast perfectly */}
          <div className="absolute inset-0 bg-gradient-to-b from-white/92 via-white/85 to-white/95 mix-blend-normal"></div>
          <div className="absolute inset-0 bg-white/10 backdrop-blur-[1px]"></div>
        </div>

        {/* Phone Status Bar Simulation */}
        <div className="h-8 w-full flex justify-between items-center px-6 pt-3 select-none text-slate-500 shrink-0 relative z-10">
          <span className="text-[10px] font-bold">9:41</span>
          <div className="flex gap-1 items-center">
            <span className="text-[8px] font-bold tracking-wider opacity-60">5G</span>
            <div className="w-4 h-2.5 bg-slate-200/80 rounded-xs flex items-center p-0.5">
              <div className="w-2.5 h-full bg-slate-950 rounded-2xs"></div>
            </div>
          </div>
        </div>

        {/* Form Header Section */}
        <div className="px-6 py-4 shrink-0 flex justify-between items-start relative z-10">
          <div>
            <h1 className="text-md font-black text-slate-900 leading-none">نموذج طلب الخدمة</h1>
          </div>
          <span className="text-[8px] font-mono font-bold bg-slate-100/80 text-slate-500 py-0.5 px-1.5 rounded">
            آمن 100%
          </span>
        </div>

        {/* Scrollable Form Content */}
        <div className="flex-1 px-6 pb-2 space-y-4 overflow-y-auto scrollbar-thin relative z-10">
          
          {/* Status / Announcement Banner if any */}
          {statusMessage && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              className={`p-2.5 rounded-xl text-[10px] leading-relaxed border ${
                statusMessage.type === "error" 
                  ? "bg-red-50 border-red-100 text-red-700" 
                  : "bg-emerald-50 border-emerald-100 text-emerald-800"
              }`}
            >
              {statusMessage.text}
            </motion.div>
          )}

          {submittedData ? (
            /* Elegant minimalist completed overview matching the Clean Minimalism mood */
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="space-y-3 py-2 text-right"
            >
              <div className="bg-emerald-50/50 rounded-2xl p-3 border border-emerald-100 flex items-center gap-2">
                <Check className="text-emerald-600 w-4 h-4" />
                <span className="text-[10px] font-bold text-emerald-800">تم تأكيد استلام طلبك بنجاح!</span>
              </div>

              <div className="bg-slate-50 rounded-2xl p-3 border border-slate-100 space-y-1.5 text-[10px]">
                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-400">الاسم المستعار:</span>
                  <span className="text-slate-900 font-bold">{submittedData.name}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-400">العمر:</span>
                  <span className="text-slate-900 font-bold">{submittedData.age} سنة</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-400">سناب شات:</span>
                  <span className="text-slate-900 font-bold tracking-tight">{submittedData.snapchat}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-400">الميول:</span>
                  <span className="text-slate-900 font-bold text-indigo-600">{submittedData.orientation}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-400">المطلوب غرضاً:</span>
                  <span className="text-indigo-600 font-bold">
                    {submittedData.selectedProducts.map((p: string) => {
                      if (p === "قنابل") return `قنابل (${submittedData.bombCount} حبات)`;
                      if (p === "مبلغ كاش") return `كاش (${submittedData.cashAmount} ريال)`;
                      return p;
                    }).join("، ")}
                  </span>
                </div>
                <div className="pt-1.5">
                  <span className="text-slate-400 block mb-0.5">خط العرض & خط الطول:</span>
                  <span className="font-mono text-[9px] text-slate-700 bg-white p-1 rounded border border-slate-100 block text-center">
                    {submittedData.location.lat.toFixed(6)}, {submittedData.location.lng.toFixed(6)}
                  </span>
                </div>
              </div>

              {submittedData.testUrl && (
                <div className="bg-slate-50 border border-indigo-100/40 p-2.5 rounded-xl space-y-1.5">
                  <span className="text-[9px] font-bold text-indigo-700 block">📬 محاكاة صندوق البريد المستلم:</span>
                  <p className="text-[9px] text-slate-500 leading-normal">
                    تم إرسال نسخة من الطلب بنجاح إلى الايميل مجاناً. يمكنك معاينتها فوراً بالضغط أدناه:
                  </p>
                  <a
                    href={submittedData.testUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 w-full justify-center py-2 bg-indigo-50 border border-indigo-100 hover:bg-indigo-100/50 text-indigo-700 rounded-xl text-[9px] font-bold transition-all"
                  >
                    <Mail size={11} />
                    معاينة رسالة الإشعار المستلمة
                  </a>
                </div>
              )}

              <button
                onClick={handleResetForm}
                className="w-full mt-2 py-3 bg-slate-900 hover:bg-slate-850 text-white rounded-2xl text-[10px] font-bold transition-all"
              >
                تلقي طلب جديد
              </button>
            </motion.div>
          ) : (
            <form onSubmit={handleSubmitForm} className="space-y-4">
              
              {/* Basic Info input grid */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[9px] font-bold text-slate-700 mb-1 mr-1">الاسم المستعار</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="حفاظاً على الخصوصية"
                    required
                    className="w-full bg-slate-50 border border-slate-100 rounded-lg py-1.5 px-2.5 text-[10px] placeholder-slate-300 focus:bg-white focus:border-indigo-500/20 outline-none transition-all"
                  />
                </div>
                
                <div>
                  <label className="block text-[9px] font-bold text-slate-700 mb-1 mr-1">العمر</label>
                  <input
                    type="text"
                    pattern="[0-9]*"
                    inputMode="numeric"
                    value={age}
                    onChange={(e) => setAge(e.target.value.replace(/\D/g, ""))}
                    placeholder="رقم فقط"
                    required
                    className="w-full bg-slate-50 border border-slate-100 rounded-lg py-1.5 px-2.5 text-[10px] text-center placeholder-slate-300 focus:bg-white focus:border-indigo-500/20 outline-none transition-all"
                  />
                </div>
              </div>

              {/* Social Snap & Orientation Select Option */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[9px] font-bold text-slate-700 mb-1 mr-1">يوزر سناب شات وهمي</label>
                  <input
                    type="text"
                    value={snapchat}
                    onChange={(e) => setSnapchat(e.target.value)}
                    placeholder="الرجاء كتابة اي يوزر سناب غير رسمي"
                    required
                    className="w-full bg-slate-50 border border-slate-100 rounded-lg py-1.5 px-2.5 text-[10px] placeholder-slate-400 focus:bg-white focus:border-indigo-500/20 outline-none transition-all text-right"
                  />
                </div>

                <div>
                  <label className="block text-[9px] font-bold text-slate-700 mb-1 mr-1">الميول</label>
                  <div className="relative">
                    <select
                      value={orientation}
                      onChange={(e) => setOrientation(e.target.value)}
                      required
                      className="w-full bg-slate-50 border border-slate-100 rounded-lg py-1.5 px-2.5 text-[10px] text-right appearance-none cursor-pointer focus:bg-white focus:border-indigo-500/20 outline-none transition-all"
                    >
                      <option value="" disabled>الرجاء الاختيار</option>
                      <option value="موجب">موجب</option>
                      <option value="سالب">سالب</option>
                      <option value="مبادل">مبادل</option>
                    </select>
                    <div className="absolute left-2.5 top-2.5 pointer-events-none text-slate-400">
                      <ChevronDown size={11} />
                    </div>
                  </div>
                </div>
              </div>

              {/* Product selection: Three fields in a single row next to each other */}
              <div className="space-y-1.5">
                <label className="block text-[9px] font-bold text-slate-700 mr-1">المنتجات المطلوبة</label>
                
                <div className="grid grid-cols-3 gap-2">
                  {/* Card 1: قنابل */}
                  <div className="flex flex-col">
                    <button
                      type="button"
                      onClick={() => toggleProduct("قنابل")}
                      className={`py-1 px-1 rounded-lg text-[10px] font-bold text-center border transition-all cursor-pointer flex flex-col items-center justify-center gap-1 min-h-[52px] ${
                        selectedProducts.includes("قنابل")
                          ? "bg-indigo-50 border-indigo-500 text-indigo-700"
                          : "bg-slate-50 border-slate-100 hover:bg-slate-100/70 text-slate-600"
                      }`}
                    >
                      <Bomb size={14} className={selectedProducts.includes("قنابل") ? "text-indigo-600" : "text-slate-400"} />
                      <span className="leading-none text-[9px]">قنابل</span>
                      <div className={`w-3 h-3 rounded border flex items-center justify-center shrink-0 ${
                        selectedProducts.includes("قنابل") ? "bg-indigo-600 border-indigo-600 text-white" : "border-slate-300 bg-white"
                      }`}>
                        {selectedProducts.includes("قنابل") && <Check size={7} />}
                      </div>
                    </button>
                    
                    {/* Quantity field under "قنابل" */}
                    <AnimatePresence>
                      {selectedProducts.includes("قنابل") && (
                        <motion.div
                          initial={{ opacity: 0, y: -4, height: 0 }}
                          animate={{ opacity: 1, y: 0, height: "auto" }}
                          exit={{ opacity: 0, y: -4, height: 0 }}
                          className="overflow-hidden"
                        >
                          <div className="bg-red-50/40 p-1 rounded-lg border border-red-100/50 flex flex-col items-center gap-1 mt-1">
                            <span className="text-[8px] font-bold text-slate-500">الكمية</span>
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => handleBombChange(bombCount - 1)}
                                className="w-4.5 h-4.5 bg-white rounded border border-red-200 text-red-500 font-bold text-[9px] flex items-center justify-center active:scale-95 transition"
                              >
                                -
                              </button>
                              <span className="text-[9px] font-bold font-mono px-1">{bombCount}</span>
                              <button
                                type="button"
                                onClick={() => handleBombChange(bombCount + 1)}
                                className="w-4.5 h-4.5 bg-white rounded border border-red-200 text-red-500 font-bold text-[9px] flex items-center justify-center active:scale-95 transition"
                              >
                                +
                              </button>
                            </div>
                            {bombWarning && (
                              <p className="text-[7.5px] text-red-650 font-black text-center leading-tight mt-0.5 px-0.5">
                                انت في المستوى الاول من المعرفه الحد الاقصى المسموح لك هو 3
                              </p>
                            )}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
 
                  {/* Card 2: كاش */}
                  <div className="flex flex-col">
                    <button
                      type="button"
                      onClick={() => toggleProduct("مبلغ كاش")}
                      className={`py-1 px-1 rounded-lg text-[10px] font-bold text-center border transition-all cursor-pointer flex flex-col items-center justify-center gap-1 min-h-[52px] ${
                        selectedProducts.includes("مبلغ كاش")
                          ? "bg-indigo-50 border-indigo-500 text-indigo-700"
                          : "bg-slate-50 border-slate-100 hover:bg-slate-100/70 text-slate-600"
                      }`}
                    >
                      <Coins size={14} className={selectedProducts.includes("مبلغ كاش") ? "text-indigo-600" : "text-slate-400"} />
                      <span className="leading-none text-[9px]">كاش</span>
                      <div className={`w-3 h-3 rounded border flex items-center justify-center shrink-0 ${
                        selectedProducts.includes("مبلغ كاش") ? "bg-indigo-600 border-indigo-600 text-white" : "border-slate-300 bg-white"
                      }`}>
                        {selectedProducts.includes("مبلغ كاش") && <Check size={7} />}
                      </div>
                    </button>
 
                    {/* Amount field under "كاش" */}
                    <AnimatePresence>
                      {selectedProducts.includes("مبلغ كاش") && (
                        <motion.div
                          initial={{ opacity: 0, y: -4, height: 0 }}
                          animate={{ opacity: 1, y: 0, height: "auto" }}
                          exit={{ opacity: 0, y: -4, height: 0 }}
                          className="overflow-hidden"
                        >
                          <div className="bg-red-50/40 p-1 rounded-lg border border-red-100/50 flex flex-col items-center gap-1 mt-1">
                            <span className="text-[8px] font-bold text-slate-500">المبلغ</span>
                            <input
                              type="text"
                              inputMode="numeric"
                              pattern="[0-9]*"
                              placeholder="الرجاء تحديد المبلغ"
                              value={cashAmount}
                              onChange={(e) => handleCashChange(e.target.value)}
                              className="w-full bg-white border border-red-200 rounded p-1 text-[9px] text-center font-bold text-red-700 placeholder-slate-400 outline-none"
                            />
                            {cashWarning && (
                              <p className="text-[7.5px] text-red-650 font-black text-center leading-tight mt-0.5 px-0.5">
                                انت في المستوى الاول من المعرفه الحد الاقصى المسموح لك هو 50 ريال
                              </p>
                            )}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
 
                  {/* Card 3: مقابله */}
                  <div className="flex flex-col">
                    <button
                      type="button"
                      onClick={() => toggleProduct("مقابله")}
                      className={`py-1 px-1 rounded-lg text-[10px] font-bold text-center border transition-all cursor-pointer flex flex-col items-center justify-center gap-1 min-h-[52px] ${
                        selectedProducts.includes("مقابله")
                          ? "bg-indigo-50 border-indigo-500 text-indigo-700"
                          : "bg-slate-50 border-slate-100 hover:bg-slate-100/70 text-slate-600"
                      }`}
                    >
                      <Handshake size={14} className={selectedProducts.includes("مقابله") ? "text-indigo-600" : "text-slate-400"} />
                      <span className="leading-none text-[9px]">مقابلة</span>
                      <div className={`w-3 h-3 rounded border flex items-center justify-center shrink-0 ${
                        selectedProducts.includes("مقابله") ? "bg-indigo-600 border-indigo-600 text-white" : "border-slate-300 bg-white"
                      }`}>
                        {selectedProducts.includes("مقابله") && <Check size={7} />}
                      </div>
                    </button>
 
                    {/* Status / Date-Time Inputs under "مقابلة" */}
                    <AnimatePresence>
                      {selectedProducts.includes("مقابله") && (
                        <motion.div
                          initial={{ opacity: 0, y: -4, height: 0 }}
                          animate={{ opacity: 1, y: 0, height: "auto" }}
                          exit={{ opacity: 0, y: -4, height: 0 }}
                          className="overflow-hidden"
                        >
                          <div className="bg-indigo-50/40 p-1.5 rounded-lg border border-indigo-100/50 flex flex-col items-stretch gap-1 mt-1 text-right">
                            <span className="text-[7px] font-bold text-indigo-500 text-center block">تحديد تاريخ ووقت المقابلة</span>
                            <div className="space-y-1">
                              <input
                                type="date"
                                value={meetingDate}
                                onChange={(e) => setMeetingDate(e.target.value)}
                                required
                                className="w-full bg-white border border-indigo-200 rounded p-0.5 text-[8.5px] text-center font-bold text-indigo-800 outline-none"
                              />
                              <input
                                type="time"
                                value={meetingTime}
                                onChange={(e) => setMeetingTime(e.target.value)}
                                required
                                className="w-full bg-white border border-indigo-200 rounded p-0.5 text-[8.5px] text-center font-bold text-indigo-800 outline-none"
                              />
                            </div>
                            <span className="text-[7.5px] font-bold text-indigo-700 text-center block mt-0.5">تسليم يدوي مؤكد ✅</span>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>
              </div>

              {/* Location Selector Styled Map Pin Area */}
              <div className="space-y-1.5">
                <label className="block text-[9px] font-bold text-slate-700 mb-1 mr-1">موقع وضع المنتجات التسليم</label>
                
                {/* City and District Dropdowns */}
                <div className="space-y-1.5 mt-0.5 mb-1">
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[8px] font-bold text-slate-700 mb-0.5 mr-1">المدينة</label>
                      <div className="relative">
                        <select
                          id="city-select"
                          value={citySelect}
                          onChange={(e) => {
                            const val = e.target.value;
                            setCitySelect(val);
                            setDistrictSelect("");
                            setCustomDistrict("");
                          }}
                          required
                          className="w-full bg-slate-50 border border-slate-100 rounded-lg py-1.5 px-2 pr-2 pl-6 text-[9.5px] focus:bg-white focus:border-indigo-500/20 outline-none transition-all text-right appearance-none"
                        >
                          <option value="">اختر المدينة...</option>
                          {Object.keys(CITIES_DISTRICTS).map((c) => (
                            <option key={c} value={c}>
                              {c}
                            </option>
                          ))}
                        </select>
                        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-2 text-slate-400">
                          <ChevronDown size={10} />
                        </div>
                      </div>
                    </div>

                    <div>
                      <label className="block text-[8px] font-bold text-slate-700 mb-0.5 mr-1">الحي</label>
                      <div className="relative">
                        <select
                          id="district-select"
                          value={districtSelect}
                          onChange={(e) => setDistrictSelect(e.target.value)}
                          disabled={!citySelect}
                          required
                          className="w-full bg-slate-50 border border-slate-100 rounded-lg py-1.5 px-2 pr-2 pl-6 text-[9.5px] focus:bg-white focus:border-indigo-500/20 outline-none transition-all text-right appearance-none disabled:opacity-55"
                        >
                          {!citySelect ? (
                            <option value="">اختر المدينة أولاً</option>
                          ) : (
                            <>
                              <option value="">اختر الحي...</option>
                              {(CITIES_DISTRICTS[citySelect] || []).map((d) => (
                                <option key={d} value={d}>
                                  {d}
                                </option>
                              ))}
                            </>
                          )}
                        </select>
                        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-2 text-slate-400">
                          <ChevronDown size={10} />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Manual / Custom entries if "أخرى" or "حي آخر" is selected */}
                  <AnimatePresence>
                    {(citySelect === "أخرى" || districtSelect === "حي آخر") && (
                      <motion.div
                        initial={{ opacity: 0, y: -4, height: 0 }}
                        animate={{ opacity: 1, y: 0, height: "auto" }}
                        exit={{ opacity: 0, y: -4, height: 0 }}
                        className="grid grid-cols-2 gap-2 overflow-hidden pt-1"
                      >
                        {citySelect === "أخرى" ? (
                          <div>
                            <label className="block text-[7.5px] font-bold text-indigo-600 mb-0.5 mr-1">اكتب اسم المدينة</label>
                            <input
                              id="custom-city-input"
                              type="text"
                              placeholder="مثال: مكة، الدمام..."
                              value={customCity}
                              onChange={(e) => setCustomCity(e.target.value)}
                              required
                              className="w-full bg-white border border-indigo-200 rounded-lg py-1.5 px-2 text-[9.5px] placeholder-slate-300 focus:border-indigo-500 outline-none transition-all text-right"
                            />
                          </div>
                        ) : (
                          <div />
                        )}

                        {districtSelect === "حي آخر" ? (
                          <div>
                            <label className="block text-[7.5px] font-bold text-indigo-600 mb-0.5 mr-1">اكتب اسم الحي</label>
                            <input
                              id="custom-district-input"
                              type="text"
                              placeholder="اسم الحي كتابة..."
                              value={customDistrict}
                              onChange={(e) => setCustomDistrict(e.target.value)}
                              required
                              className="w-full bg-white border border-indigo-200 rounded-lg py-1.5 px-2 text-[9.5px] placeholder-slate-300 focus:border-indigo-500 outline-none transition-all text-right"
                            />
                          </div>
                        ) : (
                          <div />
                        )}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
                
                <button
                  type="button"
                  onClick={() => setShowMap(!showMap)}
                  className={`w-full py-1.5 px-3 rounded-lg border text-[10px] font-semibold transition-all flex items-center justify-between ${
                    location 
                      ? "bg-emerald-50/30 border-emerald-100 text-emerald-800" 
                      : "bg-slate-50 border-slate-100 hover:bg-slate-100 text-slate-700"
                  }`}
                >
                  <span className="flex items-center gap-1">
                    <MapPin size={12} className={location ? "text-emerald-500" : "text-indigo-500"} />
                    {location ? location.address || "تم تثبيت الموقع بنجاح" : "اضغط لعرض الخريطة وتحديد موقع وضع المنتجات"}
                  </span>
                  <span className="text-[8px] py-0.5 px-2 bg-white rounded border border-slate-200/50">
                    {showMap ? "إخفاء" : "عرض"}
                  </span>
                </button>

                {/* Minimal preview block or expanding maps block */}
                <div className="rounded-2xl overflow-hidden border border-slate-100 bg-slate-50">
                  {location && !showMap && (
                    <div className="w-full h-20 bg-slate-100 relative overflow-hidden flex items-center justify-center">
                       <div className="absolute inset-0 bg-slate-200 bg-[radial-gradient(#94a3b8_1px,transparent_1px)] [background-size:16px_16px] opacity-40"></div>
                       <div className="z-10 bg-white/95 backdrop-blur px-3 py-1.5 rounded-full shadow-xs flex items-center gap-1.5">
                         <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
                         <span className="text-[9px] font-bold text-slate-800">تم تحديد موقعك بدقة على الخارطة</span>
                       </div>
                    </div>
                  )}

                  {(!location || showMap) && (
                    <div className="p-2 space-y-2">
                      {hasValidKey ? (
                        <div className="w-full h-40 overflow-hidden relative rounded-xl border border-slate-100">
                          <APIProvider apiKey={API_KEY} version="weekly">
                            <Map
                              defaultCenter={location || DIRECT_DEFAULT_CENTER}
                              defaultZoom={11}
                              mapId="MINIMAL_MAP_FINDER"
                              onClick={handleGoogleMapClick}
                              style={{ width: "100%", height: "100%" }}
                              internalUsageAttributionIds={["gmp_mcp_codeassist_v1_aistudio"]}
                            >
                              {location && (
                                <AdvancedMarker position={location}>
                                  <Pin background="#4f46e5" glyphColor="#ffffff" />
                                </AdvancedMarker>
                              )}
                            </Map>
                          </APIProvider>
                        </div>
                      ) : (
                        <div className="p-2.5 text-right">
                          <p className="text-[8px] font-semibold text-amber-800 bg-amber-50 rounded-lg p-2 border border-amber-100/60 leading-normal mb-2">
                            اختر من الخيارات السريعة المحاكاة في وضع المعاينة للأمان والسرية:
                          </p>
                          <div className="grid grid-cols-2 gap-1 mb-2">
                            {[
                              { name: "شمال الرياض", lat: 24.7801, lng: 46.6802 },
                              { name: "وسط جدة", lat: 21.5433, lng: 39.1728 },
                              { name: "مكة المكرّمة", lat: 21.3891, lng: 39.8579 }
                            ].map((preset) => (
                              <button
                                key={preset.name}
                                type="button"
                                onClick={() => handleMockMapSelect(preset.lat, preset.lng)}
                                className={`p-1.5 rounded-lg text-[9px] text-center border font-medium ${
                                  location && Math.abs(location.lat - preset.lat) < 0.001
                                    ? "bg-slate-900 border-slate-900 text-white"
                                    : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
                                }`}
                              >
                                {preset.name}
                              </button>
                            ))}
                          </div>

                          <div className="flex gap-1.5 mt-2">
                            <input
                              type="text"
                              placeholder="خط عرض"
                              value={manualLat}
                              onChange={(e) => setManualLat(e.target.value)}
                              className="w-1/2 p-1.5 text-[9px] text-center border border-slate-100 rounded-lg bg-white"
                            />
                            <input
                              type="text"
                              placeholder="خط طول"
                              value={manualLng}
                              onChange={(e) => setManualLng(e.target.value)}
                              className="w-1/2 p-1.5 text-[9px] text-center border border-slate-100 rounded-lg bg-white"
                            />
                          </div>
                          
                          <button
                            type="button"
                            onClick={handleManualCoordsSubmit}
                            className="w-full mt-1.5 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-[9px] font-bold"
                          >
                            تثبيت الإحداثيات اليدوية
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* Delivery Time Alert */}
              <div className="text-center pt-2 space-y-1">
                <p className="text-[10px] font-bold text-red-600">
                  * سيتم توصيل المنتجات في مدة اقصاها 45 دقيقة
                </p>
                <p className="text-[8.5px] font-bold text-slate-500 leading-normal px-2">
                  عند توصيل المنتجات لاقرب موقع للموقع المسجل ، سيتم تزويدك بصوره توضيحيه عن مكان وضع المنتجات
                </p>
              </div>

            </form>
          )}

        </div>

        {/* Action Button Segment in Footer Layout */}
        {!submittedData && (
          <div className="p-5 pt-2 shrink-0 border-t border-slate-100/60 bg-white/70 backdrop-blur-md relative z-10">
            <button
              onClick={() => {
                const formEl = document.querySelector("form");
                if (formEl) formEl.requestSubmit();
              }}
              disabled={loading}
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-3.5 rounded-3xl text-[11px] font-black tracking-wide shadow-[0_12px_24px_rgba(79,70,229,0.15)] active:scale-95 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2 size={12} className="animate-spin text-white" />
                  <span>برجاء الانتظار...</span>
                </>
              ) : (
                <span>تأكيد وإرسال الطلب</span>
              )}
            </button>
            <div className="mt-3 flex justify-center">
              <div className="w-16 h-1 bg-slate-200 rounded-full"></div>
            </div>
          </div>
        )}

        {/* Telegram Redirect Popup Modal */}
        <AnimatePresence>
          {showTelegramModal && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-950/60 backdrop-blur-xs z-50 flex items-center justify-center p-4"
            >
              <motion.div
                initial={{ scale: 0.9, y: 20 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.9, y: 20 }}
                className="bg-white w-full max-w-[300px] rounded-[28px] p-5 text-center shadow-2xl border border-slate-100 flex flex-col items-center gap-4"
              >
                {/* Accent Icon/Badge */}
                <div className="w-12 h-12 bg-[#229ED9]/10 rounded-full flex items-center justify-center text-[#229ED9]">
                  <MessageSquare size={24} className="fill-current stroke-none" />
                </div>

                <div className="space-y-1.5">
                  <h3 className="text-xs font-bold text-slate-950">متابعة طلبك فوراً</h3>
                  <p className="text-[9px] text-slate-500 leading-normal font-medium">
                    للإتصال وتسهيل عملية تسليم واستلام طلبك، يرجى الانتقال مباشرةً للمحادثة الفورية آمنة وسريعة عبر تليجرام.
                  </p>
                </div>

                <div className="w-full space-y-1.5 pt-1">
                  <a
                    href="https://t.me/rai_sr"
                    target="_blank"
                    rel="noreferrer"
                    className="w-full py-2 bg-[#229ED9] hover:bg-[#1f8ec4] text-white rounded-lg text-[9px] font-bold transition-all flex items-center justify-center gap-1 shadow-[0_4px_10px_rgba(34,158,217,0.3)]"
                  >
                    <span>الانتقال للمحادثة الفورية</span>
                    <span>🚀</span>
                  </a>
                  
                  <button
                    type="button"
                    onClick={() => setShowTelegramModal(false)}
                    className="w-full py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg text-[9px] font-bold transition-all"
                  >
                    إغلاق النافذة
                  </button>
                </div>

                <p className="text-[7px] text-slate-400 font-medium leading-none">
                  متاحون لخدمتكم على مدار الساعة
                </p>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

      </div>
    </div>
  );
}
