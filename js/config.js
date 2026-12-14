const BUSINESS = {
  name: "Will Góngora Barbería Profesional",
  shortName: "Will Góngora",
  whatsapp: "573016849556",
  whatsappDisplay: "+57 301 6849556",
  shopAddress: "Carrera 15 número 22 norte, local 5 - 2, barbería Dubai Style, Armenia, Quindío",
  email: "contacto@willgongorabarberia.com",
  logo: "https://res.cloudinary.com/gobieqlb/image/upload/v1785336376/ChatGPT_Image_29_jul_2026_09_46_04_a.m._rdzoat.png",
  tagline: "Tu estilo, en la comodidad de tu hogar.",
  subTagline: "Servicio profesional de barbería a domicilio en todo el Quindío.",
  hours: [
    { day: "Lunes a Viernes", time: "9:00 a.m. – 8:00 p.m." },
    { day: "Sábados", time: "9:00 a.m. – 6:00 p.m." },
    { day: "Domingos", time: "10:00 a.m. – 3:00 p.m." }
  ],
  hoursNote: "Horarios editables desde js/config.js",
  slotStart: 9,
  slotEnd: 20,
  slotDuration: 60
};

const MUNICIPIOS = [
  "Armenia",
  "Calarcá",
  "La Tebaida",
  "Montenegro",
  "Quimbaya",
  "Circasia",
  "Salento",
  "Filandia",
  "Buenavista",
  "Córdoba",
  "Génova",
  "Pijao"
];

const SERVICES = [
  { id: "corte", name: "Corte de cabello", duration: 45, desc: "Corte clásico o moderno, adaptado a tu estilo." },
  { id: "barba", name: "Arreglo de barba", duration: 30, desc: "Perfilado, diseño y afeitado de precisión." },
  { id: "corte-barba", name: "Corte + Barba", duration: 60, desc: "El combo completo para una imagen impecable." },
  { id: "otro", name: "Otro servicio", duration: 45, desc: "Cuéntanos qué necesitas y lo coordinamos." }
];

const VIDEOS = {
  hero: "https://res.cloudinary.com/gobieqlb/video/upload/v1785360704/VID-20260729-WA0057_1_t0r4eu.mp4",
  process: "https://res.cloudinary.com/gobieqlb/video/upload/v1785360704/VID-20260728-WA0088_c97dll.mp4"
};

const GALLERY = [
  {
    src: "https://res.cloudinary.com/gobieqlb/image/upload/v1785333916/WhatsApp_Image_2026-07-28_at_4.54.22_PM_rkxnyd.jpg",
    category: "proceso",
    alt: "Barbero trabajando a domicilio"
  },
  {
    src: "https://res.cloudinary.com/gobieqlb/image/upload/v1785333917/WhatsApp_Image_2026-07-28_at_4.55.21_PM_1_gapzns.jpg",
    category: "proceso",
    alt: "Servicio de barbería en casa del cliente"
  },
  {
    src: "https://res.cloudinary.com/gobieqlb/image/upload/v1785333917/WhatsApp_Image_2026-07-28_at_4.55.18_PM_1_wvgrhm.jpg",
    category: "resultados",
    alt: "Corte de cabello terminado"
  },
  {
    src: "https://res.cloudinary.com/gobieqlb/image/upload/v1785333916/WhatsApp_Image_2026-07-28_at_4.55.18_PM_hk6ekj.jpg",
    category: "resultados",
    alt: "Resultado de corte profesional"
  },
  {
    src: "https://res.cloudinary.com/gobieqlb/image/upload/v1785333916/WhatsApp_Image_2026-07-28_at_4.55.16_PM_1_o73qhx.jpg",
    category: "resultados",
    alt: "Estilo de corte a domicilio"
  },
  {
    src: "https://res.cloudinary.com/gobieqlb/image/upload/v1785333916/WhatsApp_Image_2026-07-28_at_4.55.19_PM_1_ixsihw.jpg",
    category: "resultados",
    alt: "Detalle de corte de cabello"
  },
  {
    src: "https://res.cloudinary.com/gobieqlb/image/upload/v1785333916/WhatsApp_Image_2026-07-28_at_4.54.03_PM_xet1xy.jpg",
    category: "resultados",
    alt: "Trabajo de barbería finalizado"
  },
  {
    src: "https://res.cloudinary.com/gobieqlb/image/upload/v1785333916/WhatsApp_Image_2026-07-28_at_4.55.15_PM_qvvokk.jpg",
    category: "resultados",
    alt: "Corte de precisión Will Góngora"
  }
];
