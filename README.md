# BingoGame@home 🎲

![Next.js](https://img.shields.io/badge/Next.js-15-black?logo=next.js)
![React](https://img.shields.io/badge/React-19-blue?logo=react)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-38B2AC?logo=tailwind-css)

**Demo:** [https://bingo-game-topaz.vercel.app/](https://bingo-game-topaz.vercel.app/)

แอปพลิเคชันเกมบิงโกออนไลน์ที่สามารถเล่นกับเพื่อนๆ หรือครอบครัวได้ทุกที่ พัฒนาด้วย Next.js และ React

## 🎮 วิธีเล่น (How to play)

1. ผู้เล่นต้องมีอย่างน้อย 2 คนขึ้นไป
2. เลือกขนาดตารางที่ต้องการเล่น (เช่น 3x3, 4x4, 5x5 ไปจนถึง 8x8)
3. สุ่มตัวเลขในตาราง หรือเลือกโหมด "เลือกตัวเลขเอง" (Manual Input) เพื่อกำหนดตัวเลขตามกลยุทธ์ของคุณ
4. ผู้เล่นผลัดกันสุ่มเรียกตัวเลขขึ้นมาครั้งละ 1 ตัว
5. หากตัวเลขที่ถูกเรียกตรงกับในตาราง ให้กดหรือทำเครื่องหมายที่ตัวเลขนั้น (ปุ่มจะเปลี่ยนเป็นสีแดง)
6. เมื่อมีตัวเลขที่ถูกเลือกครบ แนวตั้ง, แนวนอน หรือแนวทแยง จะได้รับ 1 แต้ม (แถบที่ได้แต้มจะเปลี่ยนเป็นสีเขียวอัตโนมัติ)
7. ผู้ที่สะสมแต้มได้ครบตามเงื่อนไขของขนาดตารางที่เลือก จะเป็นผู้ชนะเกม

## ✨ ฟีเจอร์หลัก (Features)

- **Custom Grid Size:** ปรับแต่งขนาดตารางบิงโกได้ตั้งแต่ 3x3 ไปจนถึง 8x8
- **Auto / Manual Board:** กดสุ่มกระดานอัตโนมัติ หรือเลือกจัดวางตัวเลขแต่ละช่องบนกระดานด้วยตัวเองได้
- **Auto Scoring:** คำนวณแต้มอัตโนมัติเมื่อเรียงครบแถว (แนวนอน, แนวตั้ง, แนวทแยง)
- **Winning Animation:** มีเอฟเฟกต์พลุกระดาษ (Confetti) พร้อมป๊อปอัปเมื่อชนะเกม
- **Responsive Design:** รองรับการใช้งานทั้งบนคอมพิวเตอร์และโทรศัพท์มือถือ

## 🚀 การติดตั้งและรันโปรเจกต์ (Getting Started)

ติดตั้งไลบรารีและเริ่มต้นรันในโหมด Development:

```bash
# 1. ติดตั้ง Dependencies
npm install
# หรือ yarn install / pnpm install

# 2. รันเซิร์ฟเวอร์
npm run dev
# หรือ yarn dev / pnpm dev
```

เปิดเบราว์เซอร์ไปที่ [http://localhost:3000](http://localhost:3000) เพื่อเข้าเล่นเกม

## 🛠️ เทคโนโลยีที่ใช้ (Tech Stack)

- [Next.js](https://nextjs.org/) (App Router)
- [React](https://react.dev/)
- [Tailwind CSS](https://tailwindcss.com/)
- [canvas-confetti](https://www.npmjs.com/package/canvas-confetti)
