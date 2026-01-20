# TESTING PLAN – BMI Tracking Web Application

เอกสารนี้ระบุแผนการทดสอบ (Test Plan) สำหรับระบบ BMI Tracking Web Application เพื่อให้มั่นใจว่าระบบทำงานถูกต้องตามความต้องการ (SRS) และมีความเสถียรปลอดภัย

---

## 1. วัตถุประสงค์ (Objective)

เพื่อให้ทีมพัฒนาและผู้เกี่ยวข้องเข้าใจขอบเขตการทดสอบ เครื่องมือที่ใช้ และกรณีทดสอบ (Test Cases) ที่ครอบคลุมฟังก์ชันการทำงานหลัก (Functional Requirements) และความต้องการที่ไม่ใช่ฟังก์ชันหลัก (Non-Functional Requirements)

---

## 2. ระดับการทดสอบ (Test Levels)

### 2.1 Unit Testing (การทดสอบหน่วยย่อย)
- **เป้าหมาย:** ทดสอบฟังก์ชันคำนวณและ Logic ภายในที่ไม่เกี่ยวข้องกับ Database หรือ External API
- **ขอบเขต:**
  - ฟังก์ชันคำนวณ BMI (`weight / height^2`)
  - ฟังก์ชันแปลผลเกณฑ์ BMI (ผอม, ปกติ, ท้วม, อ้วน)
  - Helper functions ต่าง ๆ
- **เครื่องมือ:** Jest หรือ Vitest (แนะนำให้ติดตั้งเพิ่มหากต้องการทำ Unit Test อย่างละเอียด)

### 2.2 Integration Testing (การทดสอบการทำงานร่วมกัน)
- **เป้าหมาย:** ทดสอบ Server Actions และ API Routes ว่าทำงานร่วมกับ Database ได้ถูกต้อง
- **ขอบเขต:**
  - `register`, `login`, `resetPassword`, `changePassword` (Auth Actions)
  - `addBMIRecord`, `getBMIRecords` (BMI Actions)
  - `getReportData` (Report Actions)
- **เครื่องมือ:** Playwright API Testing หรือ Jest + Supertest

### 2.3 End-to-End (E2E) Testing (การทดสอบระบบโดยรวม)
- **เป้าหมาย:** ทดสอบ Flow การใช้งานจริงผ่านหน้าเว็บ (UI) เสมือนผู้ใช้งานจริง
- **ขอบเขต:** ครอบคลุม User Journey ตั้งแต่ Register -> Login -> Record BMI -> View History -> View Report -> Logout
- **เครื่องมือ:** **Playwright** (ติดตั้งแล้ว)
- **คำสั่งรันเทส:** `npx playwright test`

### 2.4 User Acceptance Testing (UAT)
- **เป้าหมาย:** ทดสอบโดยผู้ใช้งานจริงเพื่อให้มั่นใจว่าระบบตรงตามความต้องการทางธุรกิจ
- **ขอบเขต:** ทดสอบตาม Checklist ในหัวข้อ Test Scenarios

---

## 3. กรณีการทดสอบ (Test Scenarios)

### 3.1 ระบบจัดการผู้ใช้งาน (User Management)

| ID | Test Case | Expected Result | SRS Ref |
|----|-----------|-----------------|---------|
| **TC-AUTH-01** | ลงทะเบียนด้วย Username ใหม่ | สร้างบัญชีสำเร็จและ Redirect ไปหน้า Login | RF-01, RF-02 |
| **TC-AUTH-02** | ลงทะเบียนซ้ำ (Duplicate Username) | แสดงข้อความแจ้งเตือน "Username already exists" | RF-02 |
| **TC-AUTH-03** | เข้าสู่ระบบ (Login) สำเร็จ | Redirect ไปหน้า Dashboard | RF-03 |
| **TC-AUTH-04** | เข้าสู่ระบบผิดพลาด (Wrong Password) | แสดงข้อความ "Invalid credentials" | RF-03 |
| **TC-AUTH-05** | ลืมรหัสผ่าน (Forgot Password) - มี User | แจ้งว่ารีเซ็ตเป็น Default Password สำเร็จ | RF-05, RF-07 |
| **TC-AUTH-06** | ลืมรหัสผ่าน - ไม่มี User | แจ้งข้อความกลางๆ (เพื่อความปลอดภัย) ไม่ระบุว่าไม่มี User | RF-07 |
| **TC-AUTH-07** | บังคับเปลี่ยนรหัสผ่าน (Force Change) | หลัง Login ด้วย Default Password ต้อง Redirect ไปหน้า Change Password | RF-06 |
| **TC-AUTH-08** | เปลี่ยนรหัสผ่าน (Change Password) | เปลี่ยนรหัสผ่านสำเร็จ และใช้รหัสใหม่ Login ได้ในครั้งหน้า | RF-08 |

### 3.2 การบันทึกและคำนวณ BMI (BMI Tracking)

