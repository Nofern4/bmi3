# Software Requirements Specification (SRS)
## Project: BMI Tracking Web Application

### 1. บทนำ (Introduction)
เอกสารนี้ระบุความต้องการของระบบสำหรับเว็บแอปพลิเคชันคำนวณและติดตามค่าดัชนีมวลกาย (BMI) ที่รองรับผู้ใช้งานหลายคน พร้อมระบบรายงานผล (MIS Report) เพื่อดูแนวโน้มสุขภาพย้อนหลัง

### 2. เทคโนโลยีที่ใช้ (Technology Stack)
*   **Frontend Framework:** Next.js (Latest version, App Router)
*   **Language:** TypeScript / JavaScript
*   **Database:** SQLite
*   **ORM (แนะนำ):** Prisma หรือ Drizzle ORM (สำหรับการจัดการ SQLite)
*   **Authentication:** NextAuth.js (หรือ library ที่เทียบเท่า)
*   **Styling:** Tailwind CSS (แนะนำ)

### 3. ขอบเขตของระบบ (System Scope)
ระบบอนุญาตให้ผู้ใช้งานลงทะเบียนและเข้าสู่ระบบเพื่อบันทึกน้ำหนักและส่วนสูงของตนเอง ระบบจะคำนวณค่า BMI และบันทึกประวัติ เพื่อนำมาแสดงผลในรูปแบบรายงานสรุปช่วงเวลาต่างๆ ได้

### 4. ความต้องการของระบบ (Functional Requirements)

#### 4.1 ระบบจัดการผู้ใช้งาน (User Management)
*   **RF-01:** ระบบต้องรองรับผู้ใช้งานได้หลายคน (Multi-user)
*   **RF-02:** ผู้ใช้งานสามารถลงทะเบียน (Register) ได้
*   **RF-03:** ผู้ใช้งานสามารถเข้าสู่ระบบ (Login) และออกจากระบบ (Logout) ได้
*   **RF-04:** ข้อมูลของผู้ใช้งานแต่ละคนต้องเป็นส่วนตัว ไม่ปะปนกับผู้ใช้อื่น
เพิ่มเริ่มต้น forgot password ให้ใช้ username และ password และ default password 

#### 4.2 การบันทึกและคำนวณ BMI (BMI Tracking)
*   **RF-05:** ผู้ใช้งานสามารถบันทึกข้อมูลรายวันประกอบด้วย:
    *   น้ำหนัก (kg)
    *   ส่วนสูง (cm)
    *   วันที่บันทึก (Default เป็นวันปัจจุบัน)
*   **RF-06:** ระบบต้องคำนวณค่า BMI อัตโนมัติจากข้อมูลที่กรอก
    *   สูตร: น้ำหนัก (kg) / [ส่วนสูง (m)]^2
*   **RF-07:** ระบบต้องแปลผลค่า BMI (เช่น ผอม, ปกติ, ท้วม, อ้วน) ตามเกณฑ์มาตรฐาน

#### 4.3 ระบบรายงาน MIS (MIS Reports)
*   **RF-08:** ระบบต้องสามารถแสดงรายงานประวัติค่า BMI และน้ำหนักย้อนหลังได้
*   **RF-09:** ผู้ใช้งานสามารถเลือกดูรายงานตามช่วงเวลาได้:
    *   **รายวัน (Daily):** ดูประวัติละเอียดในแต่ละวัน
    *   **รายสัปดาห์ (Weekly):** ค่าเฉลี่ยหรือแนวโน้มในสัปดาห์นั้น
    *   **รายเดือน (Monthly):** ภาพรวมรายเดือน
    *   **รายปี (Yearly):** ภาพรวมรายปี
*   **RF-10:** การแสดงผลควรมีทั้งรูปแบบตาราง (Table) และกราฟ (Chart) เพื่อให้ดูแนวโน้มได้ง่าย

### 5. ออกแบบฐานข้อมูลเบื้องต้น (Database Schema Design)

#### Table: `User`
| Field | Type | Description |
|-------|------|-------------|
| id | Integer (PK) | รหัสผู้ใช้งาน |
| username | String | ชื่อผู้ใช้ |
| password_hash | String | รหัสผ่าน (เข้ารหัส) |
| created_at | DateTime | วันที่สมัคร |

#### Table: `BMIRecord`
| Field | Type | Description |
|-------|------|-------------|
| id | Integer (PK) | รหัสรายการ |
| user_id | Integer (FK) | อ้างอิงตาราง User |
| weight | Float | น้ำหนัก (kg) |
| height | Float | ส่วนสูง (cm) |
| bmi | Float | ค่า BMI ที่คำนวณได้ |
| record_date | DateTime | วันที่บันทึกข้อมูล |
| created_at | DateTime | วันที่สร้างรายการ |

### 6. ความต้องการที่ไม่ใช่ฟังก์ชันหลัก (Non-Functional Requirements)
*   **Performance:** หน้าเว็บต้องโหลดเร็วและตอบสนองไว (ใช้ประโยชน์จาก Server Components ของ Next.js)
*   **Usability:** หน้าจอต้องรองรับการใช้งานผ่านมือถือ (Responsive Design) เนื่องจากผู้ใช้มักบันทึกข้อมูลผ่านมือถือ
*   **Data Integrity:** ข้อมูลต้องมีความถูกต้อง แม่นยำ และเชื่อมโยงกับผู้ใช้งานที่ถูกต้อง