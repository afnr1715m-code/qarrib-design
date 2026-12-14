import type { Banner } from "../types/domain";
import banner2 from "../assets/photos/banner-2.jpg";
import flowers1 from "../assets/photos/flowers-1.jpg";
import coffee1 from "../assets/photos/coffee-1.jpg";
import matcha1 from "../assets/photos/matcha-1.jpg";
import foodHomestyle1 from "../assets/photos/food-homestyle-1.jpg";
import perfumeBanner1 from "../assets/photos/perfume-banner-1.jpg";

export const MOCK_CITIES: string[] = [
  "الرياض",
  "جدة",
  "الدمام",
  "الخبر",
  "مكة المكرمة",
  "المدينة المنورة",
  "الطائف",
  "أبها",
  "الأحساء",
  "القصيم",
  "تبوك",
  "حائل",
  "نجران",
  "جازان",
  "ينبع",
];

export const MOCK_BANNERS: Banner[] = [
  {
    id: "banner1",
    image: banner2,
    title: "مشروعك يستحق أن يُكتشف",
    linkLabel: "أنشئ متجرك مجانًا",
    linkTo: "/join",
  },
  {
    id: "banner2",
    image: flowers1,
    title: "ورود وتنسيقات طازجة من مشاريع محلية",
    linkLabel: "استكشف الآن",
    linkTo: "/explore?category=flowers",
  },
  {
    id: "banner3",
    image: coffee1,
    title: "قهوة مختصة محمصة محليًا",
    linkLabel: "تصفّح المشاريع",
    linkTo: "/explore?category=coffee",
  },
  {
    id: "banner4",
    image: foodHomestyle1,
    title: "مأكولات منزلية طازجة بين يديك",
    linkLabel: "تصفّح المأكولات",
    linkTo: "/explore?category=home-food",
  },
  {
    id: "banner5",
    image: matcha1,
    title: "ماتشا ومشروبات باردة من بيوت سعودية",
    linkLabel: "اكتشف المشروبات",
    linkTo: "/explore?category=coffee",
  },
  {
    id: "banner6",
    image: perfumeBanner1,
    title: "عطور وبخور فاخرة من مشاريع سعودية",
    linkLabel: "تصفّح العطور",
    linkTo: "/explore?category=perfume",
  },
];

