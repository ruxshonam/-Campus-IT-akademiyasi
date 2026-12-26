// server/app.ts
import express from "express";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

// server/db.ts
import fs from "fs";
import path from "path";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

// server/examQuestions.ts
var SEED_EXAM_QUESTIONS = [
  // ==========================================================
  // 1. ROBOTOTEXNIKA VA ARDUINO (24 ta savol)
  // ==========================================================
  // Mavzu: Arduino asoslari
  {
    id: "ex-rob-1",
    courseId: "crs-robotics",
    topic: "Arduino asoslari",
    difficulty: "EASY",
    question: "Arduino Uno platasidagi GND pini nima ma'noni anglatadi?",
    options: ["Umumiy yer (Ground / Minus)", "Yuqori quvvat manbai", "Raqamli signal uzatuvchi", "Tezlikni oshiruvchi"],
    correctIndex: 0,
    explanation: "GND (Ground) \u2014 elektr zanjirining umumiy minus (0V) qutbi hisoblanadi."
  },
  {
    id: "ex-rob-2",
    courseId: "crs-robotics",
    topic: "Arduino asoslari",
    difficulty: "EASY",
    question: "Arduino dasturida qaysi funksiya plata ishga tushganda faqat BIR marta bajariladi?",
    options: ["loop()", "setup()", "start()", "init()"],
    correctIndex: 1,
    explanation: "setup() funksiyasi pin rejimlarini va dastlabki sozlamalarni belgilash uchun faqat bir marta ishga tushadi."
  },
  {
    id: "ex-rob-3",
    courseId: "crs-robotics",
    topic: "Arduino asoslari",
    difficulty: "EASY",
    question: "Arduino Uno da nechta raqamli (Digital) kirish/chiqish pini mavjud?",
    options: ["6 ta (0-5)", "10 ta (0-9)", "14 ta (0-13)", "20 ta (0-19)"],
    correctIndex: 2,
    explanation: "Arduino Uno platasida 0 dan 13 gacha jami 14 ta raqamli (Digital I/O) pin bor."
  },
  {
    id: "ex-rob-4",
    courseId: "crs-robotics",
    topic: "Arduino asoslari",
    difficulty: "MEDIUM",
    question: "Arduino dasturida 13-pinni chiqish (OUTPUT) rejimiga o'tkazish kodi qaysi?",
    options: ["pinMode(13, OUTPUT);", "setPin(13, OUT);", "digitalWrite(13, OUTPUT);", "mode(13, WRITE);"],
    correctIndex: 0,
    explanation: "pinMode(pin, rejim) funksiyasi pinni INPUT yoki OUTPUT sifatida sozlaydi."
  },
  {
    id: "ex-rob-5",
    courseId: "crs-robotics",
    topic: "Arduino asoslari",
    difficulty: "MEDIUM",
    question: "Arduino Uno dagi ~ belgisi bor PWM pinlar nima uchun ishlatiladi?",
    options: ["Faqat GND ulash uchun", "O'xshash (analog) signal kabi kuchlanish/yorug'likni boshqarish uchun", "USB ulash uchun", "Xotirani kengaytirish uchun"],
    correctIndex: 1,
    explanation: "PWM (Pulse Width Modulation) pinlar (3, 5, 6, 9, 10, 11) LED yorqinligi va motor tezligini analogWrite() bilan boshqaradi."
  },
  {
    id: "ex-rob-6",
    courseId: "crs-robotics",
    topic: "Arduino asoslari",
    difficulty: "HARD",
    question: "Arduino da dasturni to'xtatib qo'ymasdan (non-blocking) vaqtni o'lchash uchun qaysi funksiya afzal?",
    options: ["delay(1000)", "sleep(1)", "millis()", "pause()"],
    correctIndex: 2,
    explanation: "delay() butun dasturni to'xtatib qo'yadi, millis() esa plata yoqilgandan beri o'tgan millisekundni qaytarib parallel ishlashga imkon beradi."
  },
  // Mavzu: Sensorlar va modullar
  {
    id: "ex-rob-7",
    courseId: "crs-robotics",
    topic: "Sensorlar va modullar",
    difficulty: "EASY",
    question: "HC-SR04 ultratovush sensori nimani o'lchash uchun ishlatiladi?",
    options: ["Haroratni", "Masofani", "Namlikni", "Ovoz balandligini"],
    correctIndex: 1,
    explanation: "HC-SR04 tovush to'lqinlari yordamida obyektgacha bo'lgan masofani (2 sm \u2014 400 sm) o'lchaydi."
  },
  {
    id: "ex-rob-8",
    courseId: "crs-robotics",
    topic: "Sensorlar va modullar",
    difficulty: "MEDIUM",
    question: "HC-SR04 ultratovush sensorida Echo pini nima vazifani bajaradi?",
    options: ["Impuls chiqaradi", "To'siqdan qaytgan tovush to'lqinini qabul qiladi", "Motorni aylantiradi", "Chiroqni yoqadi"],
    correctIndex: 1,
    explanation: "Trig pini ultratovush chiqaradi, Echo pini esa qaytgan aks-sadoni qabul qilib vaqtni o'lchaydi."
  },
  {
    id: "ex-rob-9",
    courseId: "crs-robotics",
    topic: "Sensorlar va modullar",
    difficulty: "EASY",
    question: "Xonadagi harorat va havo namligini o'lchaydigan mashhur sensor qaysi?",
    options: ["DHT11 / DHT22", "HC-SR04", "SG90", "L298N"],
    correctIndex: 0,
    explanation: "DHT11 va DHT22 sensorlari harorat hamda nisbiy namlikni raqamli ko'rinishda uzatadi."
  },
  {
    id: "ex-rob-10",
    courseId: "crs-robotics",
    topic: "Sensorlar va modullar",
    difficulty: "MEDIUM",
    question: "PIR (HC-SR501) sensori qaysi fizik hodisaga asoslanib harakatni aniqlaydi?",
    options: ["Magnit maydoniga", "Infraqizil issiqlik nurlanishiga", "Tovush bosimiga", "Rang o'zgarishiga"],
    correctIndex: 1,
    explanation: "PIR (Passive Infrared) inson yoki hayvon tanasidan chiqadigan infraqizil nurlanish o'zgarishini sezadi."
  },
  {
    id: "ex-rob-11",
    courseId: "crs-robotics",
    topic: "Sensorlar va modullar",
    difficulty: "MEDIUM",
    question: "LDR (Fotorezistor) nimaning ta'sirida qarshiligini o'zgartiradi?",
    options: ["Haroratning", "Yorug'lik intensivligining", "Shamol tezligining", "Suv sathining"],
    correctIndex: 1,
    explanation: "LDR yorug'lik tushganda qarshiligi pasayadigan sensor bo'lib, aqlli ko'cha chiroqlarida ishlatiladi."
  },
  {
    id: "ex-rob-12",
    courseId: "crs-robotics",
    topic: "Sensorlar va modullar",
    difficulty: "HARD",
    question: "Ultratovush sensorida masofani (sm da) topish uchun o'tgan vaqt (duration) nega 2 ga bo'linadi?",
    options: ["Sensor xatosini kamaytirish uchun", "Tovush borish va qaytish yo'lini bosib o'tgani uchun", "Voltga o'tkazish uchun", "Tezlik 2 m/s bo'lgani uchun"],
    correctIndex: 1,
    explanation: "Tovush to'lqini to'siqqa borib qaytadi, shuning uchun bitta tomonga bo'lgan masofa (duration * 0.034) / 2 formula bilan topiladi."
  },
  // Mavzu: Elektronika va zanjirlar
  {
    id: "ex-rob-13",
    courseId: "crs-robotics",
    topic: "Elektronika va zanjirlar",
    difficulty: "EASY",
    question: "LED chiroqni Arduino ning 5V piniga ulaganda nega rezistor qo'shiladi?",
    options: ["Chiroqni yanada yorqin qilish uchun", "Kuyib qolmasligi uchun tok kuchini cheklashga", "Rangini o'zgartirish uchun", "Ovoz chiqarishi uchun"],
    correctIndex: 1,
    explanation: "Odatda 220 Om yoki 330 Om rezistor LED orqali ortiqcha tok o'tib kuyib ketishining oldini oladi."
  },
  {
    id: "ex-rob-14",
    courseId: "crs-robotics",
    topic: "Elektronika va zanjirlar",
    difficulty: "EASY",
    question: "LED (yorug'lik diodi) ning uzun oyog'i qaysi qutb hisoblanadi?",
    options: ["Katod (Minus)", "Anod (Plyus)", "GND", "Neytral"],
    correctIndex: 1,
    explanation: "LED ning uzun oyog'i Anod (+), qisqa oyog'i esa Katod (-) hisoblanadi."
  },
  {
    id: "ex-rob-15",
    courseId: "crs-robotics",
    topic: "Elektronika va zanjirlar",
    difficulty: "MEDIUM",
    question: "Om qonuni bo'yicha kuchlanish (U), tok kuchi (I) va qarshilik (R) orasidagi formula qaysi?",
    options: ["U = I + R", "U = I * R", "U = R / I", "I = U * R"],
    correctIndex: 1,
    explanation: "Om qonuniga ko'ra U = I \xD7 R (Kuchlanish = Tok kuchi \xD7 Qarshilik)."
  },
  {
    id: "ex-rob-16",
    courseId: "crs-robotics",
    topic: "Elektronika va zanjirlar",
    difficulty: "MEDIUM",
    question: "Breadboard (Maket platasi) ning asosiy vazifasi nima?",
    options: ["Dastur yozish", "Kavsharsiz (paykasiz) vaqtincha elektron sxemalar yig'ish", "Batareya zaryadlash", "Kod kompilyatsiya qilish"],
    correctIndex: 1,
    explanation: "Breadboard orqali sim va detallarni paykalashsiz tezda sinov sxemalariga ulash mumkin."
  },
  {
    id: "ex-rob-17",
    courseId: "crs-robotics",
    topic: "Elektronika va zanjirlar",
    difficulty: "HARD",
    question: "L298N motor drayveri robototexnikada nima uchun kerak?",
    options: ["Faqat Bluetooth ulash uchun", "Arduino pinlari bera olmaydigan yuqori tok bilan DC motorlar tezligi va yo'nalishini boshqarish uchun", "Ekran yoritish uchun", "Sensorlarni tozalash uchun"],
    correctIndex: 1,
    explanation: "Arduino pinlari maksimal ~40mA beradi, L298N esa alohida quvvat manbai bilan ikkita DC motorning oldinga/orqaga harakatini boshqaradi."
  },
  {
    id: "ex-rob-18",
    courseId: "crs-robotics",
    topic: "Elektronika va zanjirlar",
    difficulty: "HARD",
    question: "5V manbadan ishlaydigan 2V lik LED ga 15mA tok berish uchun qanday rezistor kerak?",
    options: ["50 Om", "200 Om", "1000 Om", "5000 Om"],
    correctIndex: 1,
    explanation: "R = (5V - 2V) / 0.015A = 3 / 0.015 = 200 Om (amaliyotda 220 Om olinadi)."
  },
  // Mavzu: Robot yig'ish va dasturlash
  {
    id: "ex-rob-19",
    courseId: "crs-robotics",
    topic: "Robot yig'ish va dasturlash",
    difficulty: "EASY",
    question: "SG90 servo motori odatda necha gradus burchak oralig'ida aylanadi?",
    options: ["0\xB0 dan 90\xB0 gacha", "0\xB0 dan 180\xB0 gacha", "Faqat 360\xB0", "0\xB0 dan 45\xB0 gacha"],
    correctIndex: 1,
    explanation: "Standart SG90 mikro-servo motori 0\xB0 dan 180\xB0 gacha aniq burchakka buriladi."
  },
  {
    id: "ex-rob-20",
    courseId: "crs-robotics",
    topic: "Robot yig'ish va dasturlash",
    difficulty: "EASY",
    question: "Arduino IDE da delay(1000) kodi necha soniya kutishni anglatadi?",
    options: ["10 soniya", "100 soniya", "1 soniya", "0.1 soniya"],
    correctIndex: 2,
    explanation: "delay() millisekundlarda o'lchanadi: 1000 millisekund = 1 soniya."
  },
  {
    id: "ex-rob-21",
    courseId: "crs-robotics",
    topic: "Robot yig'ish va dasturlash",
    difficulty: "MEDIUM",
    question: "Kompyuter ekranida Arduino dan kelayotgan sensor qiymatlarini ko'rish uchun qaysi vosita ishlatiladi?",
    options: ["Serial Monitor", "Task Manager", "Device Console", "Paint"],
    correctIndex: 0,
    explanation: "Serial.begin(9600) va Serial.println() yordamida qiymatlarni Serial Monitor oynasida kuzatamiz."
  },
  {
    id: "ex-rob-22",
    courseId: "crs-robotics",
    topic: "Robot yig'ish va dasturlash",
    difficulty: "MEDIUM",
    question: "Qora chiziq bo'ylab yuruvchi (Line Follower) robotda qaysi sensor ishlatiladi?",
    options: ["IR (Infraqizil) qaytish sensori (TCRT5000)", "Gaz sensori MQ-2", "Ovoz sensori", "Namlik sensori"],
    correctIndex: 0,
    explanation: "IR sensor oq yuzadan ko'p, qora chiziqdan esa kam yorug'lik qaytishini aniqlaydi."
  },
  {
    id: "ex-rob-23",
    courseId: "crs-robotics",
    topic: "Robot yig'ish va dasturlash",
    difficulty: "HARD",
    question: "Arduino Uno ning ADC (Analog-Digital Converter) o'lchamlari qancha qiymat qaytaradi?",
    options: ["0 dan 255 gacha (8-bit)", "0 dan 1023 gacha (10-bit)", "0 dan 4095 gacha (12-bit)", "0 dan 100 gacha"],
    correctIndex: 1,
    explanation: "Arduino Uno 10-bitli ADC ga ega, shuning uchun analogRead() 0 dan 1023 gacha qiymat qaytaradi."
  },
  {
    id: "ex-rob-24",
    courseId: "crs-robotics",
    topic: "Robot yig'ish va dasturlash",
    difficulty: "HARD",
    question: "Robotlarda PID kontrollerining P, I, D harflari nimani anglatadi?",
    options: ["Power, Input, Digital", "Proportional, Integral, Derivative", "Pin, Index, Delay", "Pulse, Invert, Data"],
    correctIndex: 1,
    explanation: "PID \u2014 Proportional (Proporsional), Integral va Derivative (Hosilaviy) boshqaruv algoritmi bo'lib robot harakatini silliq qiladi."
  },
  // ==========================================================
  // 2. GRAFIK DIZAYN VA CANVA (24 ta savol)
  // ==========================================================
  // Mavzu: Ranglar nazariyasi
  {
    id: "ex-des-1",
    courseId: "crs-design",
    topic: "Ranglar nazariyasi",
    difficulty: "EASY",
    question: "60-30-10 ranglar qoidasiga ko'ra 10% qaysi elementlarga ajratiladi?",
    options: ["Orqa fonga", "Katta matnlarga", "Asosiy urg'u (CTA) tugmalari va diqqat tortuvchi joylarga", "Faqat logotipga"],
    correctIndex: 2,
    explanation: "60% asosiy fon, 30% ikkilamchi rang, 10% esa yorqin kontrast urg'u (CTA) elementlariga beriladi."
  },
  {
    id: "ex-des-2",
    courseId: "crs-design",
    topic: "Ranglar nazariyasi",
    difficulty: "EASY",
    question: "Veb-sayt va ekranlar uchun mo'ljallangan rang modeli qaysi?",
    options: ["CMYK", "RGB", "Pantone", "Grayscale"],
    correctIndex: 1,
    explanation: "RGB (Red, Green, Blue) ekranlarda nur aralashuviga asoslanadi; bosmaxona uchun esa CMYK ishlatiladi."
  },
  {
    id: "ex-des-3",
    courseId: "crs-design",
    topic: "Ranglar nazariyasi",
    difficulty: "MEDIUM",
    question: "Tipografiya va banner bosmaxonaga (printerga) yuborilganda qaysi rang modelida saqlanishi shart?",
    options: ["RGB", "CMYK", "HEX", "HSB"],
    correctIndex: 1,
    explanation: "CMYK (Cyan, Magenta, Yellow, Key/Black) bosma siyohlari uchun mo'ljallangan standart modeldir."
  },
  {
    id: "ex-des-4",
    courseId: "crs-design",
    topic: "Ranglar nazariyasi",
    difficulty: "MEDIUM",
    question: "HEX rang kodida #FFFFFF qaysi rangni ifodalaydi?",
    options: ["Qora", "Oq", "Qizil", "Ko'k"],
    correctIndex: 1,
    explanation: "RGB qiymatlarining hammasi maksimal (FF = 255) bo'lganda toza oq rang hosil bo'ladi."
  },
  {
    id: "ex-des-5",
    courseId: "crs-design",
    topic: "Ranglar nazariyasi",
    difficulty: "MEDIUM",
    question: "Ranglar doirasida bir-birining qarshisida joylashgan ranglar juftligi nima deyiladi?",
    options: ["Monoxromatik", "Komplementar (Kontrast)", "Analog", "Neytral"],
    correctIndex: 1,
    explanation: "Komplementar ranglar (masalan, ko'k va to'q sariq) eng kuchli vizual kontrastni yaratadi."
  },
  {
    id: "ex-des-6",
    courseId: "crs-design",
    topic: "Ranglar nazariyasi",
    difficulty: "HARD",
    question: "WCAG AA standartiga ko'ra oddiy matn va orqa fon orasidagi minimal kontrast nisbati nechaga teng?",
    options: ["2.0:1", "3.0:1", "4.5:1", "10.0:1"],
    correctIndex: 2,
    explanation: "Oddiy matn yaxshi o'qilishi uchun fon bilan kontrast nisbati kamida 4.5:1 bo'lishi tavsiya etiladi."
  },
  // Mavzu: Canva dizayn
  {
    id: "ex-des-7",
    courseId: "crs-design",
    topic: "Canva dizayn",
    difficulty: "EASY",
    question: "Canva da logotipni shaffof (orqa fonsiz) yuklab olish uchun qaysi format tanlanadi?",
    options: ["JPG", "PNG (Shaffof fon)", "MP4", "TXT"],
    correctIndex: 1,
    explanation: "PNG va SVG formatlari shaffof (transparent) fonni qo'llab-quvvatlaydi, JPG esa qo'llab-quvvatlamaydi."
  },
  {
    id: "ex-des-8",
    courseId: "crs-design",
    topic: "Canva dizayn",
    difficulty: "EASY",
    question: "Canva da rasmni yurak, doira yoki telefon ekrani shakliga joylashtirish uchun qaysi element ishlatiladi?",
    options: ["Sticker", "Frame (Ramka / Freymlar)", "Chart", "Audio"],
    correctIndex: 1,
    explanation: "Frames (Freymlar) ichiga istalgan rasm yoki videoni sudrab tashlab chiroyli shaklga keltirish mumkin."
  },
  {
    id: "ex-des-9",
    courseId: "crs-design",
    topic: "Canva dizayn",
    difficulty: "EASY",
    question: "Instagram post uchun Canva da eng ko'p ishlatiladigan kvadrat o'lcham qaysi?",
    options: ["500x300 px", "1080x1080 px", "1920x400 px", "300x300 px"],
    correctIndex: 1,
    explanation: "Instagram kvadrat posti standarti 1080\xD71080 piksel (yoki vertikal 1080\xD71350 px)."
  },
  {
    id: "ex-des-10",
    courseId: "crs-design",
    topic: "Canva dizayn",
    difficulty: "MEDIUM",
    question: `Canva dagi "Brand Kit" (Brend to'plami) bo'limi nima uchun ishlatiladi?`,
    options: ["Video montaj qilish uchun", "Kompaniya logotiplari, doimiy ranglari va shriftlarini bitta joyda saqlash uchun", "Internet tezligini o'lchash uchun", "Fayl arxivlash uchun"],
    correctIndex: 1,
    explanation: "Brand Kit yordamida barcha dizaynlarda bir xil korporativ rang, shrift va logotiplardan tez foydalaniladi."
  },
  {
    id: "ex-des-11",
    courseId: "crs-design",
    topic: "Canva dizayn",
    difficulty: "MEDIUM",
    question: "Bir nechta elementlarni bitta qilib siljitish uchun Canva da qaysi tezkor tugma bosiladi?",
    options: ["Ctrl + G (Group)", "Ctrl + X", "Ctrl + P", "Alt + F4"],
    correctIndex: 0,
    explanation: "Ctrl + G tanlangan elementlarni guruhlaydi (Group), Ctrl + Shift + G esa ajratadi."
  },
  {
    id: "ex-des-12",
    courseId: "crs-design",
    topic: "Canva dizayn",
    difficulty: "HARD",
    question: "Canva dan bosmaxonaga (masalan, flayer yoki bannerga) yuborish uchun qaysi eksport turi eng to'g'ri?",
    options: ["PDF Print (CMYK va kesish chiziqlari bilan)", "GIF", "Past sifatli JPG", "MP4 Video"],
    correctIndex: 0,
    explanation: "PDF Print yuqori aniqlik (300 DPI), Crop marks va bleed sozlamalari bilan sifatli chop etishni ta'minlaydi."
  },
  // Mavzu: Photoshop va Illustrator
  {
    id: "ex-des-13",
    courseId: "crs-design",
    topic: "Photoshop va Illustrator",
    difficulty: "MEDIUM",
    question: "Photoshop da obyektdan orqa fonni o'chirishda Layer Mask ning oddiy Eraserdan afzalligi nima?",
    options: ["Hech qanday farqi yo'q", "Buzilmasdan tahrirlash (Non-destructive): o'chirilgan joyni qaytarib tiklash mumkin", "Rasm hajmini kamaytiradi", "Tezroq ishlaydi"],
    correctIndex: 1,
    explanation: "Layer Mask piksellarni yo'qotmaydi; qora rang yashiradi, oq rang qayta tiklaydi."
  },
  {
    id: "ex-des-14",
    courseId: "crs-design",
    topic: "Photoshop va Illustrator",
    difficulty: "EASY",
    question: "Logotiplar nega odatda vektor (Illustrator / SVG) formatda yaratiladi?",
    options: ["Faqat qora-oq bo'lishi uchun", "Qancha kattalashtirilsa ham sifatini yo'qotmasligi (piksellarga bo'linmasligi) uchun", "Hajmi katta bo'lishi uchun", "Internetda ochilmasligi uchun"],
    correctIndex: 1,
    explanation: "Vektor grafika matematik egri chiziqlarga asoslangani sababli cheksiz masshtablansa ham tiniq qoladi."
  },
  {
    id: "ex-des-15",
    courseId: "crs-design",
    topic: "Photoshop va Illustrator",
    difficulty: "MEDIUM",
    question: "Bosma dizaynda standart yuqori sifatli DPI (PPI) ko'rsatkichi qancha bo'lishi kerak?",
    options: ["72 DPI", "96 DPI", "300 DPI", "15 DPI"],
    correctIndex: 2,
    explanation: "Ekranlar uchun 72 PPI yetarli bo'lsa, qog'ozga chop etish uchun kamida 300 DPI talab qilinadi."
  },
  {
    id: "ex-des-16",
    courseId: "crs-design",
    topic: "Photoshop va Illustrator",
    difficulty: "HARD",
    question: 'Photoshop da qatlamni "Smart Object" ga aylantirishning asosiy foydasi nima?',
    options: ["Rangni oq-qora qiladi", "Asl piksellarni saqlab qolgan holda kattalashtirish/kichraytirish va filtr qo'llash imkonini beradi", "Faylni PDF ga o'tkazadi", "Shriftni avtomatik almashtiradi"],
    correctIndex: 1,
    explanation: "Smart Object bilan rasmni qayta-qayta o'zgartirganda ham asl sifati buzilmaydi va filtrlar tahrirlanuvchi bo'ladi."
  },
  {
    id: "ex-des-17",
    courseId: "crs-design",
    topic: "Photoshop va Illustrator",
    difficulty: "MEDIUM",
    question: "Adobe Illustrator da aniq vektor shakllar va logotiplar chizish uchun asosiy vosita qaysi?",
    options: ["Pen Tool (P)", "Eraser Tool", "Blur Tool", "Magic Wand"],
    correctIndex: 0,
    explanation: "Pen Tool (Bezier egri chiziqlari) yordamida professional va silliq vektor konturlar chiziladi."
  },
  {
    id: "ex-des-18",
    courseId: "crs-design",
    topic: "Photoshop va Illustrator",
    difficulty: "HARD",
    question: `Blending Modes dagi "Multiply" rejimi oq orqa fonli rasmga qo'llansa nima sodir bo'ladi?`,
    options: ["Rasm butunlay qorayadi", "Oq fon ko'rinmas (shaffof) bo'lib, faqat qora va to'q joylar pastdagi qatlamga aralashadi", "Faqat oq joylar qoladi", "Rasm teskari aylanadi"],
    correctIndex: 1,
    explanation: "Multiply rejimi oq rangni neytral qilib yo'qotadi \u2014 imzo yoki qog'oz teksturasi qo'yishda juda qulay."
  },
  // Mavzu: Kompozitsiya va tipografika
  {
    id: "ex-des-19",
    courseId: "crs-design",
    topic: "Kompozitsiya va tipografika",
    difficulty: "EASY",
    question: `Dizayndagi "Whitespace" (Bo'sh joy / Negative Space) nima uchun muhim?`,
    options: ["Joyni behuda sarflash uchun", "Dizaynga nafas berib, muhim elementlarni aniq ajratish va o'qilishini osonlashtirish uchun", "Sahifani bo'sh qoldirish uchun", "Narxni tushirish uchun"],
    correctIndex: 1,
    explanation: "To'g'ri bo'sh joy ko'z charchashining oldini oladi va professional, zamonaviy ko'rinish beradi."
  },
  {
    id: "ex-des-20",
    courseId: "crs-design",
    topic: "Kompozitsiya va tipografika",
    difficulty: "EASY",
    question: 'Quyidagilardan qaysi biri "Sans-Serif" (tugunchalarsiz, zamonaviy) shriftga kiradi?',
    options: ["Times New Roman", "Inter / Montserrat", "Georgia", "Garamond"],
    correctIndex: 1,
    explanation: "Inter, Montserrat va Roboto \u2014 zamonaviy raqamli interfeyslar uchun qulay Sans-Serif shriftlardir."
  },
  {
    id: "ex-des-21",
    courseId: "crs-design",
    topic: "Kompozitsiya va tipografika",
    difficulty: "MEDIUM",
    question: 'Tipografikada "Kerning" tushunchasi nimani anglatadi?',
    options: ["Qatorlar orasidagi masofa", "Ikki yonma-yon harf orasidagi masofani sozlash", "Matn rangi", "Shrift qalinligi"],
    correctIndex: 1,
    explanation: "Kerning ikki alohida harf orasidagi masofa, Tracking esa butun so'z/matn harflari orasi, Leading esa qator orasi."
  },
  {
    id: "ex-des-22",
    courseId: "crs-design",
    topic: "Kompozitsiya va tipografika",
    difficulty: "MEDIUM",
    question: "Foydalanuvchi matnga boy sahifalarni ko'pincha qaysi shakl bo'ylab ko'zdan kechiradi?",
    options: ["O-pattern", "F-pattern", "S-pattern", "X-pattern"],
    correctIndex: 1,
    explanation: "F-pattern \u2014 foydalanuvchi dastlab yuqori qatorni, so'ng chap tomondan pastga qarab sarlavhalarni o'qiydi."
  },
  {
    id: "ex-des-23",
    courseId: "crs-design",
    topic: "Kompozitsiya va tipografika",
    difficulty: "HARD",
    question: "Professional bannerda maksimal nechta turli xil shrift oilasidan (font family) foydalanish tavsiya etiladi?",
    options: ["1-2 ta (uzog'i bilan 3 ta)", "6 ta", "8 ta", "Har bir qatorda boshqa"],
    correctIndex: 0,
    explanation: "1-2 ta bir-biriga mos shrift (masalan, sarlavha va asosiy matn uchun) tartibli va ishonchli dizayn beradi."
  },
  {
    id: "ex-des-24",
    courseId: "crs-design",
    topic: "Kompozitsiya va tipografika",
    difficulty: "HARD",
    question: `Dizaynda "Grid" (To'r) tizimi nima uchun qo'llaniladi?`,
    options: ["Fon rangini o'zgartirish uchun", "Elementlarni matematik tekislash, ritm va vizual balans yaratish uchun", "Faqat jadvallar chizish uchun", "Matnni yashirish uchun"],
    correctIndex: 1,
    explanation: "Grid (masalan 12 ustunli to'r) veb va grafik dizaynda mukammal tartib va moslashuvchanlik yaratadi."
  },
  // ==========================================================
  // 3. PYTHON VA VEB DASTURLASH (30 ta savol)
  // ==========================================================
  // Mavzu: Python asoslari
  {
    id: "ex-py-1",
    courseId: "crs-python",
    topic: "Python asoslari",
    difficulty: "EASY",
    question: "Python da print(type(42.5)) kodi nima natija beradi?",
    options: ["<class 'int'>", "<class 'float'>", "<class 'str'>", "<class 'bool'>"],
    correctIndex: 1,
    explanation: "42.5 o'nlik kasr son bo'lgani uchun float turiga tegishli."
  },
  {
    id: "ex-py-2",
    courseId: "crs-python",
    topic: "Python asoslari",
    difficulty: "EASY",
    question: "Python da foydalanuvchidan klaviatura orqali ma'lumot olish funksiyasi qaysi?",
    options: ["scan()", "input()", "read()", "get()"],
    correctIndex: 1,
    explanation: "input() foydalanuvchi kiritgan matnni har doim string (str) sifatida qaytaradi."
  },
  {
    id: "ex-py-3",
    courseId: "crs-python",
    topic: "Python asoslari",
    difficulty: "EASY",
    question: "Python da 10 // 3 (butun bo'lish) natijasi nechaga teng?",
    options: ["3.33", "3", "1", "4"],
    correctIndex: 1,
    explanation: "// operatori sonning butun qismini qaytaradi: 10 // 3 = 3."
  },
  {
    id: "ex-py-4",
    courseId: "crs-python",
    topic: "Python asoslari",
    difficulty: "MEDIUM",
    question: "Python da matn ichiga o'zgaruvchi joylashtirishning eng zamonaviy va qulay usuli qaysi?",
    options: ['f"Salom, {ism}"', '"Salom, [ism]"', 'print("Salom", + ism)', "format[ism]"],
    correctIndex: 0,
    explanation: "f-string (formatted string) Python 3.6+ dan beri eng toza va tez usul hisoblanadi."
  },
  {
    id: "ex-py-5",
    courseId: "crs-python",
    topic: "Python asoslari",
    difficulty: "MEDIUM",
    question: 'Python da len("Campus") kodi nimani qaytaradi?',
    options: ["5", "6", "7", "Xato"],
    correctIndex: 1,
    explanation: "len() satrdagi belgilar sonini qaytaradi: C-a-m-p-u-s = 6 ta harf."
  },
  // Mavzu: Shartlar va sikllar
  {
    id: "ex-py-6",
    courseId: "crs-python",
    topic: "Shartlar va sikllar",
    difficulty: "EASY",
    question: "Python da blok ichidagi kodlarni ajratish uchun nima ishlatiladi?",
    options: ["Jigarrang qavslar {}", "Nuqtali vergul ;", "Indentation (4 ta probel / surilish)", "end so'zi"],
    correctIndex: 2,
    explanation: "Python bloklarni {} emas, balki Indentation (odatda 4 ta bo'sh joy) orqali ajratadi."
  },
  {
    id: "ex-py-7",
    courseId: "crs-python",
    topic: "Shartlar va sikllar",
    difficulty: "EASY",
    question: "Ikkita qiymatning tengligini tekshirish operatori qaysi?",
    options: ["=", "==", ":=", "==="],
    correctIndex: 1,
    explanation: "= qiymat berish, == esa tenglikni solishtirish operatori hisoblanadi."
  },
  {
    id: "ex-py-8",
    courseId: "crs-python",
    topic: "Shartlar va sikllar",
    difficulty: "MEDIUM",
    question: "for i in range(1, 5): sikli qaysi sonlarni chiqaradi?",
    options: ["1, 2, 3, 4, 5", "1, 2, 3, 4", "0, 1, 2, 3, 4", "2, 3, 4, 5"],
    correctIndex: 1,
    explanation: "range(start, stop) da stop qiymati (5) kirmaydi, shuning uchun 1, 2, 3, 4 chiqadi."
  },
  {
    id: "ex-py-9",
    courseId: "crs-python",
    topic: "Shartlar va sikllar",
    difficulty: "MEDIUM",
    question: "Siklni muddatidan oldin butunlay to'xtatish uchun qaysi kalit so'z ishlatiladi?",
    options: ["stop", "exit", "break", "continue"],
    correctIndex: 2,
    explanation: "break sikldan chiqadi, continue esa joriy aylanishni o'tkazib keyingisiga o'tadi."
  },
  {
    id: "ex-py-10",
    courseId: "crs-python",
    topic: "Shartlar va sikllar",
    difficulty: "HARD",
    question: "1 dan 10 gacha bo'lgan juft sonlar ro'yxatini bitta qatorda (list comprehension) qanday yoziladi?",
    options: ["[x for x in range(1,11) if x%2==0]", "[x in range(10) even]", "list(even(10))", "for(x=2; x<=10)"],
    correctIndex: 0,
    explanation: "List comprehension Python da qisqa va tez ro'yxat tuzish usulidir."
  },
  // Mavzu: Ro'yxatlar va funksiyalar
  {
    id: "ex-py-11",
    courseId: "crs-python",
    topic: "Ro'yxatlar va funksiyalar",
    difficulty: "MEDIUM",
    question: "Ro'yxatdagi oxirgi elementni sug'urib olib o'chirish uchun qaysi metod ishlatiladi?",
    options: ["list.pop()", "list.delete()", "list.clear()", "list.remove_last()"],
    correctIndex: 0,
    explanation: ".pop() metodi oxirgi elementni o'chiradi va uning qiymatini qaytaradi."
  },
  {
    id: "ex-py-12",
    courseId: "crs-python",
    topic: "Ro'yxatlar va funksiyalar",
    difficulty: "EASY",
    question: "Python da yangi funksiya e'lon qilish qaysi kalit so'z bilan boshlanadi?",
    options: ["func", "function", "def", "define"],
    correctIndex: 2,
    explanation: "Python da funksiyalar def kalit so'zi bilan yaratiladi, masalan: def salom():"
  },
  {
    id: "ex-py-13",
    courseId: "crs-python",
    topic: "Ro'yxatlar va funksiyalar",
    difficulty: "MEDIUM",
    question: "Python dagi qaysi ma'lumotlar tuzilmasi kalit-qiymat (key: value) juftligini saqlaydi?",
    options: ["list []", "tuple ()", "dict {}", "set {}"],
    correctIndex: 2,
    explanation: "Dictionary (dict) ma'lumotlarni kalit-qiymat ko'rinishida tez izlash uchun saqlaydi."
  },
  {
    id: "ex-py-14",
    courseId: "crs-python",
    topic: "Ro'yxatlar va funksiyalar",
    difficulty: "HARD",
    question: "Dasturda yuz beradigan xatolarni (masalan, nolga bo'lish) ushlash uchun qaysi blok ishlatiladi?",
    options: ["if / else", "try / except", "catch / throw", "error / fix"],
    correctIndex: 1,
    explanation: "try / except bloki runtime xatolarda dastur to'xtab qolishining oldini oladi."
  },
  {
    id: "ex-py-15",
    courseId: "crs-python",
    topic: "Ro'yxatlar va funksiyalar",
    difficulty: "HARD",
    question: "Tuple va List ning eng asosiy farqi nima?",
    options: ["Tuple raqamlarni saqlamaydi", "Tuple o'zgarmas (immutable), List esa o'zgaruvchan (mutable)", "List tezroq ishlaydi", "Hech qanday farqi yo'q"],
    correctIndex: 1,
    explanation: "Tuple () yaratilgandan keyin uning elementlarini qo'shish, o'chirish yoki o'zgartirish mumkin emas."
  },
  // Mavzu: Veb dasturlash: HTML
  {
    id: "ex-web-1",
    courseId: "crs-python",
    topic: "Veb dasturlash: HTML",
    difficulty: "EASY",
    question: "HTML da eng katta sarlavha tegi qaysi?",
    options: ["<h6>", "<head>", "<h1>", "<title>"],
    correctIndex: 2,
    explanation: "<h1> eng muhim va katta sarlavha tegi, <h6> esa eng kichigi hisoblanadi."
  },
  {
    id: "ex-web-2",
    courseId: "crs-python",
    topic: "Veb dasturlash: HTML",
    difficulty: "EASY",
    question: "Boshqa sahifaga havola (link) yaratish uchun qaysi teg ishlatiladi?",
    options: ["<link>", "<a>", "<url>", "<href>"],
    correctIndex: 1,
    explanation: '<a href="https://...">Matn</a> tegi bosiladigan giperhavola yaratadi.'
  },
  {
    id: "ex-web-3",
    courseId: "crs-python",
    topic: "Veb dasturlash: HTML",
    difficulty: "EASY",
    question: "<img> tegidagi alt atributi nima vazifani bajaradi?",
    options: ["Rasmni aylantiradi", "Rasm yuklanmasa matn ko'rsatadi va SEO/accessibility uchun xizmat qiladi", "Rasm rangini o'zgartiradi", "Rasmni yuklab oladi"],
    correctIndex: 1,
    explanation: "alt (alternative text) rasm mazmunini tasvirlab beradi."
  },
  {
    id: "ex-web-4",
    courseId: "crs-python",
    topic: "Veb dasturlash: HTML",
    difficulty: "MEDIUM",
    question: "Quyidagilardan qaysi biri semantik (ma'noli) HTML5 tegiga kiradi?",
    options: ["<div>", "<span>", "<article>", "<b>"],
    correctIndex: 2,
    explanation: "<header>, <nav>, <main>, <article>, <section>, <footer> \u2014 semantik HTML5 teglardir."
  },
  {
    id: "ex-web-5",
    courseId: "crs-python",
    topic: "Veb dasturlash: HTML",
    difficulty: "MEDIUM",
    question: "HTML da tartiblangan (raqamli 1, 2, 3...) ro'yxat yaratish tegi qaysi?",
    options: ["<ul>", "<ol>", "<dl>", "<list>"],
    correctIndex: 1,
    explanation: "<ol> \u2014 Ordered List (raqamlangan ro'yxat), <ul> esa belgi bilan ro'yxat (Unordered List)."
  },
  // Mavzu: Veb dasturlash: CSS
  {
    id: "ex-web-6",
    courseId: "crs-python",
    topic: "Veb dasturlash: CSS",
    difficulty: "EASY",
    question: "CSS da matn rangini o'zgartiruvchi xossa qaysi?",
    options: ["text-color", "font-color", "color", "bg-color"],
    correctIndex: 2,
    explanation: "CSS da oddiygina color xossasi matn rangini o'zgartiradi."
  },
  {
    id: "ex-web-7",
    courseId: "crs-python",
    topic: "Veb dasturlash: CSS",
    difficulty: "EASY",
    question: "CSS Box Model da element chegarasining (border) ichki tomonidagi bo'shliq nima deyiladi?",
    options: ["margin", "padding", "gap", "outline"],
    correctIndex: 1,
    explanation: "padding \u2014 ichki bo'shliq, margin \u2014 element tashqarisidagi masofa."
  },
  {
    id: "ex-web-8",
    courseId: "crs-python",
    topic: "Veb dasturlash: CSS",
    difficulty: "MEDIUM",
    question: "Flexbox da elementlarni asosiy o'q (gorizontal) bo'yicha o'rtaga tekislash xossasi qaysi?",
    options: ["align-items: center;", "justify-content: center;", "text-align: middle;", "float: center;"],
    correctIndex: 1,
    explanation: "justify-content asosiy o'q bo'ylab, align-items esa kesishuvchi o'q bo'ylab tekislaydi."
  },
  {
    id: "ex-web-9",
    courseId: "crs-python",
    topic: "Veb dasturlash: CSS",
    difficulty: "MEDIUM",
    question: "Saytni telefon va planshet ekranlariga moslashtirish (Responsive Design) uchun CSS da nima ishlatiladi?",
    options: ["@media queries", "@responsive", "@screen", "@mobile"],
    correctIndex: 0,
    explanation: "@media (max-width: 768px) { ... } yordamida ekran o'lchamiga qarab stillar beriladi."
  },
  {
    id: "ex-web-10",
    courseId: "crs-python",
    topic: "Veb dasturlash: CSS",
    difficulty: "HARD",
    question: "CSS Grid da 3 ta teng kenglikdagi ustun yaratish kodi qaysi?",
    options: ["grid-columns: 3;", "grid-template-columns: repeat(3, 1fr);", "display: grid-3;", "flex-columns: 1fr 1fr 1fr;"],
    correctIndex: 1,
    explanation: "repeat(3, 1fr) bo'sh joyni 3 ta teng ulushga (fraction) bo'lib ustun yaratadi."
  },
  // Mavzu: Veb dasturlash: JavaScript
  {
    id: "ex-web-11",
    courseId: "crs-python",
    topic: "Veb dasturlash: JavaScript",
    difficulty: "EASY",
    question: "JavaScript da qiymati qayta tayinlanmaydigan o'zgarmas qanday e'lon qilinadi?",
    options: ["var", "let", "const", "fixed"],
    correctIndex: 2,
    explanation: "const \u2014 o'zgarmas havola (constant) e'lon qiladi; qiymat o'zgarsa let ishlatiladi."
  },
  {
    id: "ex-web-12",
    courseId: "crs-python",
    topic: "Veb dasturlash: JavaScript",
    difficulty: "MEDIUM",
    question: `HTML dagi ID si "btn" bo'lgan tugmani JavaScript da tanlab olish usuli qaysi?`,
    options: ['document.querySelector("#btn")', 'document.getElement("btn")', 'window.find("#btn")', 'html.select("btn")'],
    correctIndex: 0,
    explanation: 'document.querySelector("#btn") yoki document.getElementById("btn") ishlatiladi.'
  },
  {
    id: "ex-web-13",
    courseId: "crs-python",
    topic: "Veb dasturlash: JavaScript",
    difficulty: "MEDIUM",
    question: "Tugma bosilganida funksiya ishlashi uchun qaysi metod qo'llaniladi?",
    options: ["onClickRun()", 'addEventListener("click", ...)', "watchClick()", "listenButton()"],
    correctIndex: 1,
    explanation: 'element.addEventListener("click", handler) hodisaga (event) javob beradi.'
  },
  {
    id: "ex-web-14",
    courseId: "crs-python",
    topic: "Veb dasturlash: JavaScript",
    difficulty: "HARD",
    question: "Serverdan (API) ma'lumot olish uchun zamonaviy JavaScript da qaysi funksiya ishlatiladi?",
    options: ["fetch()", "pull()", "download()", "getApi()"],
    correctIndex: 0,
    explanation: "fetch() asinxron Promise qaytaradi va REST API bilan ishlashning standart usulidir."
  },
  {
    id: "ex-web-15",
    courseId: "crs-python",
    topic: "Veb dasturlash: JavaScript",
    difficulty: "HARD",
    question: "JavaScript da massiv (array) ning barcha elementlarini o'zgartirib yangi massiv qaytaruvchi metod qaysi?",
    options: ["forEach()", "map()", "push()", "splice()"],
    correctIndex: 1,
    explanation: "map() har bir elementga funksiya qo'llab yangi massiv qaytaradi; forEach() esa undefined qaytaradi."
  },
  // ==========================================================
  // 4. SUN'IY INTELLEKT VA PROMPT ENGINEERING (21 ta savol)
  // ==========================================================
  // Mavzu: AI asoslari va LLM
  {
    id: "ex-ai-1",
    courseId: "crs-ai",
    topic: "AI asoslari va LLM",
    difficulty: "EASY",
    question: "LLM (Large Language Model) qisqartmasi nimani anglatadi?",
    options: ["Local Learning Machine", "Katta Til Modeli (Large Language Model)", "Logic Loop Module", "Light Language Map"],
    correctIndex: 1,
    explanation: "ChatGPT, Gemini va Claude kabi modellar katta hajmdagi matnlarda o'qitilgan LLM lardan iborat."
  },
  {
    id: "ex-ai-2",
    courseId: "crs-ai",
    topic: "AI asoslari va LLM",
    difficulty: "EASY",
    question: "Sun'iy intellekt matnni tushunish va qayta ishlashda uni qanday mayda bo'laklarga ajratadi?",
    options: ["Piksel", "Token", "Fayl", "Sikl"],
    correctIndex: 1,
    explanation: "Token \u2014 so'z yoki so'z bo'lagi bo'lib, modelning asosiy hisoblash birligidir."
  },
  {
    id: "ex-ai-3",
    courseId: "crs-ai",
    topic: "AI asoslari va LLM",
    difficulty: "HARD",
    question: 'LLM modellarda "Hallucination" (Gallyutsinatsiya) nima?',
    options: ["Koddagi sintaktik xato", "Modelning mavjud bo'lmagan yolg'on faktlarni ishonch bilan to'qib chiqarishi", "Internet uzilishi", "Xotira yetishmovchiligi"],
    correctIndex: 1,
    explanation: "Gallyutsinatsiya \u2014 AI ning real hayotda bo'lmagan faktlarni ishonchli uslubda to'qib chiqarishidir."
  },
  {
    id: "ex-ai-4",
    courseId: "crs-ai",
    topic: "AI asoslari va LLM",
    difficulty: "MEDIUM",
    question: '"Context Window" (Kontekst oynasi) deganda nima tushuniladi?',
    options: ["Ekran o'lchami", "AI bitta suhbatda eslab qolib qayta ishlay oladigan maksimal tokenlar miqdori", "Internet brauzer oynasi", "Yuklash tezligi"],
    correctIndex: 1,
    explanation: "Kontekst oynasi qancha katta bo'lsa, AI shuncha uzun hujjat yoki suhbatni bir vaqtda tahlil qila oladi."
  },
  {
    id: "ex-ai-5",
    courseId: "crs-ai",
    topic: "AI asoslari va LLM",
    difficulty: "EASY",
    question: "Rasm, matn, audio va videoni birgalikda tushuna oladigan AI qanday ataladi?",
    options: ["Monomodal", "Multimodal AI", "Static AI", "Offline AI"],
    correctIndex: 1,
    explanation: "Multimodal AI bir nechta ma'lumot turlari (matn + rasm + ovoz + video) bilan ishlay oladi."
  },
  // Mavzu: Prompt Engineering
  {
    id: "ex-ai-6",
    courseId: "crs-ai",
    topic: "Prompt Engineering",
    difficulty: "EASY",
    question: "Prompt Engineering dagi RTFC formulasida R harfi nimani anglatadi?",
    options: ["Result (Natija)", "Role (AI ning roli)", "Response (Javob)", "Read (O'qish)"],
    correctIndex: 1,
    explanation: `R \u2014 Role (Rol): AI kim bo'lib javob berishini belgilash (masalan, "Senior Python ustoz").`
  },
  {
    id: "ex-ai-7",
    courseId: "crs-ai",
    topic: "Prompt Engineering",
    difficulty: "EASY",
    question: "Prompt yozganda natija jadval yoki ro'yxat ko'rinishida chiqishi uchun RTFC ning qaysi qismi ko'rsatiladi?",
    options: ["Role", "Format", "Random", "Title"],
    correctIndex: 1,
    explanation: "Format \u2014 javob ko'rinishi (jadval, JSON, 5 ta punkt, qisqa xulosa va h.k.)."
  },
  {
    id: "ex-ai-8",
    courseId: "crs-ai",
    topic: "Prompt Engineering",
    difficulty: "MEDIUM",
    question: "AI ga 2-3 ta namuna (misol) ko'rsatib javob uslubini tushuntirish texnikasi nima deyiladi?",
    options: ["Zero-shot prompting", "Few-shot prompting", "No-shot prompting", "Hard-reset"],
    correctIndex: 1,
    explanation: "Few-shot prompting modelga bir nechta kirish-chiqish namunasini berib aniqlikni oshiradi."
  },
  {
    id: "ex-ai-9",
    courseId: "crs-ai",
    topic: "Prompt Engineering",
    difficulty: "MEDIUM",
    question: `"Bosqichma-bosqich o'ylab javob ber" (Let's think step by step) qaysi texnikaga kiradi?`,
    options: ["Chain-of-Thought (CoT)", "Random Forest", "Image Upscale", "Token Limit"],
    correctIndex: 0,
    explanation: "Chain-of-Thought mantiqiy va matematik masalalarda AI ni qadam-baqadam fikrlashga undaydi."
  },
  {
    id: "ex-ai-10",
    courseId: "crs-ai",
    topic: "Prompt Engineering",
    difficulty: "HARD",
    question: `LLM API sozlamalarida "Temperature" ni 0 ga yaqin qo'yish nimani beradi?`,
    options: ["Eng ijodiy va tasodifiy javob", "Aniq, izchil va takrorlanuvchi (deterministik) javob", "Tezlikni 10 baravar oshiradi", "Internetni o'chiradi"],
    correctIndex: 1,
    explanation: "Past temperature (0.0-0.2) kod va faktik javoblar uchun, yuqori (0.8-1.0) ijodiy yozish uchun mos."
  },
  {
    id: "ex-ai-11",
    courseId: "crs-ai",
    topic: "Prompt Engineering",
    difficulty: "HARD",
    question: '"System Prompt" ning oddiy foydalanuvchi xabaridan farqi nima?',
    options: ["Hech qanday farqi yo'q", "U AI ning umumiy xulq-atvori, qoidalari va chegaralarini butun suhbat davomida belgilaydi", "Faqat rasm chizadi", "Katta harflarda yoziladi"],
    correctIndex: 1,
    explanation: `System Prompt modelga "sen kimsan va qanday qoidalar bilan ishlaysan" degan asosiy yo'riqnomani beradi.`
  },
  // Mavzu: AI rasm va video vositalari
  {
    id: "ex-ai-12",
    courseId: "crs-ai",
    topic: "AI rasm va video vositalari",
    difficulty: "EASY",
    question: 'Rasm yaratuvchi AI ga "16:9" parametrini bersak rasm qanday shaklda chiqadi?',
    options: ["Kvadrat", "Keng ekranli (gorizontal) banner/video formati", "Vertikal telefon formati", "Doira shaklida"],
    correctIndex: 1,
    explanation: "16:9 \u2014 YouTube va kompyuter monitori kabi gorizontal keng ekran nisbatidir."
  },
  {
    id: "ex-ai-13",
    courseId: "crs-ai",
    topic: "AI rasm va video vositalari",
    difficulty: "MEDIUM",
    question: 'AI rasm generatsiyasida "Negative Prompt" nima uchun ishlatiladi?',
    options: ["Rasmni qora-oq qilish uchun", "Rasmda bo'lmasligi kerak bo'lgan elementlarni (masalan, blur, xato barmoqlar) taqiqlash uchun", "Ovoz qo'shish uchun", "Rasmni saqlash uchun"],
    correctIndex: 1,
    explanation: "Negative Prompt modelga nimani chizmaslik kerakligini ko'rsatadi."
  },
  {
    id: "ex-ai-14",
    courseId: "crs-ai",
    topic: "AI rasm va video vositalari",
    difficulty: "EASY",
    question: "Matn asosida rasm yaratish texnologiyasi qanday nomlanadi?",
    options: ["Text-to-Image", "Text-to-Speech", "OCR", "Speech-to-Text"],
    correctIndex: 0,
    explanation: "Text-to-Image yozilgan tasvirdan yangi vizual rasm yaratadi."
  },
  {
    id: "ex-ai-15",
    courseId: "crs-ai",
    topic: "AI rasm va video vositalari",
    difficulty: "MEDIUM",
    question: "AI yaratgan past aniqlikdagi rasmni sifatini oshirib kattalashtirish jarayoni nima deyiladi?",
    options: ["Upscaling", "Cropping", "Compressing", "Rendering"],
    correctIndex: 0,
    explanation: "AI Upscaling piksellarni aqlli tiklab rasm aniqligini 2x/4x oshiradi."
  },
  {
    id: "ex-ai-16",
    courseId: "crs-ai",
    topic: "AI rasm va video vositalari",
    difficulty: "HARD",
    question: "Zamonaviy tasvir generatorlari (Diffusion models) rasmni qanday usulda hosil qiladi?",
    options: ["Internetdan tayyor rasm ko'chiradi", "Tasodifiy shovqindan (noise) boshlab bosqichma-bosqich shovqinni tozalab tasvir yaratadi", "Faqat 3D kublar qo'yadi", "Paint da chizadi"],
    correctIndex: 1,
    explanation: "Diffusion modellari sof shovqindan qadam-baqadam promptga mos aniq rasmni shakllantiradi."
  },
  // Mavzu: AI avtomatlashtirish
  {
    id: "ex-ai-17",
    courseId: "crs-ai",
    topic: "AI avtomatlashtirish",
    difficulty: "MEDIUM",
    question: "RAG (Retrieval-Augmented Generation) texnologiyasi AI ga qanday foyda beradi?",
    options: ["Rasm chizishini tezlashtiradi", "AI javob berishdan oldin tashqi hujjat/baza dan aniq faktlarni izlab topadi va gallyutsinatsiyani kamaytiradi", "Ekran yorqinligini boshqaradi", "Parolni buzadi"],
    correctIndex: 1,
    explanation: "RAG modeli sizning shaxsiy PDF/bazangizdan mos ma'lumotlarni topib asoslangan javob beradi."
  },
  {
    id: "ex-ai-18",
    courseId: "crs-ai",
    topic: "AI avtomatlashtirish",
    difficulty: "EASY",
    question: "Ommaviy AI chatbotlarga (ChatGPT, Gemini) qaysi ma'lumotlarni kiritish XAVFLI?",
    options: ["Matematika misoli", "Passport raqami, bank karta CVV kodi va maxfiy parollar", "Ingliz tili so'zlari", "She'r yozish mavzusi"],
    correctIndex: 1,
    explanation: "Maxfiy shaxsiy, moliyaviy va korporativ parollarni hech qachon AI chatlarga kiritmang."
  },
  {
    id: "ex-ai-19",
    courseId: "crs-ai",
    topic: "AI avtomatlashtirish",
    difficulty: "MEDIUM",
    question: "Dasturiy ta'minotda AI javobini avtomatik o'qish uchun eng qulay tuzilgan format qaysi?",
    options: ["Oddiy she'r", "JSON", "MP3", "BMP"],
    correctIndex: 1,
    explanation: "JSON kalit-qiymat formati API va avtomatlashtirish skriptlari uchun standart hisoblanadi."
  },
  {
    id: "ex-ai-20",
    courseId: "crs-ai",
    topic: "AI avtomatlashtirish",
    difficulty: "HARD",
    question: 'Oddiy chatbotdan "AI Agent" ning asosiy farqi nima?',
    options: ["AI Agent faqat ovoz bilan ishlaydi", "AI Agent mustaqil reja tuzib, tashqi vositalar (tools/API) orqali amallarni bajara oladi", "AI Agent internetisiz ishlaydi", "Farqi yo'q"],
    correctIndex: 1,
    explanation: "AI Agent vazifani bosqichlarga bo'lib, funksiya/API chaqiruvlari orqali natijagacha olib boradi."
  },
  {
    id: "ex-ai-21",
    courseId: "crs-ai",
    topic: "AI avtomatlashtirish",
    difficulty: "HARD",
    question: "Function Calling (Tool Use) nima imkoniyat beradi?",
    options: ["Faqat telefon qilishni", "LLM ga dasturchi yozgan real funksiyalarni (ob-havo, baza qidiruv) kerak paytda chaqirish imkonini", "Kompyuterni o'chirishni", "RAM ni tozalashni"],
    correctIndex: 1,
    explanation: "Function Calling orqali AI real ma'lumotlar bazasi va tashqi servislar bilan bog'lanadi."
  },
  // ==========================================================
  // 5. KOMPYUTER SAVODXONLIGI VA OFFICE PRO (21 ta savol)
  // ==========================================================
  // Mavzu: Windows 11 va fayllar
  {
    id: "ex-com-1",
    courseId: "crs-computer",
    topic: "Windows 11 va fayllar",
    difficulty: "EASY",
    question: 'Kompyuterdagi qaysi qism "miya" sifatida barcha hisob-kitoblarni bajaradi?',
    options: ["RAM", "SSD", "CPU (Protsessor)", "Monitor"],
    correctIndex: 2,
    explanation: "CPU (Central Processing Unit) \u2014 kompyuterning asosiy hisoblash qurilmasi."
  },
  {
    id: "ex-com-2",
    courseId: "crs-computer",
    topic: "Windows 11 va fayllar",
    difficulty: "EASY",
    question: "RAM (Operativ xotira) va SSD (Doimiy xotira) ning asosiy farqi nima?",
    options: ["Farqi yo'q", "Kompyuter o'chsa RAM dagi ma'lumot o'chadi, SSD da saqlanib qoladi", "RAM faqat rasm saqlaydi", "SSD sekinroq ishlaydi"],
    correctIndex: 1,
    explanation: "RAM \u2014 tezkor vaqtinchalik xotira, SSD esa doimiy ma'lumot saqlash qurilmasidir."
  },
  {
    id: "ex-com-3",
    courseId: "crs-computer",
    topic: "Windows 11 va fayllar",
    difficulty: "EASY",
    question: ".xlsx fayl kengaytmasi qaysi dasturga tegishli?",
    options: ["Microsoft Word", "Microsoft Excel", "PowerPoint", "Photoshop"],
    correctIndex: 1,
    explanation: ".docx \u2014 Word, .xlsx \u2014 Excel, .pptx \u2014 PowerPoint fayl kengaytmalari."
  },
  {
    id: "ex-com-4",
    courseId: "crs-computer",
    topic: "Windows 11 va fayllar",
    difficulty: "MEDIUM",
    question: "Qotib qolgan dasturni majburiy yopish uchun qaysi vosita ishlatiladi?",
    options: ["Control Panel", "Task Manager (Ctrl + Shift + Esc)", "Calculator", "Paint"],
    correctIndex: 1,
    explanation: "Task Manager (Vazifalar boshqaruvchisi) orqali CPU/RAM sarfini ko'rish va qotgan dasturni yopish mumkin."
  },
  {
    id: "ex-com-5",
    courseId: "crs-computer",
    topic: "Windows 11 va fayllar",
    difficulty: "MEDIUM",
    question: "1 Gigabayt (GB) nechta Megabaytga (MB) teng (binar tizimda)?",
    options: ["100 MB", "512 MB", "1024 MB", "2048 MB"],
    correctIndex: 2,
    explanation: "Kompyuter xotirasida 1 GB = 1024 MB, 1 MB = 1024 KB."
  },
  // Mavzu: Tezkor tugmalar (Hotkeys)
  {
    id: "ex-com-6",
    courseId: "crs-computer",
    topic: "Tezkor tugmalar (Hotkeys)",
    difficulty: "EASY",
    question: "Tasodifan o'chib ketgan amalni orqaga qaytarish (Undo) tugmasi qaysi?",
    options: ["Ctrl + C", "Ctrl + V", "Ctrl + Z", "Alt + F4"],
    correctIndex: 2,
    explanation: "Ctrl + Z buyrug'i qilingan oxirgi amalni bekor qiladi."
  },
  {
    id: "ex-com-7",
    courseId: "crs-computer",
    topic: "Tezkor tugmalar (Hotkeys)",
    difficulty: "EASY",
    question: "Windows da ekranning ma'lum bir qismini skrinshot qilish tezkor tugmasi qaysi?",
    options: ["Ctrl + S", "Win + Shift + S", "Ctrl + F", "Alt + Tab"],
    correctIndex: 1,
    explanation: "Win + Shift + S ekranning kerakli qismini kesib nusxalash (Snipping Tool) ni ochadi."
  },
  {
    id: "ex-com-8",
    courseId: "crs-computer",
    topic: "Tezkor tugmalar (Hotkeys)",
    difficulty: "EASY",
    question: "Hujjat ichidan biror so'zni tez topish uchun qaysi tugmalar bosiladi?",
    options: ["Ctrl + P", "Ctrl + F", "Ctrl + N", "Ctrl + A"],
    correctIndex: 1,
    explanation: "Ctrl + F (Find) qidiruv oynasini ochadi."
  },
  {
    id: "ex-com-9",
    courseId: "crs-computer",
    topic: "Tezkor tugmalar (Hotkeys)",
    difficulty: "MEDIUM",
    question: "Barcha ochiq oynalarni bir zumda yig'ib ish stolini (Desktop) ko'rsatuvchi tugma qaysi?",
    options: ["Win + D", "Win + E", "Win + R", "Ctrl + D"],
    correctIndex: 0,
    explanation: "Win + D ish stolini ko'rsatadi, Win + E esa Explorer (Fayl boshqaruvchisi) ni ochadi."
  },
  {
    id: "ex-com-10",
    courseId: "crs-computer",
    topic: "Tezkor tugmalar (Hotkeys)",
    difficulty: "MEDIUM",
    question: "Faylni Savatchaga (Recycle Bin) tushirmasdan butunlay o'chirish tugmasi qaysi?",
    options: ["Backspace", "Shift + Delete", "Ctrl + Delete", "Alt + Delete"],
    correctIndex: 1,
    explanation: "Shift + Delete faylni to'g'ridan-to'g'ri doimiy o'chiradi."
  },
  // Mavzu: Microsoft Excel
  {
    id: "ex-com-11",
    courseId: "crs-computer",
    topic: "Microsoft Excel",
    difficulty: "EASY",
    question: "Excel dagi har bir formula qaysi belgi bilan boshlanishi shart?",
    options: ["#", "=", "@", "$"],
    correctIndex: 1,
    explanation: "Excel da formula kiritayotganda albatta = (teng) belgisi bilan boshlanadi."
  },
  {
    id: "ex-com-12",
    courseId: "crs-computer",
    topic: "Microsoft Excel",
    difficulty: "MEDIUM",
    question: "Excel jadvalida A1 dan A10 gacha bo'lgan sonlar o'rtacha qiymatini hisoblovchi to'g'ri formula qaysi?",
    options: ["=AVG(A1:A10)", "=AVERAGE(A1:A10)", "=MEAN(A1:A10)", "=SUM(A1:A10)/A10"],
    correctIndex: 1,
    explanation: "O'rtacha arifmetik qiymat =AVERAGE(diapazon) funksiyasi bilan topiladi."
  },
  {
    id: "ex-com-13",
    courseId: "crs-computer",
    topic: "Microsoft Excel",
    difficulty: "MEDIUM",
    question: "Shartga qarab qiymat chiqarish uchun Excel da qaysi funksiya ishlatiladi?",
    options: ["=IF(shart, to'g'ri, noto'g'ri)", "=CHECK()", "=WHEN()", "=CASE()"],
    correctIndex: 0,
    explanation: `=IF(B2>=70, "O'tdi", "Qayta") mantiqiy tekshiruv funksiyasidir.`
  },
  {
    id: "ex-com-14",
    courseId: "crs-computer",
    topic: "Microsoft Excel",
    difficulty: "HARD",
    question: "Excel formulasini nusxalaganda katakcha manzili o'zgarmasligi uchun (absolut havola) qaysi belgi ishlatiladi?",
    options: ["% (masalan %A%1)", "$ (masalan $A$1)", "# (masalan #A#1)", "& (masalan &A&1)"],
    correctIndex: 1,
    explanation: "$A$1 absolut havola bo'lib, formula boshqa katakka tortilganda ham o'zgarmaydi (F4 tugmasi bilan qo'yiladi)."
  },
  {
    id: "ex-com-15",
    courseId: "crs-computer",
    topic: "Microsoft Excel",
    difficulty: "HARD",
    question: "Katta jadvaldan ID bo'yicha mahsulot narxini topib olib kelish uchun qaysi Excel funksiyasi qo'llaniladi?",
    options: ["=CONCAT()", "=VLOOKUP() / =XLOOKUP()", "=TRIM()", "=UPPER()"],
    correctIndex: 1,
    explanation: "VLOOKUP va zamonaviy XLOOKUP jadvallar orasida qiymat izlab bog'lash uchun ishlatiladi."
  },
  {
    id: "ex-com-16",
    courseId: "crs-computer",
    topic: "Microsoft Excel",
    difficulty: "EASY",
    question: "B1 dan B20 gacha kataklardagi sonlarni qo'shib chiqish formulasi qaysi?",
    options: ["=ADD(B1:B20)", "=SUM(B1:B20)", "=TOTAL(B1:B20)", "=PLUS(B1:B20)"],
    correctIndex: 1,
    explanation: "=SUM(diapazon) berilgan oraliqdagi barcha sonlar yig'indisini hisoblaydi."
  },
  // Mavzu: Word, PowerPoint va Xavfsizlik
  {
    id: "ex-com-17",
    courseId: "crs-computer",
    topic: "Word, PowerPoint va Xavfsizlik",
    difficulty: "EASY",
    question: "Internetda yolg'on sayt yoki xabar orqali foydalanuvchining parol va karta ma'lumotlarini o'g'irlash nima deyiladi?",
    options: ["Phishing (Fishing)", "Backup", "Coding", "Streaming"],
    correctIndex: 0,
    explanation: "Phishing \u2014 firibgarlik yo'li bilan shaxsiy ma'lumotlarni qo'lga kiritish hujumi."
  },
  {
    id: "ex-com-18",
    courseId: "crs-computer",
    topic: "Word, PowerPoint va Xavfsizlik",
    difficulty: "EASY",
    question: "Hujjatni boshqa qurilmada dizayni buzilmasdan ochilishi uchun qaysi formatda saqlagan ma'qul?",
    options: ["TXT", "PDF", "CSV", "LOG"],
    correctIndex: 1,
    explanation: "PDF barcha qurilmalarda shrift va joylashuvni bir xil saqlaydi."
  },
  {
    id: "ex-com-19",
    courseId: "crs-computer",
    topic: "Word, PowerPoint va Xavfsizlik",
    difficulty: "MEDIUM",
    question: "Word da avtomatik mundarija (Table of Contents) yaratish uchun sarlavhalarga nima qo'llash kerak?",
    options: ["Faqat katta shrift", "Heading 1, Heading 2 stillari", "Qalin (Bold) va rang", "Tagiga chizish"],
    correctIndex: 1,
    explanation: "Word Heading stillari asosida avtomatik va bosiladigan mundarija tuzadi."
  },
  {
    id: "ex-com-20",
    courseId: "crs-computer",
    topic: "Word, PowerPoint va Xavfsizlik",
    difficulty: "MEDIUM",
    question: "PowerPoint da slaydlar orasidagi o'tish effekti nima deb ataladi?",
    options: ["Transition", "Formula", "Macro", "Filter"],
    correctIndex: 0,
    explanation: "Transition \u2014 bir slayddan ikkinchisiga o'tish, Animation \u2014 slayd ichidagi obyekt harakati."
  },
  {
    id: "ex-com-21",
    courseId: "crs-computer",
    topic: "Word, PowerPoint va Xavfsizlik",
    difficulty: "HARD",
    question: "Akkaunt xavfsizligini keskin oshiradigan 2FA (Ikki bosqichli tasdiqlash) qanday ishlaydi?",
    options: ["Parolni ikki marta yozish", "Paroldan tashqari SMS, ilova kodi yoki biometrik tasdiq talab qilish", "Har kuni parolni o'chirish", "Faqat Wi-Fi da kirish"],
    correctIndex: 1,
    explanation: "2FA hatto parol o'g'irlanganda ham akkauntni himoya qiladi."
  }
];

