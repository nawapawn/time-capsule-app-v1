<div align="center">
  <img src="./public/export-removebg-preview.png" alt="Memory Capsule Logo" width="110" />
  <h1>Memory Capsule</h1>
  <p><strong>ผนึกความทรงจำวันนี้ ส่งต่อให้ตัวคุณในอนาคต</strong></p>
  <p>
    เว็บแอปพลิเคชันแคปซูลเวลาดิจิทัล (Digital Time Capsule) แบบ Full-Stack พัฒนาด้วย
    <strong>Next.js 15 (App Router)</strong>, <strong>Cloudflare D1</strong> และ <strong>Google OAuth 2.0</strong>
  </p>

  <p>
    <a href="https://memorycapsule.vercel.app"><strong>🌐 ทดลองใช้งานจริง: memorycapsule.vercel.app</strong></a>
  </p>

  <p>
    <img src="https://img.shields.io/badge/Next.js-15-black?style=flat-square&logo=next.js" alt="Next.js 15" />
    <img src="https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black" alt="React 19" />
    <img src="https://img.shields.io/badge/Cloudflare-D1%20SQLite-F38020?style=flat-square&logo=cloudflare&logoColor=white" alt="Cloudflare D1" />
    <img src="https://img.shields.io/badge/Auth-Google%20OAuth%202.0-4285F4?style=flat-square&logo=google&logoColor=white" alt="Google OAuth" />
    <img src="https://img.shields.io/badge/Tailwind%20CSS-v4-38B2AC?style=flat-square&logo=tailwind-css&logoColor=white" alt="Tailwind CSS" />
  </p>
</div>

---

## 👥 คณะผู้พัฒนา (งานกลุ่ม สมาชิก 4 คน)

**นักศึกษาชั้นปีที่ 2 ปีการศึกษา 2568**  
**สาขาวิทยาการคอมพิวเตอร์ คณะวิทยาศาสตร์ มหาวิทยาลัยแม่โจ้**

| ลำดับ | รหัสนักศึกษา | ชื่อ-นามสกุล | Portfolio / ช่องทางติดต่อ |
| :---: | :---: | :--- | :--- |
| 1 | `6704101341` | นวพร อินธิแสง | *(เพิ่มลิงก์ Portfolio หรือ Contact)* |
| 2 | `6704101356` | — | *(เพิ่มลิงก์ Portfolio หรือ Contact)* |
| 3 | `6704101393` | — | *(เพิ่มลิงก์ Portfolio หรือ Contact)* |
| 4 | `6704101406` | — | *(เพิ่มลิงก์ Portfolio หรือ Contact)* |

---

## 📸 ภาพหน้าจอจริงจากระบบ (Product Showcase)

### 1. หน้าแรกแนะนำผลิตภัณฑ์และคู่มือการใช้งาน (`/`)
<p align="center">
  <img src="./public/screenshots/landing.png" alt="Memory Capsule Landing Page" width="100%" />
</p>

### 2. หน้าฟีดชุมชน (`/feed`) และหน้าค้นหาแคปซูล (`/search`)
| ฟีดความทรงจำและตัวกรองอารมณ์ | ค้นหาแคปซูลแบบเรียลไทม์ |
| :---: | :---: |
| <img src="./public/screenshots/feed.png" alt="Community Feed" width="100%" /> | <img src="./public/screenshots/search.png" alt="Search Capsules" width="100%" /> |

### 3. หน้าเข้าสู่ระบบด้วย Google (`/login`) และแคปซูลที่บันทึกไว้ (`/saved`)
| เข้าสู่ระบบด้วย Google เท่านั้น | รายการแคปซูลที่บันทึกไว้ |
| :---: | :---: |
| <img src="./public/screenshots/login.png" alt="Google Sign In" width="100%" /> | <img src="./public/screenshots/saved.png" alt="Saved Capsules" width="100%" /> |

### 4. หน้าโปรไฟล์ส่วนตัว (`/profile`) และหน้าตั้งค่า (`/settings`)
| โปรไฟล์ แดชบอร์ด และ Time-Warp Timeline (Light Mode) | ตั้งค่าธีม ค่าเริ่มต้นแคปซูล และเสียงปลดล็อก (Web Audio) |
| :---: | :---: |
| <img src="./public/screenshots/profile.png" alt="Profile Light Mode" width="100%" /> | <img src="./public/screenshots/settings.png" alt="Settings Page" width="100%" /> |