| ID | Test Case | Expected Result | SRS Ref |
|----|-----------|-----------------|---------|
| **TC-BMI-01** | บันทึก BMI (ข้อมูลครบถ้วน) | บันทึกสำเร็จ, คำนวณ BMI ถูกต้อง, Redirect ไปหน้า History | RF-12, RF-13 |
| **TC-BMI-02** | บันทึก BMI (ค่าน้ำหนัก/ส่วนสูงติดลบ/เป็นศูนย์) | แสดงข้อความ Error ห้ามบันทึก | RF-12 |
| **TC-BMI-03** | ตรวจสอบการแปลผล (Category) | ค่า BMI 20.0 ต้องแปลผลเป็น "ปกติ", 25.0 เป็น "อ้วนระดับ 1" ฯลฯ | RF-14 |
| **TC-BMI-04** | ดูประวัติ (History) | แสดงรายการย้อนหลังเรียงตามวันที่ (ล่าสุดขึ้นก่อน) | RF-15 |

### 3.3 ระบบรายงาน (MIS Reports)

| ID | Test Case | Expected Result | SRS Ref |
|----|-----------|-----------------|---------|
| **TC-REP-01** | ดูรายงานรายวัน (Daily) | แสดงกราฟและข้อมูลย้อนหลัง 30 วัน | RF-16, RF-17 |
| **TC-REP-02** | ดูรายงานรายสัปดาห์/เดือน/ปี | แสดงข้อมูลสรุปตามช่วงเวลาที่เลือกถูกต้อง | RF-17 |
| **TC-REP-03** | ตรวจสอบค่าสรุป (Summary) | แสดงค่า Total, Avg BMI, Avg Weight, Min/Max ถูกต้อง | RF-19 |
| **TC-REP-04** | Export CSV | ดาวน์โหลดไฟล์ .csv และข้อมูลในไฟล์ถูกต้อง | RF-22 |
| **TC-REP-05** | กรณีไม่มีข้อมูล (No Data) | แสดงข้อความแจ้งเตือนว่าไม่มีข้อมูล หรือกราฟว่างเปล่าอย่างเหมาะสม | - |

---

## 4. ความปลอดภัย (Security Testing)

- **SQL Injection:** ทดสอบกรอก `' OR '1'='1` ในช่อง Username/Password (Prisma ORM ป้องกันให้อยู่แล้ว)
- **XSS (Cross-Site Scripting):** ทดสอบกรอก `<script>alert('xss')</script>` ในช่องชื่อหรือหมายเหตุ (Next.js Escaping ป้องกันให้อยู่แล้ว)
- **Authorization Bypass:** พยายามเข้าถึง `/dashboard` โดยไม่ Login ต้องถูก Redirect ไป `/login`
- **IDOR (Insecure Direct Object References):** พยายามดึงข้อมูล Report ของ User ID อื่น (ระบบต้องกรองข้อมูลด้วย `session.user.id` เสมอ)

---

## 5. การทดสอบอัตโนมัติ (Automated Testing Status)

ปัจจุบันได้มีการติดตั้งและเขียน Test Script ด้วย **Playwright** ครอบคลุมกรณีทดสอบหลักและกรณีผิดพลาด (Negative Scenarios):

**1. Main Flow (`tests/bmi-e2e.spec.ts`):**
- [x] User Registration
- [x] User Login
- [x] Record BMI
- [x] Verify History
- [x] Verify MIS Report

**2. Advanced Auth Flow (`tests/auth-advanced.spec.ts`):**
- [x] Forgot Password
- [x] Login with Default Password
- [x] Force Change Password

**3. Negative Scenarios & Validation (`tests/negative-scenarios.spec.ts`):**
- [x] Duplicate Registration (TC-AUTH-02)
- [x] Login with Wrong Password (TC-AUTH-04)
- [x] BMI Invalid Input (TC-BMI-02)

**4. Layout & Navigation (`tests/layout.spec.ts`):**
- [x] Guest View (Header, Footer, Navigation)
- [x] Authenticated View (User Info, Logout)
- [x] Navigation Links

**5. Focused UI Tests (`tests/focus-login-record.spec.ts`):**
- [x] Login & Record BMI (Designed for UI Mode testing)

### วิธีการรันเทส
```bash
# รันเทสทั้งหมดแบบ Headless
npx playwright test

# รันเทสแบบเห็นหน้าจอ Browser (UI Mode)
npx playwright test --ui

# ดูรายงานผลการเทส
npx playwright show-report
```

---

## 6. สิ่งที่ต้องทำต่อ (Action Items)

- [x] เพิ่ม Test Case สำหรับกรณี Forgot Password ใน Playwright (Completed)
- [x] เพิ่ม Test Case สำหรับกรณี Validation Error (Completed)
- [ ] ทดสอบ Performance (Load Testing) หากมีผู้ใช้งานจำนวนมาก (Optional)