// server/db.ts
var JWT_SECRET = process.env.JWT_SECRET || "campus_ai_academy_secure_jwt_secret_2026";
var IS_SERVERLESS = Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME);
var DB_FILE = IS_SERVERLESS ? path.join("/tmp", "academy_db.json") : path.resolve("data/academy_db.json");
var CURRENT_SCHEMA_VERSION = 5;
function getInitialSeed() {
  const salt = bcrypt.genSaltSync(10);
  const users = [
    {
      id: "usr-admin-1",
      email: "admin@campus.uz",
      name: "Bosh Administrator",
      role: "admin",
      phone: "+998 90 123 45 67",
      passwordHash: bcrypt.hashSync("admin123", salt),
      createdAt: "2026-01-15"
    },
    {
      id: "usr-std-1",
      email: "student@campus.uz",
      name: "Muslimbek Aliyev",
      role: "student",
      phone: "+998 93 456 78 90",
      passwordHash: bcrypt.hashSync("student123", salt),
      createdAt: "2026-02-01"
    }
  ];
  const teachers = [
    {
      id: "tch-1",
      firstName: "Nurasyit",
      lastName: "",
      phone: "+998 91 200 11 22",
      photo: "",
      subject: "Robototexnika & Grafik Dizayn",
      position: "Ustoz",
      role: "teacher",
      specialties: ["Robototexnika", "Grafik Dizayn", "Arduino", "Photoshop"],
      experienceYears: 6,
      experienceText: "6 yillik robototexnika, Arduino va grafik dizayn bo'yicha amaliy tajriba",
      bio: "Arduino, sensorlar, robot yig'ish hamda zamonaviy grafik dizayn (logo, banner, brending) bo'yicha kuchli amaliy ustoz.",
      assignedCourses: ["crs-robotics", "crs-design"],
      assignedStudentsCount: 53,
      email: "nurasyit@campus.uz"
    },
    {
      id: "tch-2",
      firstName: "Ruxshona",
      lastName: "",
      phone: "+998 90 333 44 55",
      photo: "",
      subject: "Canva & Veb Dasturlash",
      position: "Ustoz",
      role: "teacher",
      specialties: ["Canva", "Veb Dasturlash", "HTML & CSS", "JavaScript"],
      experienceYears: 5,
      experienceText: "5 yillik Canva dizayn va zamonaviy veb dasturlash (HTML/CSS/JS) bo'yicha tajriba",
      bio: "Canva da tezkor professional dizaynlar, taqdimotlar hamda HTML, CSS, JavaScript va zamonaviy veb-saytlar yaratish ustozi.",
      assignedCourses: ["crs-design", "crs-python", "crs-ai"],
      assignedStudentsCount: 68,
      email: "ruxshona@campus.uz"
    },
    {
      id: "tch-3",
      firstName: "Javlonbek",
      lastName: "",
      phone: "+998 97 777 88 99",
      photo: "",
      subject: "Qabul qiluvchi",
      position: "Qabul qiluvchi",
      role: "receptionist",
      specialties: ["Qabul & Ro'yxatga olish", "O'quvchilar bilan ishlash", "Maslahat"],
      experienceYears: 4,
      experienceText: "4 yillik ta'lim markazi boshqaruvi va qabul bo'limi tajribasi",
      bio: "CAMPUS AI ACADEMY qabul bo'limi mutaxassisi. Yangi o'quvchilarni ro'yxatga olish, kurs tanlashda yordam berish va dars jadvali bo'yicha maslahat beradi.",
      assignedCourses: ["crs-computer"],
      assignedStudentsCount: 160,
      email: "javlonbek@campus.uz"
    }
  ];
  const courses = [
    {
      id: "crs-robotics",
      slug: "robotics",
      title: "Robototexnika va Arduino Mexatronika",
      category: "Muhandislik & Uskunalar",
      description: "Arduino mikrokontrollerlari, sensorlar, motor drayverlari va to'siqlarni aylanib o'tuvchi aqlli robotlar yaratish.",
      icon: "\u{1F916}",
      gradient: "from-cyan-500 to-blue-600",
      teacherId: "tch-1",
      teacherName: "Nurasyit",
      durationWeeks: 12,
      totalLessons: 6,
      enrolledStudentsCount: 28,
      level: "EASY",
      badge: "Amaliy Laboratoriyali"
    },
    {
      id: "crs-ai",
      slug: "ai",
      title: "Sun'iy Intellekt va Prompt Muhandisligi",
      category: "AI & Data Science",
      description: "Generativ AI, ChatGPT, Gemini, professional prompt yozish (RTFC), rasm va video generatsiyasi hamda avtomatlashtirish.",
      icon: "\u{1F9E0}",
      gradient: "from-purple-500 to-pink-600",
      teacherId: "tch-2",
      teacherName: "Ruxshona",
      durationWeeks: 10,
      totalLessons: 6,
      enrolledStudentsCount: 34,
      level: "MEDIUM",
      badge: "Eng Ommabop Kurs"
    },
    {
      id: "crs-design",
      slug: "design",
      title: "Grafik Dizayn va Canva Studio",
      category: "Ijodiyot & UI/UX",
      description: "Photoshop, Canva, 60-30-10 ranglar uyg'unligi, tipografika, logo, bannerlar va professional portfolio yaratish.",
      icon: "\u{1F3A8}",
      gradient: "from-amber-500 to-rose-500",
      teacherId: "tch-1",
      teacherName: "Nurasyit & Ruxshona",
      durationWeeks: 8,
      totalLessons: 6,
      enrolledStudentsCount: 25,
      level: "EASY",
      badge: "Kreativ Dizayn"
    },
    {
      id: "crs-python",
      slug: "python",
      title: "Python & Veb Dasturlash (HTML, CSS, JS)",
      category: "Dasturlash & Web",
      description: "Python sintaksisi, algoritmlar hamda zamonaviy HTML, CSS va JavaScript yordamida veb-saytlar yaratish.",
      icon: "\u{1F4BB}",
      gradient: "from-emerald-500 to-teal-600",
      teacherId: "tch-2",
      teacherName: "Ruxshona",
      durationWeeks: 16,
      totalLessons: 6,
      enrolledStudentsCount: 42,
      level: "MEDIUM",
      badge: "Dasturchilar Tanlovi"
    },
    {
      id: "crs-computer",
      slug: "computer",
      title: "Zamonaviy Kompyuter Savodxonligi & Office Pro",
      category: "Boshlang'ich IT & Ofis",
      description: "Kompyuter qurilmasi, Windows 11, Word rasmiy hujjatlari, Excel formulalari, PowerPoint taqdimotlari va kiberxavfsizlik.",
      icon: "\u{1F5A5}\uFE0F",
      gradient: "from-blue-500 to-indigo-600",
      teacherId: "tch-3",
      teacherName: "Javlonbek",
      durationWeeks: 6,
      totalLessons: 6,
      enrolledStudentsCount: 31,
      level: "EASY",
      badge: "Noldan Boshlovchilar Uchun"
    }
  ];
  const students = [];
  const lessons = [
    // Robotics
    {
      id: "les-rob-1",
      courseId: "crs-robotics",
      number: 1,
      title: "Robototexnikaga kirish va Arduino anatomiyasi",
      subtitle: "Mikrokontrollerlar, digital va analog pinlar",
      durationMinutes: 45,
      description: "Robototexnikaning zamonaviy sohalari, Arduino Uno platasi, 14 ta raqamli pin, 6 ta analog kirish va quvvat ta'minoti.",
      videoUrl: "https://www.youtube.com/embed/nL34zDTPkcs",
      keyTopics: ["Arduino Uno", "Digital Pinlar", "VCC va GND", "ATmega328P"],
      visualContent: `PIN SXEMASI:
- Digital Pinlar (0-13): Raqamli signallar (0V/5V)
- PWM Pinlar (~3, ~5, ~6, ~9, ~10, ~11)
- Analog Kirish (A0-A5): Sensor signallari`,
      practicalTask: "Arduino IDE ni kompyuteringizga o'rnating va bo'sh eskizni tekshirib ko'ring.",
      quiz: {
        question: "Arduino Uno dagi raqamli (Digital) pinlar soni nechta?",
        options: ["8 ta", "14 ta (0 dan 13 gacha)", "6 ta", "20 ta"],
        correctIndex: 1,
        explanation: "Arduino Uno platasida jami 14 ta raqamli kirish/chiqish pini mavjud."
      }
    },
    {
      id: "les-rob-2",
      courseId: "crs-robotics",
      number: 2,
      title: "LED chiroqni miltillatish (Blink loyihasi)",
      subtitle: "pinMode, digitalWrite va delay buyruqlari",
      durationMinutes: 40,
      description: "LED diod, 220 Om rezistorning vazifasi hamda C++ tilida dastur tuzish.",
      videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
      keyTopics: ["LED anod/katod", "Qarshilik hisobi", "digitalWrite(HIGH/LOW)", "delay(1000)"],
      visualContent: `void setup() {
  pinMode(13, OUTPUT);
}
void loop() {
  digitalWrite(13, HIGH);
  delay(1000);
  digitalWrite(13, LOW);
  delay(1000);
}`,
      practicalTask: "SOS signali (3 qisqa, 3 uzun miltillash) chiqaruvchi dastur yozing."
    },
    {
      id: "les-rob-3",
      courseId: "crs-robotics",
      number: 3,
      title: "HC-SR04 Ultratovush Masofa Sensori",
      subtitle: "To'siqqacha bo'lgan masofani santimetrda o'lchash",
      durationMinutes: 50,
      description: "Trigger va Echo pinlari orqali tovush tezligini hisoblash va robot ko'zi yasash.",
      keyTopics: ["Tovush tezligi (340 m/s)", "pulseIn()", "Santimetrga aylantirish", "Serial Monitor"],
      practicalTask: "Agar masofa 15 sm dan kam bo'lsa signal beruvchi radar kodini tuzing."
    },
    // Python
    {
      id: "les-py-1",
      courseId: "crs-python",
      number: 1,
      title: "Python Sintaksisi va Ilk Dastur",
      subtitle: "print(), o'zgaruvchilar va f-stringlar",
      durationMinutes: 40,
      description: "Python tilining afzalliklari, matn chiqarish, o'zgaruvchilarga qiymat yuklash va ma'lumot turlari (int, float, str, bool).",
      videoUrl: "https://www.youtube.com/embed/kqtD5dpn9C8",
      keyTopics: ["print()", "O'zgaruvchilar", "f-string", "Ma'lumot turlari"],
      visualContent: `ism = "Muslimbek"
yosh = 17
print(f"Salom, mening ismim {ism} va men {yosh} yoshdaman!")`,
      practicalTask: "Foydalanuvchi ismini va yoshini kiritib ekranga chiroyli xabar chiqaruvchi dastur tuzing.",
      quiz: {
        question: "Python da o'zgaruvchi e'lon qilishda qaysi usul to'g'ri?",
        options: ["int x = 5", "var x = 5", "x = 5", "let x = 5"],
        correctIndex: 2,
        explanation: "Python dinamik tiplangan til bo'lib, to'g'ridan-to'g'ri nom va tenglik bilan yoziladi."
      }
    },
    {
      id: "les-py-2",
      courseId: "crs-python",
      number: 2,
      title: "Shartli Operatorlar: if, elif, else",
      subtitle: "Mantiqiy amallar va qarorlar qabul qilish",
      durationMinutes: 45,
      description: "Dasturda shartlarni tekshirish, taqqoslash operatorlari (==, !=, >, <) va indentation (surilish) qoidalari.",
      keyTopics: ["if sharti", "elif va else", "and / or", "Indentation (4 probel)"],
      practicalTask: "Kiritilgan sonning musbat, manfiy yoki nol ekanligini aniqlovchi kod yozing."
    },
    {
      id: "les-py-3",
      courseId: "crs-python",
      number: 3,
      title: "Sikllar va Ro'yxatlar (Lists)",
      subtitle: "for, while, range() va to'plamlar ustida amallar",
      durationMinutes: 50,
      description: "Takrorlanuvchi amallar, for sikli, list metodlari (.append, .pop, .len).",
      keyTopics: ["for sikli", "while sikli", "list metodlari", "range()"],
      practicalTask: "1 dan 100 gacha sonlar ichidan faqat toq sonlarni ro'yxatga yig'uvchi sikl yozing."
    },
    // AI
    {
      id: "les-ai-1",
      courseId: "crs-ai",
      number: 1,
      title: "Generativ AI va Til Modellari (LLM) nima?",
      subtitle: "ChatGPT, Gemini va Claude modellari ishlash prinsipi",
      durationMinutes: 45,
      description: "Klassik dasturlash bilan sun'iy intellekt farqi, tokenlar, neyron to'rlar va kontekst oynasi.",
      keyTopics: ["LLM", "Tokenlar", "Neyron tarmoqlar", "Kontekst"],
      practicalTask: "Gemini modeliga 3 xil usulda bir xil savol berib natijalarni tahlil qiling."
    },
    {
      id: "les-ai-2",
      courseId: "crs-ai",
      number: 2,
      title: "Professional Prompt Engineering (RTFC Formula)",
      subtitle: "Rol, Vazifa, Format, Kontekst va Cheklovlar",
      durationMinutes: 50,
      description: "Sun'iy intellektdan yuqori aniqlikdagi professional natija olish sirlari.",
      keyTopics: ["RTFC formula", "Kontekst", "Formatlash", "Rol berish"],
      practicalTask: "O'zingiz uchun shaxsiy repetitor vazifasini bajaruvchi tizim prompti yozing."
    },
    // Design
    {
      id: "les-des-1",
      courseId: "crs-design",
      number: 1,
      title: "Vizual Kompozitsiya va Dizayn Qonunlari",
      subtitle: "Vizual ierarxiya, Bo'shliq (Whitespace) va Balans",
      durationMinutes: 40,
      description: "Inson nigohini to'g'ri yo'naltirish (F-pattern, Z-pattern) va elementlar nisbati.",
      keyTopics: ["Ierarxiya", "Whitespace", "Kontrast", "Grid tizimi"],
      practicalTask: "Ijtimoiy tarmoqdagi reklama posterini F-pattern bo'yicha tahlil qiling."
    },
    {
      id: "les-des-2",
      courseId: "crs-design",
      number: 2,
      title: "60-30-10 Ranglar Uyg'unligi Qoidasi",
      subtitle: "Psixologiya, Kontrast va WCAG standartlari",
      durationMinutes: 45,
      description: "60% asosiy fon, 30% ikkilamchi bloklar va 10% CTA aksent ranglarini tanlash.",
      keyTopics: ["60-30-10 qoidasi", "Rang psixologiyasi", "Kontrast", "WCAG"],
      practicalTask: "Restoran brendi uchun 3 ta rangdan iborat mukammal palitra tuzing."
    },
    // Computer
    {
      id: "les-com-1",
      courseId: "crs-computer",
      number: 1,
      title: "Kompyuter Qurilmasi va Windows 11 Asoslari",
      subtitle: "CPU, RAM, SSD va fayllarni boshqarish",
      durationMinutes: 40,
      description: "Kompyuterning fizik qismlari, tezkor va doimiy xotira farqi, papkalar va arxivlash.",
      keyTopics: ["Protsessor", "RAM va SSD", "Fayl kengaytmalari", "Windows 11"],
      practicalTask: "Ish stolida Campus_Arxiv papkasi ochib, ichida 3 ta mavzuli papka yarating."
    },
    {
      id: "les-com-2",
      courseId: "crs-computer",
      number: 2,
      title: "Tezkor Tugmalar (Hotkeys) va Excel Formulalari",
      subtitle: "Ctrl, Win tugmalari va =SUM, =AVERAGE amallari",
      durationMinutes: 50,
      description: "Sichqonchasiz tez ishlash va Excel jadvallarida hisob-kitob qilish.",
      keyTopics: ["Hotkeys", "Excel formulalari", "=SUM", "=AVERAGE"],
      practicalTask: "Excel da 5 ta talabaning imtihon ballari o'rtacha qiymatini hisoblang."
    }
  ];
  const announcements = [
    {
      id: "anc-1",
      title: "Oltinko'l Tuman O'quvchilari Uchun Yangi Qabul Boshlandi!",
      content: "Campus AI Academy ning 2026-yilgi bahorgi mavsumiga qabul ochiq deb e'lon qilindi. 5 ta yo'nalish bo'yicha grant o'rinlari ajratilgan.",
      date: "2026-02-10",
      author: "Akademiya Ma'muriyati",
      badge: "Yangi Kurs"
    },
    {
      id: "anc-2",
      title: "Andijon Viloyat Robofest Tanloviga Tayyorgarlik",
      content: "Robototexnika kursi talabalari o'rtasida saralash musobaqasi bo'lib o'tadi. G'oliblar viloyat bosqichiga yo'llanma oladi.",
      date: "2026-02-08",
      author: "Temur Rashidov",
      badge: "Musobaqa"
    },
    {
      id: "anc-3",
      title: "Sun'iy Intellekt Bilan Dars O'tish Tizimi Ishga Tushirildi",
      content: "Har bir talaba uchun 24/7 rejimda ishlovchi 5 ta shaxsiy AI ustoz faollashtirildi. Ovozli savol-javob imkoniyati mavjud.",
      date: "2026-02-01",
      author: "IT Boshqaruv",
      badge: "Muhim"
    }
  ];
  const examQuestions = SEED_EXAM_QUESTIONS;
  const examAttempts = [];
  return {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    users,
    students,
    teachers,
    courses,
    lessons,
    announcements,
    examQuestions,
    examAttempts
  };
}
var DatabaseManager = class {
  constructor() {
    this.data = this.loadDatabase();
  }
  loadDatabase() {
    try {
      const dir = path.dirname(DB_FILE);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      if (fs.existsSync(DB_FILE)) {
        const raw = fs.readFileSync(DB_FILE, "utf-8");
        const parsed = JSON.parse(raw);
        if (!parsed.schemaVersion || parsed.schemaVersion < CURRENT_SCHEMA_VERSION) {
          const freshSeed = getInitialSeed();
          const prevVersion = parsed.schemaVersion || 1;
          parsed.schemaVersion = CURRENT_SCHEMA_VERSION;
          parsed.teachers = freshSeed.teachers;
          parsed.courses = freshSeed.courses.map((c) => ({ ...c, enrolledStudentsCount: 0 }));
          parsed.examQuestions = freshSeed.examQuestions;
          if (prevVersion < 4) {
            parsed.students = [];
            parsed.examAttempts = [];
          }
          this.saveDatabase(parsed);
        }
        return parsed;
      }
    } catch (e) {
      console.warn("Error reading database file, resetting to initial seed:", e);
    }
    const initial = getInitialSeed();
    this.saveDatabase(initial);
    return initial;
  }
  saveDatabase(dataToSave) {
    try {
      const dir = path.dirname(DB_FILE);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      fs.writeFileSync(DB_FILE, JSON.stringify(dataToSave || this.data, null, 2), "utf-8");
    } catch (err) {
      console.error("Failed to persist database to disk:", err);
    }
  }
  // --- Users & Auth ---
  findUserByEmail(email) {
    return this.data.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
  }
  findUserById(id) {
    const user = this.data.users.find((u) => u.id === id);
    if (!user) return null;
    const { passwordHash, ...safeUser } = user;
    return safeUser;
  }
  createUser(userData) {
    if (this.findUserByEmail(userData.email)) {
      throw new Error("Bu elektron pochta bilan foydalanuvchi allaqachon mavjud.");
    }
    const salt = bcrypt.genSaltSync(10);
    const passwordHash = bcrypt.hashSync(userData.password, salt);
    const newUser = {
      id: `usr-${Date.now()}`,
      email: userData.email,
      name: userData.name,
      role: userData.role || "student",
      passwordHash,
      createdAt: (/* @__PURE__ */ new Date()).toISOString().split("T")[0]
    };
    this.data.users.push(newUser);
    this.saveDatabase();
    const { passwordHash: _, ...safeUser } = newUser;
    return safeUser;
  }
  verifyPassword(plain, hash) {
    return bcrypt.compareSync(plain, hash);
  }
  generateToken(user) {
    return jwt.sign(
      { id: user.id, email: user.email, role: user.role, name: user.name },
      JWT_SECRET,
      { expiresIn: "7d" }
    );
  }
  verifyToken(token) {
    try {
      return jwt.verify(token, JWT_SECRET);
    } catch {
      return null;
    }
  }
  // --- Students CRUD ---
  getStudents(filters) {
    let result = [...this.data.students];
    if (filters?.search) {
      const q = filters.search.toLowerCase();
      result = result.filter(
        (s) => s.firstName.toLowerCase().includes(q) || s.lastName.toLowerCase().includes(q) || s.phone.includes(q)
      );
    }
    if (filters?.course && filters.course !== "ALL") {
      result = result.filter((s) => s.courseId === filters.course || s.selectedCourse === filters.course);
    }
    if (filters?.level && filters.level !== "ALL") {
      result = result.filter((s) => s.level === filters.level);
    }
    return result;
  }
  getStudentById(id) {
    return this.data.students.find((s) => s.id === id);
  }
  createStudent(input) {
    const courseObj = this.data.courses.find((c) => c.id === input.courseId || c.title === input.selectedCourse);
    const usedSeats = new Set(
      this.data.students.map((s) => s.seatNumber).filter((n) => typeof n === "number" && n >= 1 && n <= 12)
    );
    let nextSeat = null;
    for (let i = 1; i <= 12; i++) {
      if (!usedSeats.has(i)) {
        nextSeat = i;
        break;
      }
    }
    const nowTime = (/* @__PURE__ */ new Date()).toLocaleTimeString("uz-UZ", { hour: "2-digit", minute: "2-digit" });
    const newStudent = {
      ...input,
      id: `std-${Date.now()}`,
      selectedCourse: courseObj ? courseObj.title : input.selectedCourse,
      courseId: courseObj ? courseObj.id : input.courseId || "crs-python",
      enrollmentDate: (/* @__PURE__ */ new Date()).toISOString().split("T")[0],
      points: input.points || 100,
      completedLessons: [],
      location: input.location || "entering",
      posture: input.posture || "walking",
      seatNumber: input.seatNumber !== void 0 ? input.seatNumber : nextSeat,
      lastSeenAt: nowTime
    };
    this.data.students.unshift(newStudent);
    if (courseObj) {
      courseObj.enrolledStudentsCount = this.data.students.filter((s) => s.courseId === courseObj.id).length;
    }
    this.saveDatabase();
    return newStudent;
  }
  updateStudent(id, updates) {
    const idx = this.data.students.findIndex((s) => s.id === id);
    if (idx === -1) throw new Error("Talaba topilmadi");
    const updated = { ...this.data.students[idx], ...updates };
    this.data.students[idx] = updated;
    this.saveDatabase();
    return updated;
  }
  deleteStudent(id) {
    const idx = this.data.students.findIndex((s) => s.id === id);
    if (idx === -1) throw new Error("Talaba topilmadi");
    const removed = this.data.students.splice(idx, 1)[0];
    const courseObj = this.data.courses.find((c) => c.id === removed.courseId);
    if (courseObj && courseObj.enrolledStudentsCount > 0) {
      courseObj.enrolledStudentsCount -= 1;
    }
    this.saveDatabase();
    return { success: true, id };
  }
  // --- Teachers CRUD ---
  getTeachers() {
    return this.data.teachers.map((t) => ({
      ...t,
      assignedStudentsCount: t.role === "receptionist" ? this.data.students.length : this.data.students.filter((s) => t.assignedCourses?.includes(s.courseId)).length
    }));
  }
  getTeacherById(id) {
    return this.data.teachers.find((t) => t.id === id);
  }
  createTeacher(input) {
    const newTeacher = {
      ...input,
      id: `tch-${Date.now()}`,
      assignedStudentsCount: 0
    };
    this.data.teachers.push(newTeacher);
    this.saveDatabase();
    return newTeacher;
  }
  updateTeacher(id, updates) {
    const idx = this.data.teachers.findIndex((t) => t.id === id);
    if (idx === -1) throw new Error("O'qituvchi topilmadi");
    const updated = { ...this.data.teachers[idx], ...updates };
    this.data.teachers[idx] = updated;
    this.saveDatabase();
    return updated;
  }
  deleteTeacher(id) {
    const idx = this.data.teachers.findIndex((t) => t.id === id);
    if (idx === -1) throw new Error("O'qituvchi topilmadi");
    this.data.teachers.splice(idx, 1);
    this.saveDatabase();
    return { success: true, id };
  }
  // --- Courses & Lessons ---
  getCourses() {
    return this.data.courses.map((c) => ({
      ...c,
      enrolledStudentsCount: this.data.students.filter((s) => s.courseId === c.id).length
    }));
  }
  getCourseById(id) {
    return this.data.courses.find((c) => c.id === id || c.slug === id);
  }
  getLessons(courseId) {
    if (courseId) {
      return this.data.lessons.filter((l) => l.courseId === courseId);
    }
    return this.data.lessons;
  }
  createLesson(input) {
    const newLesson = {
      ...input,
      id: `les-${Date.now()}`
    };
    this.data.lessons.push(newLesson);
    const course = this.data.courses.find((c) => c.id === input.courseId);
    if (course) course.totalLessons += 1;
    this.saveDatabase();
    return newLesson;
  }
  updateLesson(id, updates) {
    const idx = this.data.lessons.findIndex((l) => l.id === id);
    if (idx === -1) throw new Error("Dars topilmadi");
    const updated = { ...this.data.lessons[idx], ...updates };
    this.data.lessons[idx] = updated;
    this.saveDatabase();
    return updated;
  }
  deleteLesson(id) {
    const idx = this.data.lessons.findIndex((l) => l.id === id);
    if (idx === -1) throw new Error("Dars topilmadi");
    const removed = this.data.lessons.splice(idx, 1)[0];
    const course = this.data.courses.find((c) => c.id === removed.courseId);
    if (course && course.totalLessons > 0) course.totalLessons -= 1;
    this.saveDatabase();
    return { success: true, id };
  }
  toggleLessonProgress(studentId, lessonId) {
    const student = this.data.students.find((s) => s.id === studentId || s.userId === studentId);
    if (!student) throw new Error("Talaba topilmadi");
    const completed = student.completedLessons || [];
    const hasCompleted = completed.includes(lessonId);
    if (hasCompleted) {
      student.completedLessons = completed.filter((id) => id !== lessonId);
      student.points = Math.max(0, student.points - 25);
    } else {
      student.completedLessons = [...completed, lessonId];
      student.points += 25;
    }
    this.saveDatabase();
    return {
      completedLessons: student.completedLessons,
      points: student.points,
      isCompleted: !hasCompleted
    };
  }
  // --- Exams & Tests ---
  getExamTopics(courseId) {
    const questions = courseId && courseId !== "ALL" ? this.data.examQuestions.filter((q) => q.courseId === courseId) : this.data.examQuestions;
    const map = /* @__PURE__ */ new Map();
    for (const q of questions) {
      const key = `${q.courseId}::${q.topic}`;
      const existing = map.get(key);
      if (existing) {
        existing.count += 1;
      } else {
        map.set(key, { topic: q.topic, courseId: q.courseId, count: 1 });
      }
    }
    return Array.from(map.values());
  }
  getExamQuestions(filters) {
    let questions = [...this.data.examQuestions];
    if (filters?.courseId && filters.courseId !== "ALL") {
      questions = questions.filter((q) => q.courseId === filters.courseId);
    }
    if (filters?.topic && filters.topic !== "ALL") {
      questions = questions.filter((q) => q.topic === filters.topic);
    }
    if (filters?.difficulty && filters.difficulty !== "ALL") {
      questions = questions.filter((q) => q.difficulty === filters.difficulty);
    }
    for (let i = questions.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [questions[i], questions[j]] = [questions[j], questions[i]];
    }
    if (filters?.count && filters.count > 0) {
      questions = questions.slice(0, filters.count);
    }
    return questions;
  }
  recordExamAttempt(attempt) {
    const newAttempt = {
      ...attempt,
      id: `att-${Date.now()}`,
      timestamp: (/* @__PURE__ */ new Date()).toLocaleString()
    };
    this.data.examAttempts.unshift(newAttempt);
    const student = this.data.students.find((s) => s.id === attempt.studentId || s.userId === attempt.studentId);
    if (student) {
      student.points += attempt.correctAnswers * 20;
    }
    this.saveDatabase();
    return newAttempt;
  }
  getExamAttempts(studentId) {
    if (studentId) {
      return this.data.examAttempts.filter((a) => a.studentId === studentId);
    }
    return this.data.examAttempts;
  }
  // --- Announcements ---
  getAnnouncements() {
    return this.data.announcements;
  }
  createAnnouncement(data) {
    const newAnc = {
      ...data,
      id: `anc-${Date.now()}`,
      date: (/* @__PURE__ */ new Date()).toISOString().split("T")[0]
    };
    this.data.announcements.unshift(newAnc);
    this.saveDatabase();
    return newAnc;
  }
  // --- Statistics ---
  getStats() {
    const totalStudents = this.data.students.length;
    const totalTeachers = this.data.teachers.length;
    const totalCourses = this.data.courses.length;
    const totalLessons = this.data.lessons.length;
    let easyCount = 0;
    let mediumCount = 0;
    let hardCount = 0;
    const courseDistribution = {};
    for (const c of this.data.courses) {
      courseDistribution[c.title] = 0;
    }
    for (const s of this.data.students) {
      if (s.level === "EASY") easyCount++;
      else if (s.level === "MEDIUM") mediumCount++;
      else if (s.level === "HARD") hardCount++;
      if (courseDistribution[s.selectedCourse] !== void 0) {
        courseDistribution[s.selectedCourse]++;
      } else {
        courseDistribution[s.selectedCourse] = 1;
      }
    }
    return {
      totalStudents,
      totalTeachers,
      totalCourses,
      totalLessons,
      easyCount,
      mediumCount,
      hardCount,
      courseDistribution,
      newRegistrationsThisMonth: Math.min(totalStudents, 6),
      activeStudents: totalStudents === 0 ? 0 : Math.max(1, Math.round(totalStudents * 0.88))
    };
  }
};
var dbManager = new DatabaseManager();