### 5. โหมดมืดดาวระยิบระยับ (Dark Mode Starfield) และคอมเมนต์แบบ Instagram Nested Replies
| ฟีดโหมดมืดพร้อมดาวระยิบระยับ & Glowing Lock Badge | คอมเมนต์ & ตอบกลับแบบ Nested Replies (View/Hide) |
| :---: | :---: |
| <img src="./public/screenshots/feed-dark.png" alt="Feed Dark Mode Starfield" width="100%" /> | <img src="./public/screenshots/comments-dark.png" alt="Instagram Nested Comments Dark Mode" width="100%" /> |

### 6. หน้าโปรไฟล์ในโหมดมืด (`/profile` Dark Mode)
| โปรไฟล์โหมดมืดพร้อมพื้นหลังดาวระยิบระยับ |
| :---: |
| <img src="./public/screenshots/profile-dark.png" alt="Profile Dark Mode Starfield" width="70%" /> |

---

## ✨ เว็บนี้ทำอะไรได้บ้าง?

- **🔒 ล็อกเนื้อหาฝั่งเซิร์ฟเวอร์จริง (Server-Side Time-Lock)** — ข้อความในแคปซูลจะถูกซ่อนไว้ฝั่งเซิร์ฟเวอร์ (`content: null`) จนกว่าจะถึงวันและเวลาเปิด (`unlock_at`) ที่ตั้งไว้ ป้องกันการแอบเปิดอ่านก่อนกำหนด
- **🎉 เอฟเฟกต์ปลดล็อก Cinematic SVG + Confetti + เสียงกระดิ่ง (Web Audio API)** — แคปซูลที่ยังล็อกอยู่จะแสดง **Glowing Purple Lock Badge** ยืดหดตามขนาดรูปพร้อมเบลอ `24px` และเมื่อแคปซูลของตัวเองถึงเวลาเปิด กดปลดล็อกจะเล่นเอฟเฟกต์ห่วงกุญแจเด้งเปิด แสงกระจาย ดาว 4 แฉก Confetti และเสียงกระดิ่งใส ๆ (เปิด/ปิดเสียงได้ใน `/settings`)
- **🌌 โหมดมืดดาวระยิบระยับ (Dark Mode Starfield) + iOS-Inspired Motion** — สลับ Light/Dark Mode ได้ทุกหน้า พร้อมพื้นหลังดาวระยิบระยับในโหมดมืด, แถบโหลดเปลี่ยนหน้าสีม่วงลาเวนเดอร์ และ Page Transition ลื่นไหลสไตล์ iOS
- **💬 คอมเมนต์ & ตอบกลับแบบ Instagram Nested Replies + ปุ่มแปลภาษา** — แสดงเวลาจริง (`14h`, `2d`), ปุ่ม `View replies` / `Hide replies`, ปัดเพื่อตอบกลับ (Swipe-to-Reply), กดหัวใจคอมเมนต์, แปลภาษา (`See translation`) และลบคอมเมนต์ตัวเองผ่าน Custom Confirmation Modal
- **👤 กดดูโปรไฟล์สาธารณะของคนอื่นได้ (`/profile/[userId]`) & Memory Wrapped · Mood Insights** — กดชื่อหรือรูปโปรไฟล์เพื่อเข้าไปดูสถิติและแคปซูลสาธารณะของคนอื่นได้ พร้อมกราฟสรุปสัดส่วนอารมณ์ประจำปี (**Mood Insights**) ในหน้าโปรไฟล์
- **🗓️ ปฏิทินและตัวเลือกเวลาแบบ Clean Light UI** — ปฏิทินดีไซน์สะอาดตาโทนขาว-ม่วง Lavender (`#7657E8`) เลือกวัน ชั่วโมง นาที และ AM/PM พร้อมสรุปวันเวลาเปิดแบบเรียลไทม์
- **🖼️ แนบรูปได้หลายใบ + สัดส่วนแบบ Instagram + เลื่อนครอปรูปได้** — อัปโหลดได้สูงสุด 4 รูปต่อแคปซูล บีบอัดอัตโนมัติ เลือกสัดส่วน `1:1`, `4:5`, `3:4`, `1.91:1`, `9:16` และลากเลื่อน/ซูมครอปตำแหน่งรูปได้ทั้งรูปโพสต์และรูปโปรไฟล์วงกลม
- **😄 อารมณ์หลัก 6 แบบ + คัสตอมอารมณ์เองได้ (Custom Mood)** — เลือกอารมณ์พื้นฐาน หรือกด `+ Custom` เพื่อเลือกอิโมจิและพิมพ์ชื่ออารมณ์เองได้ทั้งไทยและอังกฤษ
- **✏️ แก้ไขแคปซูลที่ยังไม่เปิด / ปิดเป็นส่วนตัวเมื่อเปิดแล้ว / ลบแคปซูล** — แคปซูลที่ยังไม่ถึงวันเปิดสามารถแก้ไขได้ทั้งหมด ส่วนที่เปิดแล้วสามารถสลับเป็น Private/Public หรือลบออกได้
- **❤️ ฟีดชุมชน ไลก์ คอมเมนต์ และบุ๊กมาร์ก** — กรองตามอารมณ์ (Mood), สถานะ Locked/Unlocked, เรียงตาม Latest/Popular กดถูกใจ คอมเมนต์ แจ้งเตือน และแชร์ลิงก์ตรงไปหน้า `/capsule/[id]` ได้จริง
- **📊 แดชบอร์ดส่วนตัว & Time-Warp Timeline** — แสดงสถิติรวม (Total, Locked, Unlocked, Total Views), การ์ดนับถอยหลังแคปซูลที่ใกล้เปิดที่สุด และไทม์ไลน์เรียงตามปี
- **📱 รองรับมือถือเต็มรูปแบบ + Light/Dark Mode + แคชบน Local** — มี Bottom Navigation 5 เมนู + Slide-in Drawer บนมือถือ, สลับโหมดมืด/สว่าง และเก็บข้อมูลแคช + ร่างแคปซูลบน `localStorage` รีเฟรชแล้วไม่หาย

