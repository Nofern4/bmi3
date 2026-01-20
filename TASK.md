# TASK – แผนงานพัฒนา BMI Web Application (จาก SRS.md)

> แนวคิด: ทำทีละเฟส ไล่จากพื้นฐาน → ฟีเจอร์หลัก → รายงาน → ความปลอดภัย/ปรับปรุง  
> แนะนำให้ทำตามลำดับ และติ๊กเช็คบ็อกซ์ไปเรื่อย ๆ

---

## เฟส 0 – เตรียมเครื่องมือและโปรเจกต์

- [x] ติดตั้ง Node.js LTS และตรวจสอบ `node -v`, `npm -v`
- [x] เปิดโฟลเดอร์โปรเจกต์ใน Trae / VS Code
- [x] สร้างโปรเจกต์ Next.js (App Router, TypeScript)
  - [x] `npx create-next-app@latest` (หรือใช้โฟลเดอร์ปัจจุบัน)
- [x] ติดตั้ง Tailwind CSS และตั้งค่าให้ทำงานกับ Next.js
- [x] ทดสอบรัน `npm run dev` แล้วเปิดหน้าเว็บได้

---

## เฟส 1 – ตั้งค่า Database & ORM (จากหัวข้อ 5 ใน SRS)

- [x] ติดตั้ง ORM ที่เลือก (เช่น Prisma หรือ Drizzle) + SQLite
  - ตัวอย่าง: `npm install prisma @prisma/client` และ `npx prisma init --datasource-provider sqlite`
- [x] กำหนด connection string ให้ใช้ไฟล์ SQLite ในโฟลเดอร์โปรเจกต์

### Schema: User

- [x] เพิ่มตาราง `User` พร้อมฟิลด์:
  - [x] `id`, `username` (unique)
  - [x] `password_hash`
  - [x] `role` ('USER' | 'ADMIN')
  - [x] `is_active`
  - [x] `must_change_password`
  - [x] `created_at`, `last_login_at`
- [x] รัน migration เพื่อสร้างตาราง `User`

### Schema: BMIRecord

- [x] เพิ่มตาราง `BMIRecord` พร้อมฟิลด์:
  - [x] `id`, `user_id` (FK → User)
  - [x] `weight`, `height`, `bmi`, `category`
  - [x] `record_date`, `created_at`
- [x] รัน migration เพื่อสร้างตาราง `BMIRecord`
- [x] ทดสอบ query ง่าย ๆ ว่าเขียน/อ่านข้อมูลได้

---

## เฟส 2 – ระบบผู้ใช้พื้นฐาน (Register / Login)

- [x] สร้าง API / server action สำหรับสมัครสมาชิก
- [x] สร้างหน้า Login และระบบ Session
- [x] ป้องกันหน้า protected ให้เข้าถึงได้เฉพาะผู้ใช้ที่ Login แล้ว

---

## เฟส 3 – Forgot Password & เปลี่ยนรหัสผ่าน

- [x] สร้างหน้า/ฟอร์ม Forgot Password (ใช้ username)
- [x] รีเซ็ตรหัสผ่านเป็น Default และตั้ง `must_change_password = true`
- [x] สร้างฟอร์มเปลี่ยนรหัสผ่านหลังเข้าสู่ระบบ

---

## เฟส 4 – Role & Admin Management

- [ ] แยก Role USER / ADMIN
- [ ] สร้างหน้าจัดการผู้ใช้สำหรับ ADMIN

---

## เฟส 5 – ฟังก์ชัน BMI Tracking

- [x] สร้างหน้า “บันทึก BMI” (Dashboard Record Page)
- [x] สร้างหน้า “ประวัติการบันทึก BMI” (Dashboard History Page)
- [x] สร้างหน้า Dashboard รวม (Summary Page)

---

## เฟส 6 – MIS Report

- [x] API สำหรับสรุปข้อมูล Daily / Weekly / Monthly / Yearly
- [x] หน้า Dashboard/Report พร้อมกราฟและตาราง
- [x] Export รายงาน CSV อย่างน้อย 1 รูปแบบ

---

## เฟส 7 – Security & Non-Functional

- [ ] Hash password, เพิ่ม Password Policy, ป้องกัน brute force
- [ ] ปรับ UI ให้ Responsive และอ่านง่าย

---

## เฟส 8 – Future Scope

- [ ] เพิ่มฟังก์ชันเป้าหมายน้ำหนัก (Weight Goal) และการแจ้งเตือน