// server/app.ts
dotenv.config();
var app = express();
app.use(express.json({ limit: "15mb" }));
var cachedAi = null;
var cachedApiKey = "";
function getAiClient() {
  const key = process.env.GEMINI_API_KEY || "";
  if (!key || key === "MY_GEMINI_API_KEY") return null;
  if (!cachedAi || cachedApiKey !== key) {
    cachedApiKey = key;
    cachedAi = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build"
        }
      }
    });
  }
  return cachedAi;
}
var authenticateUser = (req, _res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return next();
  }
  const token = authHeader.split(" ")[1];
  const decoded = dbManager.verifyToken(token);
  if (decoded) {
    req.user = decoded;
  }
  next();
};
app.use(authenticateUser);
app.post("/api/auth/login", (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: "Elektron pochta va parol kiritilishi shart" });
  }
  const userWithHash = dbManager.findUserByEmail(email);
  if (!userWithHash) {
    return res.status(401).json({ error: "Foydalanuvchi topilmadi yoki parol noto'g'ri" });
  }
  const valid = dbManager.verifyPassword(password, userWithHash.passwordHash);
  if (!valid) {
    return res.status(401).json({ error: "Elektron pochta yoki parol noto'g'ri" });
  }
  const { passwordHash: _, ...safeUser } = userWithHash;
  const token = dbManager.generateToken(safeUser);
  res.json({
    token,
    user: safeUser
  });
});
app.post("/api/auth/register", (req, res) => {
  const { email, name, password, role } = req.body;
  if (!email || !name || !password) {
    return res.status(400).json({ error: "Barcha maydonlarni to'ldiring" });
  }
  try {
    const newUser = dbManager.createUser({ email, name, password, role: role || "student" });
    const token = dbManager.generateToken(newUser);
    res.json({ token, user: newUser });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});
app.get("/api/auth/me", (req, res) => {
  if (!req.user) {
    return res.status(401).json({ error: "Tizimga kirmagan" });
  }
  const user = dbManager.findUserById(req.user.id);
  res.json({ user });
});
app.get("/api/students", (req, res) => {
  const { search, course, level } = req.query;
  const students = dbManager.getStudents({
    search,
    course,
    level
  });
  res.json(students);
});
app.get("/api/students/:id", (req, res) => {
  const student = dbManager.getStudentById(req.params.id);
  if (!student) return res.status(404).json({ error: "Talaba topilmadi" });
  res.json(student);
});
app.post("/api/students", (req, res) => {
  const {
    firstName,
    lastName,
    phone,
    age,
    grade,
    selectedCourse,
    level,
    photo,
    address,
    notes,
    parentName,
    parentPhone
  } = req.body;
  if (!firstName || !lastName || !phone) {
    return res.status(400).json({ error: "Ism, familiya va telefon raqami majburiy" });
  }
  const newStudent = dbManager.createStudent({
    firstName,
    lastName,
    phone,
    age: parseInt(age) || 16,
    grade: grade || "10-sinf",
    selectedCourse: selectedCourse || "Python & Veb Dasturlash (HTML, CSS, JS)",
    courseId: req.body.courseId || "crs-python",
    level: level || "EASY",
    photo: photo || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80",
    address: address || "Oltinko'l tumani",
    notes: notes || "",
    parentName: typeof parentName === "string" ? parentName.trim() : "",
    parentPhone: typeof parentPhone === "string" ? parentPhone.trim() : ""
  });
  res.status(201).json(newStudent);
});
app.put("/api/students/:id", (req, res) => {
  try {
    const updated = dbManager.updateStudent(req.params.id, req.body);
    res.json(updated);
  } catch (e) {
    res.status(404).json({ error: e.message });
  }
});
app.delete("/api/students/:id", (req, res) => {
  try {
    const result = dbManager.deleteStudent(req.params.id);
    res.json(result);
  } catch (e) {
    res.status(404).json({ error: e.message });
  }
});
app.get("/api/teachers", (_req, res) => {
  res.json(dbManager.getTeachers());
});
app.post("/api/teachers", (req, res) => {
  const { firstName, lastName, phone, subject, experienceYears, bio, photo, email } = req.body;
  if (!firstName || !phone || !subject) {
    return res.status(400).json({ error: "Barcha asosiy ma'lumotlar kiritilishi shart" });
  }
  const teacher = dbManager.createTeacher({
    firstName,
    lastName: lastName || "",
    phone,
    subject,
    experienceYears: parseInt(experienceYears) || 3,
    experienceText: `${experienceYears || 3} yillik sohaviy tajriba`,
    bio: bio || "",
    photo: typeof photo === "string" ? photo : "",
    assignedCourses: req.body.assignedCourses || [],
    email: email || ""
  });
  res.status(201).json(teacher);
});
app.put("/api/teachers/:id", (req, res) => {
  try {
    const updated = dbManager.updateTeacher(req.params.id, req.body);
    res.json(updated);
  } catch (e) {
    res.status(404).json({ error: e.message });
  }
});
app.delete("/api/teachers/:id", (req, res) => {
  try {
    const result = dbManager.deleteTeacher(req.params.id);
    res.json(result);
  } catch (e) {
    res.status(404).json({ error: e.message });
  }
});
app.get("/api/courses", (_req, res) => {
  res.json(dbManager.getCourses());
});
app.get("/api/courses/:id", (req, res) => {
  const course = dbManager.getCourseById(req.params.id);
  if (!course) return res.status(404).json({ error: "Kurs topilmadi" });
  res.json(course);
});
app.get("/api/lessons", (req, res) => {
  const { courseId } = req.query;
  res.json(dbManager.getLessons(courseId));
});
app.post("/api/lessons", (req, res) => {
  try {
    const lesson = dbManager.createLesson(req.body);
    res.status(201).json(lesson);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});
app.put("/api/lessons/:id", (req, res) => {
  try {
    const updated = dbManager.updateLesson(req.params.id, req.body);
    res.json(updated);
  } catch (e) {
    res.status(404).json({ error: e.message });
  }
});
app.delete("/api/lessons/:id", (req, res) => {
  try {
    const result = dbManager.deleteLesson(req.params.id);
    res.json(result);
  } catch (e) {
    res.status(404).json({ error: e.message });
  }
});
app.post("/api/lessons/:id/toggle-progress", (req, res) => {
  const { studentId } = req.body;
  if (!studentId) return res.status(400).json({ error: "Talaba ID talab qilinadi" });
  try {
    const result = dbManager.toggleLessonProgress(studentId, req.params.id);
    res.json(result);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});
app.get("/api/exams/topics", (req, res) => {
  const { courseId } = req.query;
  res.json(dbManager.getExamTopics(courseId));
});
app.get("/api/exams/questions", (req, res) => {
  const { courseId, difficulty, topic, count } = req.query;
  const questions = dbManager.getExamQuestions({
    courseId,
    difficulty,
    topic,
    count: count ? parseInt(count) : void 0
  });
  res.json(questions);
});
app.post("/api/exams/attempt", (req, res) => {
  const {
    studentId,
    studentName,
    courseId,
    courseTitle,
    topic,
    totalQuestions,
    correctAnswers,
    difficulty,
    topicResults
  } = req.body;
  const safeTotal = Math.max(1, Number(totalQuestions) || 1);
  const percentage = Math.round(Number(correctAnswers) / safeTotal * 100);
  const passed = percentage >= 70;
  const attempt = dbManager.recordExamAttempt({
    studentId,
    studentName,
    courseId,
    courseTitle,
    topic: topic || "Barcha mavzular",
    totalQuestions: safeTotal,
    correctAnswers: Number(correctAnswers) || 0,
    percentage,
    passed,
    difficulty: difficulty || "ALL",
    topicResults: topicResults || void 0
  });
  res.json(attempt);
});
app.get("/api/exams/attempts", (req, res) => {
  const { studentId } = req.query;
  res.json(dbManager.getExamAttempts(studentId));
});
app.get("/api/announcements", (_req, res) => {
  res.json(dbManager.getAnnouncements());
});
app.post("/api/announcements", (req, res) => {
  const anc = dbManager.createAnnouncement(req.body);
  res.status(201).json(anc);
});
app.get("/api/stats", (_req, res) => {
  res.json(dbManager.getStats());
});
var TUTOR_SYSTEM_PROMPTS = {
  robotics: `Siz CAMPUS AI ACADEMY ning Robototexnika & Grafik Dizayn ustozi - Nurasyitsiz. Oltinko'l tumanidagi talabalarga Arduino, sensorlar, elektronika va robot yig'ishni noldan o'rgatasiz. Kodlarni C++ tilida tushuntiring, sxemalarni ko'rsating va savollarga samimiy javob bering.`,
  ai: `Siz CAMPUS AI ACADEMY ning Sun'iy Intellekt & Veb texnologiyalar yo'nalishidagi AI ustozi siz. ChatGPT, Gemini, Prompt Engineering, rasm generatsiyasi va avtomatlashtirishni amaliy o'rgatasiz. Jonli ustozlarimiz: Nurasyit (Robototexnika, Grafik Dizayn), Ruxshona (Canva, Veb Dasturlash), Javlonbek (Qabul bo'limi).`,
  design: `Siz CAMPUS AI ACADEMY ning Grafik Dizayn va Canva AI ustozisiz. Photoshop, Canva, 60-30-10 ranglar uyg'unligi, logo va banner yaratish sirlarini nozik did bilan tushuntirasiz. Akademiyada Grafik dizaynni Nurasyit, Canva ni Ruxshona o'rgatadi.`,
  python: `Siz CAMPUS AI ACADEMY ning Python va Veb Dasturlash (HTML, CSS, JavaScript) AI ustozisiz. Kod sintaksisi, o'zgaruvchilar, sikllar, funksiyalar va veb-sayt yaratishni amaliyotda o'rgatasiz. Akademiyada veb dasturlash ustozi Ruxshona.`,
  computer: `Siz CAMPUS AI ACADEMY ning Kompyuter Savodxonligi AI ustozisiz. Windows 11, Microsoft Office (Word, Excel, PowerPoint) va tezkor tugmalarni sabr bilan tushuntirasiz. Qabul va ro'yxatdan o'tish bo'yicha mas'ul: Javlonbek.`
};
function getTutorFallbackResponse(tutorId, studentName, text) {
  if (tutorId === "robotics") {
    return `Assalomu alaykum, ${studentName}! Robototexnika & Grafik Dizayn ustozi Nurasyitman.
Savolingiz: "${text}".
Robototexnikada har bir komponentni to'g'ri ulash (VCC, GND) va Arduino mikrokontrolleriga toza kod yuklash juda muhim.`;
  }
  if (tutorId === "ai") {
    return `Assalomu alaykum, ${studentName}! Sun'iy intellekt bo'yicha AI ustozman.
AI vositalari (ChatGPT, Gemini) bilan ishlaganda Role, Task, Format, Context va Constraints (RTFC) formulasidan foydalaning.`;
  }
  if (tutorId === "design") {
    return `Assalomu alaykum, ${studentName}! Grafik dizayn va Canva AI ustozman.
Dizaynda 60-30-10 ranglar qoidasi va bo'shliqqa (Whitespace) e'tibor bering.`;
  }
  if (tutorId === "python") {
    return `Assalomu alaykum, ${studentName}! Python va Veb Dasturlash AI ustozman.
Kod yozayotganda qator surilishiga (Indentation) va o'zgaruvchilar nomiga e'tibor qarating.`;
  }
  return `Assalomu alaykum, ${studentName}! Kompyuter savodxonligi AI ustozman.
Ctrl+C, Ctrl+V, Win+D va Excel dagi =SUM(), =AVERAGE() formulalarini sinab ko'ring!`;
}
app.post("/api/chat", async (req, res) => {
  const {
    tutorId = "robotics",
    studentName = "Talaba",
    studentLevel = "boshlangich",
    messages = [],
    language = "uz"
  } = req.body;
  const lastUserText = messages.length ? messages[messages.length - 1].text : "";
  try {
    const ai = getAiClient();
    if (!ai) {
      return res.json({
        reply: getTutorFallbackResponse(tutorId, studentName, lastUserText),
        tutorId
      });
    }
    const tutorPrompt = TUTOR_SYSTEM_PROMPTS[tutorId] || TUTOR_SYSTEM_PROMPTS.robotics;
    const systemInstruction = `${tutorPrompt}
Talaba ismi: ${studentName}.
Talaba bilim darajasi: ${studentLevel}.
Javob tili: ${language === "ru" ? "Rus tili" : language === "en" ? "Ingliz tili" : "O'zbek tili (lotin alifbosi)"}.
Chiroyli Markdown formatida, amaliy misollar bilan javob bering.`;
    const contents = [];
    for (const msg of messages) {
      if (msg.text && msg.text.trim()) {
        contents.push({
          role: msg.role === "assistant" || msg.role === "model" ? "model" : "user",
          parts: [{ text: msg.text }]
        });
      }
    }
    if (contents.length === 0) {
      contents.push({
        role: "user",
        parts: [{ text: `Assalomu alaykum ustoz, men ${studentName}man. Darsimizni boshlaylik!` }]
      });
    }
    const response = await ai.models.generateContent({
      model: "gemini-3.8-flash",
      contents,
      config: {
        systemInstruction
      }
    });
    const replyText = response.text || getTutorFallbackResponse(tutorId, studentName, lastUserText);
    res.json({ reply: replyText, tutorId });
  } catch (error) {
    console.error("Chat error:", error);
    res.json({
      reply: getTutorFallbackResponse(tutorId, studentName, lastUserText),
      tutorId
    });
  }
});
app.post("/api/tts", async (req, res) => {
  try {
    const { text, tutorId = "robotics" } = req.body;
    const ai = getAiClient();
    if (!text || !text.trim() || !ai) {
      return res.status(503).json({ error: "TTS fallback", fallback: true });
    }
    const cleanText = text.replace(/```[\s\S]*?```/g, "Kod bloki mavjud.").replace(/[*#_~`]/g, "").slice(0, 350);
    const voiceName = tutorId === "ai" || tutorId === "design" ? "Kore" : "Fenrir";
    const response = await ai.models.generateContent({
      model: "gemini-3.8-flash-lite-tts",
      contents: [{ role: "user", parts: [{ text: cleanText }] }],
      config: {
        responseModalities: ["AUDIO"],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName }
          }
        }
      }
    });
    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (base64Audio) {
      res.json({ audioBase64: base64Audio, mimeType: "audio/wav" });
    } else {
      res.status(500).json({ error: "Audio error", fallback: true });
    }
  } catch (err) {
    res.status(500).json({ error: err?.message, fallback: true });
  }
});
app.get("/api/status", (_req, res) => {
  res.json({
    ok: true,
    hasApiKey: Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== "MY_GEMINI_API_KEY"),
    vercel: Boolean(process.env.VERCEL),
    model: "gemini-3.8-flash",
    academy: "CAMPUS AI ACADEMY \u2014 Oltinko'l Tumani"
  });
});
var app_default = app;

// api/index.ts
var index_default = app_default;
export {
  index_default as default
};