---

## 🧠 เทคโนโลยี เครื่องมือ และ AI ที่ใช้พัฒนา (พร้อมเหตุผลว่าทำไมต้องใช้)

### 1. ฝั่งหน้าบ้านและส่วนติดต่อผู้ใช้ (Frontend & UI)
| เครื่องมือ / เทคโนโลยี | เหตุผลที่เลือกใช้ |
| :--- | :--- |
| **Next.js 15 (App Router)** | รวมทั้งหน้าเว็บ (Frontend) และ API Routes (`/api/*`) ไว้ในโปรเจกต์เดียว โหลดไว แบ่งโค้ดอัตโนมัติ และ Deploy ขึ้น Vercel ได้ทันที |
| **React 19 + TypeScript** | ช่วยตรวจสอบชนิดข้อมูล (Type Safety) ตั้งแต่ฐานข้อมูล API จนถึง UI ลดข้อผิดพลาดตอนรันจริง |
| **Tailwind CSS v4** | เขียนสไตล์ Clean Light/Dark UI ได้รวดเร็ว สม่ำเสมอทั้งเว็บ และจัดการ Responsive (`360px`–`1280px+`) ได้แม่นยำ |
| **Framer Motion** | ทำแอนิเมชันลื่นๆ เช่น การเปิด Modal, การเปิดเผยแคปซูล และเมนูเลื่อนบนมือถือโดยไม่กินทรัพยากรเครื่อง |
| **Lucide React** | ชุดไอคอนเวกเตอร์ที่คมชัด น้ำหนักเบา และเข้ากับดีไซน์มินิมอลของระบบ |
| **React Hook Form + Zod** | จัดการฟอร์มได้ลื่นไหลไม่กระตุก พร้อมตรวจสอบความถูกต้องของข้อมูล (Validation) ทั้งฝั่งผู้ใช้และฝั่งเซิร์ฟเวอร์ |
| **React Dropzone + HTML5 Canvas** | รองรับการลากวางหลายรูปภาพ บีบอัดขนาดอัตโนมัติ และสร้างตัวครอปรูปลาก/ซูมเองได้โดยไม่ต้องพึ่งไลบรารีหนักๆ |

