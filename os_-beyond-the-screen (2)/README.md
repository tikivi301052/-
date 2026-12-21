# OS: BEYOND THE SCREEN

นิทรรศการดิจิทัล 3 มิติแบบโต้ตอบ เพื่อเรียนรู้หลักการทำงานของระบบปฏิบัติการเบื้องหลังทุกการคลิก

> **"Discover the world behind every click."**

## ฟีเจอร์หลัก (V2)

- **7 ฉากนิทรรศการ 3 มิติ** (`01 The Awakening` ถึง `07 The Final Connection`)
- **Exploded View (ฉากที่ 02)**: ถอดแยกชิ้นส่วนเครื่องคอมพิวเตอร์แบบเคลื่อนไหวลื่นไหลและย้อนกลับได้ (กระจกข้าง, เมนบอร์ด, CPU, RAM, GPU, SSD, พัดลมระบายความร้อน และ Power Supply) พร้อมปุ่ม `Reset Assembly` และแถบเลื่อนระยะแยกชิ้น
- **Live Data Flow (ฉากที่ 03)**: แสดงการไหลของคำสั่งและผลลัพธ์ (`USER → APPLICATION → OPERATING SYSTEM → HARDWARE → RESULT`) พร้อมเส้นทางส่งกลับ (`HW → OS → APP → USER`), แสง Highlight วงแหวนที่โหนดปัจจุบัน และปุ่ม `Play Flow` / `Pause` / `Resume` / `Reset`
- **Interactive 3D Component Labels**: ป้ายชื่อ 3 มิติพร้อมเส้นเชื่อมโยง (Leader Lines) ที่เลี่ยงการซ้อนทับกันอัตโนมัติ แสดงเมื่อชี้/เลือก หรือเปิดค้างได้ด้วยปุ่ม `Labels`
- **Cinematic Camera Tour**: การเคลื่อนกล้องแบบโค้ง Smoothstep พร้อมยกมุมอย่างเป็นธรรมชาติ และหยุดทันทีเมื่อผู้ใช้ลากเมาส์หมุนกล้องเอง
- **Presentation Director Panel**: แผงคู่มือสำหรับผู้นำเสนอโดยเฉพาะ (ซ่อนจากมุมมองผู้ชมทั่วไป กดปุ่ม `Director` หรือคีย์ลัด `P`)
- **Quality Settings**: ตั้งค่าเริ่มต้นเป็น `Medium` เพื่อความลื่นไหลบนคอมพิวเตอร์โรงเรียนทั่วไป และปรับเป็น `Low` / `High` ได้ตลอดเวลา
- **Optional Web Audio**: เสียงประกอบสังเคราะห์ในตัว (ปิดไว้เป็นค่าเริ่มต้น)

## การติดตั้งและใช้งานในเครื่อง

```bash
npm install
npm run dev
```

## การตรวจสอบและ Deploy (Vercel Static Site)

โปรเจกต์นี้เป็น **Frontend Static App** ทั้งหมด **ไม่ต้องใช้ Backend, Database, Login หรือ API Key ใด ๆ**

```bash
npm run lint
npm run build
```

- Build Command: `npm run build`
- Output Directory: `dist`

## คีย์ลัดสำหรับผู้นำเสนอ

| ปุ่ม | หน้าที่ |
| :--- | :--- |
| `←` / `→` | ย้อนกลับ / ไปฉากถัดไป |
| `Space` | เล่น / หยุด (หรือเริ่ม Flow ในฉากที่ 03) |
| `E` | เปิด / ปิด Exploded View (ในฉากที่ 02) |
| `L` | เปิด / ปิดป้ายชื่อ 3 มิติ (Labels) |
| `P` | เปิด / ปิด Presentation Director Panel |
| `R` | รีเซ็ตมุมกล้อง |
| `M` | เปิด / ปิดเสียงประกอบ |
| `F` | เต็มหน้าจอ |
| `H` | ซ่อน / แสดงแถบควบคุมด้านล่าง |
| `ESC` | ปิดหน้าต่างรายละเอียดและรีเซ็ตมุมมอง |