### 2. ฝั่งหลังบ้าน ฐานข้อมูล ระบบยืนยันตัวตน และความเร็ว
| เครื่องมือ / เทคโนโลยี | เหตุผลที่เลือกใช้ |
| :--- | :--- |
| **Cloudflare D1 (SQLite Edge DB)** | ฐานข้อมูล SQL แบบ Serverless ที่ไม่ต้องดูแลเซิร์ฟเวอร์เอง เก็บข้อมูลเชิงสัมพันธ์ (`users`, `sessions`, `capsules`, `likes`, `bookmarks`, `comments`, `notifications`) ได้ครบและรวดเร็ว |
| **Google OAuth 2.0 (Google เท่านั้น)** | เข้าสู่ระบบแบบไม่ต้องจำรหัสผ่าน ปลอดภัยตามมาตรฐานสากล และไม่ต้องเก็บรหัสผ่านผู้ใช้ไว้ในฐานข้อมูล |
| **Vercel Hosting & Edge CDN** | Deploy อัตโนมัติทุกครั้งที่ Push โค้ด พร้อมตั้งค่า `Cache-Control` (`s-maxage` + `stale-while-revalidate`) ให้ฟีดโหลดข้อมูลได้ไวมาก |
| **LocalStorage Cache & Auto-Draft** | แคชข้อมูลผู้ใช้ ฟีด และร่างแคปซูลไว้ในเครื่อง เพื่อให้เปิดหรือรีเฟรชหน้าเว็บแล้วเห็นข้อมูลทันทีไม่กระพริบ และข้อความที่กำลังเขียนไม่หาย |

### 3. กระบวนการออกแบบและพัฒนาด้วย AI (AI-Assisted Workflow)
| เครื่องมือ / โมเดล AI | บทบาทในโปรเจกต์นี้ | เหตุผลที่ต้องใช้ |
| :--- | :--- | :--- |
| **ChatGPT (GPT)** | ใช้วิเคราะห์ UX/UI จากภาพหน้าจอเดิม และออกแบบภาพ Mockup ต้นแบบ (ปฏิทิน Clean Light, หน้า Create Capsule, Privacy Dropdown, หน้า Login มือถือ และ Mobile UI Board 8 หน้า) | ช่วยให้เห็นภาพดีไซน์และจัดวางองค์ประกอบได้ชัดเจนก่อนลงมือเขียนโค้ดจริง ลดการแก้ซ้ำหลายรอบ |
| **Google Antigravity (AGY)** รันด้วยโมเดล **Gemini 4 Neon** | รับภาพ Mockup จาก GPT มาพัฒนาเป็นโค้ดจริงทั้ง Frontend + Backend API, รัน SQL Migration ขึ้น Cloudflare D1, แคปภาพหน้าจอจริงด้วย Headless Chrome, ตรวจ TypeScript (`tsc`) และ Push ขึ้น GitHub อัตโนมัติ | ทำงานแบบ Agentic ครบวงจรในโปรเจกต์จริง เชื่อมต่อไฟล์ เทอร์มินัล ฐานข้อมูล และ Git ได้โดยตรง ทำให้แปลงดีไซน์เป็นเว็บที่ใช้งานได้จริงอย่างรวดเร็วและแม่นยำ |

---

## 🗺️ โครงสร้างเส้นทาง URL (Route Map)

| เส้นทาง URL | หน้าที่ |
| :--- | :--- |
| `/` | หน้า Homepage แนะนำผลิตภัณฑ์ & คู่มือสอนการใช้งาน 6 ขั้นตอน |
| `/login` | หน้าเข้าสู่ระบบด้วยบัญชี Google |
| `/feed` | หน้าฟีดชุมชน, Popular Memories และตัวกรอง (`/home` จะ Redirect มาที่นี่) |
| `/search` | หน้าค้นหาแคปซูลแบบเรียลไทม์จาก Cloudflare D1 |
| `/saved` | หน้าแคปซูลที่บันทึกไว้ (Bookmarks) |
| `/profile` | หน้าโปรไฟล์ แดชบอร์ดสถิติ, Memory Wrapped · Mood Insights และ Time-Warp Timeline |
| `/profile/[userId]` | หน้าโปรไฟล์สาธารณะของผู้อื่น แสดงสถิติ Mood Insights และแคปซูลสาธารณะ |
| `/profile/edit` | หน้าแก้ไขโปรไฟล์พร้อมตัวเลื่อนครอปรูปวงกลม |
| `/settings` | หน้าตั้งค่าธีม, ค่าเริ่มต้นแคปซูล (Privacy/Ratio), เสียงปลดล็อก และล้างแคช |
| `/capsule/[id]` | หน้ารายละเอียดแคปซูลเดี่ยว พร้อม Cinematic SVG Unlock, Confetti, ไลก์ และ Nested Comments |

---

## 🛠️ โครงสร้างไฟล์ในโปรเจกต์

```text
time-capsule-app-v1/
├── migrations/
│   ├── 0001_init.sql                # ตาราง users, sessions, capsules, bookmarks, comments, notifications
│   ├── 0002_likes.sql               # ตาราง likes และ index
│   └── 0003_capsule_media.sql       # คอลัมน์เก็บรูปหลายใบ (image_urls) และสัดส่วนรูป (image_size)
├── public/
│   ├── export-removebg-preview.png  # โลโก้จรวด Memory Capsule
│   └── screenshots/                 # ภาพหน้าจอจริงสำหรับคู่มือหน้าแรกและ README
├── src/
│   ├── app/
│   │   ├── api/                     # API ทั้งหมด (Auth, Capsules, Likes, Comments, Bookmarks, Profile, Notifications)
│   │   ├── capsule/[id]/page.tsx    # หน้ารายละเอียดแคปซูล & อนิเมชันเปิด
│   │   ├── feed/page.tsx            # หน้าฟีดชุมชน
│   │   ├── login/page.tsx           # หน้าเข้าสู่ระบบด้วย Google
│   │   ├── profile/                 # หน้าโปรไฟล์, ไทม์ไลน์ และแก้ไขโปรไฟล์
│   │   ├── saved/page.tsx           # หน้าแคปซูลที่บันทึกไว้
│   │   ├── search/page.tsx          # หน้าค้นหา
│   │   └── page.tsx                 # หน้า Homepage แนะนำผลิตภัณฑ์
│   ├── components/                  # Navbar, CreateCapsuleForm, DateTimePicker, PrivacyDropdown, Croppers, Cards
│   ├── context/                     # AuthContext, CapsuleContext, ThemeContext
│   ├── lib/                         # ตัวเชื่อม Cloudflare D1 (db.ts), Auth helpers, Capsule mapper
│   └── types/                       # TypeScript types และฟังก์ชันจัดการ Mood
├── .env.example                     # ตัวอย่างตัวแปร Environment Variables
└── wrangler.jsonc                   # ไฟล์ตั้งค่า Cloudflare D1
```

---

## 🚀 วิธีติดตั้งและรันในเครื่อง

### 1. ติดตั้งแพ็กเกจ
```bash
npm install
```

### 2. ตั้งค่า Environment Variables
คัดลอกไฟล์ `.env.example` เป็น `.env.local` แล้วใส่ค่า Google OAuth และ Cloudflare D1:

```env
GOOGLE_CLIENT_ID=your-google-client-id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your-google-client-secret
NEXT_PUBLIC_APP_URL=http://localhost:3000

CLOUDFLARE_ACCOUNT_ID=your-cloudflare-account-id
CLOUDFLARE_D1_DATABASE_ID=your-d1-database-id
CLOUDFLARE_API_TOKEN=your-cloudflare-api-token-with-d1-edit
```

### 3. เริ่มรันเซิร์ฟเวอร์พัฒนา
```bash
npm run dev
```

---

## 📝 รวม Prompt ที่ใช้พัฒนา Memory Capsule (Prompt Library)

รายการทั้งหมดที่สั่งพัฒนาและปรับปรุงในโปรเจกต์นี้ (เรียงตามลำดับ):

1. ย้ายจาก Mock Data มาใช้ฐานข้อมูลจริง **Cloudflare D1** + ล็อกอินด้วย **Google OAuth 2.0 เท่านั้น** (ลบ Apple Login)
2. สร้างหน้าแรก (`/`) เป็นเว็บไซต์แนะนำผลิตภัณฑ์และคู่มือสอนใช้งานแบบเต็มรูปแบบ พร้อม Sticky Navbar
3. จัดระเบียบโครงสร้าง URL ทุกหน้าให้มาตรฐาน (`/`, `/login`, `/feed`, `/search`, `/saved`, `/profile`, `/profile/[userId]`, `/profile/edit`, `/settings`, `/capsule/[id]`)
4. ปรับปรุง Profile Avatar และ Layout ให้ซิงก์ข้อมูลจากแหล่งเดียว (และซ่อนรูปโปรไฟล์เล็กมุมขวาบนเฉพาะหน้า `/profile`)
5. ออกแบบ **Date & Time Picker** แบบ Clean Light UI (`#7657E8`) แทน Native Popup
6. ปรับโฉม **Create Time Capsule Modal**: แก้ฟอร์มซ้ำ, เปลี่ยน Privacy เป็น Compact Dropdown, ปรับ Scrollbar เป็นสีม่วงบาง 4px ทั่วทั้งเว็บ
7. เพิ่มฟีเจอร์แก้ไขแคปซูล (เฉพาะที่ยังไม่เปิด), ปรับเป็น Private เมื่อเปิดแล้ว, และปุ่มลบแคปซูล
8. รองรับแนบรูปหลายใบ (สูงสุด 4 รูป) + เลือกสัดส่วนแบบ Instagram (`1:1`, `4:5`, `3:4`, `1.91:1`, `9:16`) + เลื่อน/ซูมครอปรูปได้ทั้งรูปโพสต์และรูปโปรไฟล์
9. คัสตอมอารมณ์โพสต์เองได้ (**Custom Mood**) พร้อมตัวเลือกอิโมจิแยกหมวดหมู่
10. เก็บแคชข้อมูลและร่างแคปซูลบน `localStorage` รีเฟรชแล้วไม่หาย + เพิ่มความเร็วโหลดด้วย Edge Cache & Skeleton Loader
11. สร้างข้อมูลตัวอย่างผู้ใช้จริง 10 บัญชี / 10 โพสต์บน Cloudflare D1 แบบไฟล์เบา
12. ออกแบบ **Mobile UX/UI ครบทุกหน้า** (360–430px) + Bottom Navigation 5 เมนู + Slide-in Drawer + ปรับหน้า Login มือถือ
13. ปรับการ์ดโพสต์สไตล์ **Instagram Feed × Memory Capsule** ใช้ Component เดียวกันทุกหน้าและปรับขนาดตามสัดส่วนรูปอัตโนมัติ
14. สร้างหน้า **Settings (`/settings`)** ปรับธีม, ค่าเริ่มต้น Privacy/Ratio, เสียงปลดล็อก และล้างแคช
15. เพิ่มข้อมูลทีมพัฒนางานกลุ่ม 4 คน นักศึกษาชั้นปีที่ 2 ปีการศึกษา 2568 สาขาวิทยาการคอมพิวเตอร์ มหาวิทยาลัยแม่โจ้ ทั้งในเว็บและ README
16. เปลี่ยน `window.confirm()` ทุกจุดเป็น **Custom Confirmation Modal** ดีไซน์เฉพาะของ Memory Capsule
17. เพิ่ม **Swipe Gestures**: ปัดซ้าย-ขวาเปลี่ยนแท็บ, ปัดขอบซ้ายเปิด Drawer, ปัดคอมเมนต์เพื่อตอบกลับ (Swipe-to-Reply) และปัดการ์ดเพื่อ Save/Share
18. เพิ่มปุ่มแปลภาษา (**See translation**) ในโพสต์และคอมเมนต์ + แสดงเวลาคอมเมนต์จริงจากฐานข้อมูล
19. ออกแบบ **Glowing Purple Lock Badge (Animated SVG)** ยืดหดตามขนาดรูปโพสต์ พร้อมเพิ่มความเบลอรูปที่ยังล็อก (`blur-[24px]`)
20. เพิ่มเอฟเฟกต์ **Cinematic SVG Unlock** เมื่อแคปซูลของตัวเองถึงเวลาเปิด + **Confetti** + **เสียงกระดิ่ง Web Audio API** (เปิด-ปิดได้ใน Settings)
21. เพิ่มพื้นหลัง **ดาวระยิบระยับ (Dark Mode Starfield)** เมื่อเปิดโหมดมืด
22. อัปเกรด **iOS-Inspired Motion System** (Page Transition, แถบโหลดเปลี่ยนหน้าสีม่วง, Spring Physics) + ทำให้โลโก้มุมซ้ายบนกดกลับหน้าแรกได้
23. เพิ่มการหมุนลูกกลิ้งเมาส์ขึ้น-ลงบน **Popular Memories** เพื่อเลื่อนซ้าย-ขวาอัตโนมัติ
24. ออกแบบระบบคอมเมนต์สไตล์ **Instagram Nested Replies** (`View replies` / `Hide replies`, ไลก์คอมเมนต์, ลบคอมเมนต์ตัวเองได้)
25. เพิ่มหน้า **โปรไฟล์สาธารณะของคนอื่น (`/profile/[userId]`)** กดดูได้จากโพสต์และคอมเมนต์
26. เพิ่มการ์ด **Memory Wrapped · Mood Insights** สรุปกราฟสัดส่วนอารมณ์ประจำปีในหน้า Profile
27. แคปภาพหน้าจอจริงทุกหน้าทั้งโหมดสว่าง-โหมดมืด และอัปเดตลงหน้าแรก (`/`) และ `README.md` ครบทุกฟีเจอร์

---

<div align="center">
  <p>พัฒนาด้วย 💜 โดยนักศึกษาสาขาวิทยาการคอมพิวเตอร์ มหาวิทยาลัยแม่โจ้ · Next.js, Tailwind CSS, Google OAuth และ Cloudflare D1</p>
</div>
