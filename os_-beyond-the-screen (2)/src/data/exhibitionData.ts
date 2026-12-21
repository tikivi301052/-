export type SceneId = 1 | 2 | 3 | 4 | 5 | 6 | 7;
export type QualityLevel = 'low' | 'medium' | 'high';
export type ViewMode = 'explore' | 'presentation';

export interface CameraPreset {
  position: [number, number, number];
  target: [number, number, number];
}

export interface InteractiveNodeInfo {
  id: string;
  sceneId: SceneId;
  category: string;
  title: string;
  subtitle: string;
  summary: string;
  points: string[];
  note?: string;
  directionLabel?: string;
  accent: 'cyan' | 'blue' | 'violet';
  cameraFocus: CameraPreset;
}

export interface FlowStep {
  stepNumber: number;
  nodeId: string;
  label: string;
  thaiLabel: string;
  summary: string;
  direction: 'forward' | 'return';
  accent: 'cyan' | 'blue' | 'violet';
}

export interface PresenterNotes {
  cue: string;
  script: string;
  demoTip: string;
}

export interface SceneMeta {
  id: SceneId;
  code: string;
  englishTitle: string;
  thaiTitle: string;
  shortLabel: string;
  tagline: string;
  presenterCue: string;
  presenterNotes: PresenterNotes;
  defaultCamera: CameraPreset;
}

export const EXPLODED_VIEW_CAMERA: CameraPreset = {
  position: [0.35, 3.05, 5.2],
  target: [1.85, 1.55, -0.1],
};

export const SCENES: SceneMeta[] = [
  {
    id: 1,
    code: '01',
    englishTitle: 'THE AWAKENING',
    thaiTitle: 'โลกเบื้องหลังทุกการคลิก',
    shortLabel: 'Awakening',
    tagline: 'Discover the world behind every click.',
    presenterCue: 'เริ่มต้นด้วยการชวนผู้ชมตั้งคำถามว่า เบื้องหลังการคลิกเพียงหนึ่งครั้งมีระบบอะไรทำงานอยู่',
    presenterNotes: {
      cue: 'เปิดเรื่อง · ~30 วินาที',
      script: 'ทุกครั้งที่เราคลิกเมาส์หรือกดคีย์บอร์ด มีระบบที่มองไม่เห็นทำงานอยู่เบื้องหลัง วันนี้เราจะพาเข้าไปสำรวจโลกของระบบปฏิบัติการกันครับ',
      demoTip: 'ปล่อยให้กล้องลอยเบา ๆ แล้วกดปุ่ม ENTER EXPERIENCE เพื่อเปิดฉากถัดไป',
    },
    defaultCamera: { position: [0, 3.6, 13.4], target: [0, -0.35, 0] },
  },
  {
    id: 2,
    code: '02',
    englishTitle: 'UNDERSTANDING THE OS',
    thaiTitle: 'ระบบปฏิบัติการคืออะไร?',
    shortLabel: 'What is OS',
    tagline: 'ซอฟต์แวร์ระบบที่จัดการทรัพยากร ควบคุมฮาร์ดแวร์ และเป็นตัวกลางให้โปรแกรมทำงานได้',
    presenterCue: 'คลิกที่ CPU, Keyboard, Monitor หรือ OS Core และทดลองเปิด Exploded View เพื่อดูชิ้นส่วนภายใน',
    presenterNotes: {
      cue: 'นิยาม & ฮาร์ดแวร์ · ~1.5 นาที',
      script: 'ระบบปฏิบัติการ (OS) ทำหน้าที่เป็นตัวกลางระหว่างผู้ใช้ โปรแกรม และฮาร์ดแวร์ ลองดูชิ้นส่วนภายในตัวเครื่องผ่าน Exploded View เพื่อเห็นว่า OS ต้องควบคุมอุปกรณ์อะไรบ้าง',
      demoTip: 'กดปุ่ม Exploded View (E) และ Labels (L) เพื่อแยกเคสคอมพิวเตอร์โชว์ CPU, RAM, GPU, SSD, Motherboard และ PSU',
    },
    defaultCamera: { position: [4.8, 3.6, 8.6], target: [0, 1.35, 0] },
  },
  {
    id: 3,
    code: '03',
    englishTitle: 'INSIDE THE SYSTEM',
    thaiTitle: 'หลักการทำงานของระบบปฏิบัติการ',
    shortLabel: 'System Flow',
    tagline: 'ติดตามการไหลของคำสั่งและผลลัพธ์ ตั้งแต่ผู้ใช้ โปรแกรม ระบบปฏิบัติการ ไปจนถึงฮาร์ดแวร์',
    presenterCue: 'กด Play Flow เพื่อแสดงลำดับขั้นตอนอัตโนมัติ User → Application → OS → Hardware → Result หรือกด Pause เพื่ออธิบายทีละขั้น',
    presenterNotes: {
      cue: 'หัวใจหลัก · ~2 นาที',
      script: 'เมื่อผู้ใช้สั่งงาน คำสั่งจะเดินทางจาก User ไปยัง Application ส่งต่อให้ OS จัดการทรัพยากร แล้วสั่งงาน Hardware เมื่อเสร็จแล้วผลลัพธ์จะส่งย้อนกลับผ่าน OS และโปรแกรมกลับมาแสดงให้ผู้ใช้เห็น',
      demoTip: 'กด PLAY FLOW (Space) แล้วใช้ปุ่ม Pause/Resume เพื่อหยุดอธิบายเส้นทางขาไป (Request) และขากลับ (Response)',
    },
    defaultCamera: { position: [0, 4.9, 13.8], target: [0, 1.25, 0] },
  },
  {
    id: 4,
    code: '04',
    englishTitle: 'SYSTEM SHOWCASE',
    thaiTitle: 'ตัวอย่างระบบปฏิบัติการ',
    shortLabel: 'Showcase',
    tagline: 'เปรียบเทียบวิวัฒนาการของระบบปฏิบัติการ 3 ยุค โดยแยกแนวคิด User และ Tasking อย่างถูกต้อง',
    presenterCue: 'คลิกชมแต่ละโซน (MS-DOS, Windows, macOS) หรือกด Camera Tour เพื่อพากล้องชมครบทั้ง 3 เครื่อง',
    presenterNotes: {
      cue: 'เปรียบเทียบ 3 ยุค · ~1.5 นาที',
      script: 'MS-DOS เป็นตัวอย่าง Single-user และ Single-tasking แบบดั้งเดิม ส่วน Windows และ macOS ในคอมพิวเตอร์ส่วนบุคคลปัจจุบันรองรับหลายบัญชีผู้ใช้และการทำงานหลายโปรแกรมพร้อมกัน (Multitasking)',
      demoTip: 'กดปุ่ม Camera Tour หรือคลิกเลือกทีละโซน และเปิดปุ่ม “แยกแนวคิด User / Tasking” หากมีคำถามเพิ่มเติม',
    },
    defaultCamera: { position: [0, 3.6, 13.6], target: [0, 1.2, 0] },
  },
  {
    id: 5,
    code: '05',
    englishTitle: 'ADVANTAGES & LIMITATIONS',
    thaiTitle: 'ข้อดีและข้อจำกัด',
    shortLabel: 'Pros & Cons',
    tagline: 'พิจารณาจุดเด่นและข้อจำกัดของแนวคิด Single-user OS อย่างสมดุลและถูกต้องตามหลักวิชาการ',
    presenterCue: 'คลิกฝั่งซ้ายเพื่ออธิบายข้อดี และฝั่งขวาเพื่ออธิบายข้อจำกัด พร้อมเน้นย้ำเรื่องสิทธิ์และความปลอดภัยขึ้นกับแต่ละรุ่นของ OS',
    presenterNotes: {
      cue: 'วิเคราะห์อย่างสมดุล · ~1 นาที',
      script: 'ข้อดีคือจัดการทรัพยากรสำหรับผู้ใช้คนเดียวได้ตรงไปตรงมา ส่วนข้อจำกัดคือไม่ได้ออกแบบมาเพื่อรองรับผู้ใช้จำนวนมากพร้อมกันแบบเซิร์ฟเวอร์ โดยระดับความปลอดภัยและสิทธิ์ขึ้นอยู่กับแต่ละรุ่นของ OS',
      demoTip: 'คลิกเสาฝั่งซ้าย (Advantages) และเสาฝั่งขวา (Limitations) สลับกันให้ผู้ชมเห็นภาพเปรียบเทียบ',
    },
    defaultCamera: { position: [0, 3.5, 11.4], target: [0, 1.9, 0] },
  },
  {
    id: 6,
    code: '06',
    englishTitle: 'REAL WORLD APPLICATIONS',
    thaiTitle: 'เหมาะกับการใช้งานประเภทใด?',
    shortLabel: 'Applications',
    tagline: 'ตัวอย่างการนำคอมพิวเตอร์และระบบปฏิบัติการส่วนบุคคลไปใช้งานจริงในชีวิตประจำวัน',
    presenterCue: 'คลิกเลือกอุปกรณ์ในห้องทำงานดิจิทัลแต่ละมุม เพื่ออธิบายกลุ่มงานทั้ง 5 ประเภทอย่างกระชับ',
    presenterNotes: {
      cue: 'การใช้งานจริง · ~45 วินาที',
      script: 'คอมพิวเตอร์ส่วนบุคคลตอบโจทย์ตั้งแต่งานเอกสารสำนักงาน การเรียนออนไลน์ อินเทอร์เน็ตทั่วไป ไปจนถึงงานกราฟิกและความบันเทิงภายในบ้าน',
      demoTip: 'คลิกที่โต๊ะสำนักงาน แล็ปท็อปนักเรียน หรือพีซีสายครีเอทีฟเพื่อให้กล้องเคลื่อนเข้าไปดูหน้าจอจริง',
    },
    defaultCamera: { position: [0.4, 5.2, 12.2], target: [0, 1.1, -0.4] },
  },
  {
    id: 7,
    code: '07',
    englishTitle: 'THE FINAL CONNECTION',
    thaiTitle: 'บทสรุปแห่งการเชื่อมต่อ',
    shortLabel: 'Conclusion',
    tagline: 'Every Click Has a Story Behind It.',
    presenterCue: 'สรุปความสำคัญของระบบปฏิบัติการที่ทำงานอยู่เบื้องหลังทุกคลิก และกล่าวขอบคุณผู้ชม',
    presenterNotes: {
      cue: 'ปิดท้ายการนำเสนอ · ~30 วินาที',
      script: 'แม้ว่าระบบปฏิบัติการจะซ่อนอยู่เบื้องหลังหน้าจอ แต่มันคือตัวกลางสำคัญที่ทำให้อุปกรณ์ทุกชิ้นทำงานประสานกันได้อย่างมีประสิทธิภาพ ขอบคุณที่รับชมครับ',
      demoTip: 'กดปุ่ม F เพื่อเต็มหน้าจอระหว่างสรุปจบ และใช้ปุ่มเริ่มใหม่หากต้องการนำเสนอรอบถัดไป',
    },
    defaultCamera: { position: [0, 4.9, 16.5], target: [0, 0.25, 0] },
  },
];

export const SCENE2_COMPARISON = [
  {
    title: 'Single-user OS',
    thaiTitle: 'ระบบปฏิบัติการสำหรับผู้ใช้คนเดียว',
    summary:
      'รูปแบบการจำแนกแบบดั้งเดิมที่ออกแบบให้มีผู้ใช้โต้ตอบกับระบบได้หนึ่งคนในช่วงเวลาหนึ่ง เช่น MS-DOS',
    clarification:
      'หมายเหตุสำคัญ: Single-user ไม่ได้หมายความว่าคอมพิวเตอร์จะมีบัญชีผู้ใช้ได้เพียงบัญชีเดียว ระบบสมัยใหม่รองรับหลายบัญชีได้',
    accent: 'cyan' as const,
  },
  {
    title: 'Multi-user OS',
    thaiTitle: 'ระบบปฏิบัติการสำหรับผู้ใช้หลายคน',
    summary:
      'ออกแบบให้รองรับผู้ใช้หลายคนเข้าใช้งานระบบพร้อมกัน โดยมีการจัดการทรัพยากร สิทธิ์ และการเข้าถึงร่วมกัน',
    clarification:
      'พบได้ในระบบเซิร์ฟเวอร์ (Server), UNIX / Linux แบบหลายเซสชัน หรือเมนเฟรม (Mainframe) ที่แบ่งปัน CPU และหน่วยความจำ',
    accent: 'violet' as const,
  },
];

export const SCENE3_FLOW_STEPS: FlowStep[] = [
  {
    stepNumber: 1,
    nodeId: 'flow-user',
    label: 'USER',
    thaiLabel: 'ผู้ใช้สั่งงาน',
    summary: 'ผู้ใช้ส่งคำสั่ง (Request) เข้าสู่ระบบผ่าน Keyboard, Mouse หรือ Touchscreen',
    direction: 'forward',
    accent: 'cyan',
  },
  {
    stepNumber: 2,
    nodeId: 'flow-app',
    label: 'APPLICATION',
    thaiLabel: 'โปรแกรมประยุกต์',
    summary: 'โปรแกรมรับคำสั่งแล้วส่งคำร้องขอ (System Call) ต่อไปยังระบบปฏิบัติการ',
    direction: 'forward',
    accent: 'blue',
  },
  {
    stepNumber: 3,
    nodeId: 'flow-os',
    label: 'OPERATING SYSTEM',
    thaiLabel: 'ระบบปฏิบัติการ',
    summary: 'จัดการคำสั่ง หน่วยความจำ คิวการทำงาน และสื่อสารกับฮาร์ดแวร์ผ่านไดรเวอร์',
    direction: 'forward',
    accent: 'violet',
  },
  {
    stepNumber: 4,
    nodeId: 'flow-hardware',
    label: 'HARDWARE',
    thaiLabel: 'ฮาร์ดแวร์ประมวลผล',
    summary: 'CPU, RAM, Storage และอุปกรณ์ต่อพ่วงประมวลผลจริงตามคำสั่งที่ได้รับ',
    direction: 'forward',
    accent: 'blue',
  },
  {
    stepNumber: 5,
    nodeId: 'flow-result',
    label: 'RESULT',
    thaiLabel: 'ส่งผลลัพธ์กลับ (Response)',
    summary: 'ผลลัพธ์เดินทางย้อนกลับผ่าน OS → Application → หน้าจอให้ผู้ใช้มองเห็น',
    direction: 'return',
    accent: 'cyan',
  },
];

export const SCENE4_CONCEPTS = [
  {
    term: 'Single-user',
    desc: 'รองรับผู้ใช้โต้ตอบได้ 1 คนในเวลาเดียวกันตามรูปแบบดั้งเดิม',
  },
  {
    term: 'Multi-user',
    desc: 'รองรับผู้ใช้หลายคนเข้าใช้พร้อมกันและแบ่งปันทรัพยากรระบบ',
  },
  {
    term: 'Single-tasking',
    desc: 'ทำงานหลักได้ทีละ 1 งานต่อช่วงเวลา (เช่น MS-DOS ยุคแรก)',
  },
  {
    term: 'Multitasking',
    desc: 'จัดการให้เปิดและสลับทำงานหลายโปรแกรมพร้อมกันได้อย่างราบรื่น',
  },
];

export const SCENE4_TOUR_ORDER = ['zone-dos', 'zone-windows', 'zone-macos'] as const;

export const INTERACTIVE_NODES: Record<string, InteractiveNodeInfo> = {
  // SCENE 02 — UNDERSTANDING THE OS
  's2-cpu': {
    id: 's2-cpu',
    sceneId: 2,
    category: 'Processing Unit',
    title: 'ตัวเครื่องคอมพิวเตอร์ (PC Tower)',
    subtitle: 'CPU · RAM · GPU · SSD · Motherboard',
    summary:
      'ศูนย์รวมฮาร์ดแวร์หลักที่ระบบปฏิบัติการควบคุมและจัดสรรทรัพยากร ลองกด Exploded View เพื่อดูชิ้นส่วนภายในแต่ละชิ้น',
    points: [
      'ทำงานร่วมกันระหว่าง CPU, RAM, GPU และ Storage',
      'ระบบปฏิบัติการช่วยแบ่งเวลาการทำงานของฮาร์ดแวร์ให้ทุกโปรแกรมอย่างเหมาะสม',
    ],
    accent: 'cyan',
    cameraFocus: { position: [4.2, 2.35, 3.8], target: [2.15, 1.35, -0.35] },
  },
  's2-part-cpu': {
    id: 's2-part-cpu',
    sceneId: 2,
    category: 'Internal Component · Processing',
    title: 'CPU & Cooler',
    subtitle: 'Central Processing Unit',
    summary:
      'หน่วยประมวลผลกลางและชุดระบายความร้อน ทำหน้าที่คำนวณและดำเนินการตามชุดคำสั่งที่ระบบปฏิบัติการจัดคิวมาให้',
    points: [
      'ชุดระบายความร้อนช่วยควบคุมอุณหภูมิขณะประมวลผลหนัก',
      'OS ใช้ Scheduler จัดสรรเวลา CPU ให้แต่ละโปรเซส',
    ],
    accent: 'cyan',
    cameraFocus: { position: [-0.25, 2.5, 3.2], target: [1.55, 1.98, -0.25] },
  },
  's2-part-ram': {
    id: 's2-part-ram',
    sceneId: 2,
    category: 'Internal Component · Memory',
    title: 'RAM',
    subtitle: 'Random Access Memory',
    summary:
      'หน่วยความจำหลักแบบชั่วคราว เก็บข้อมูลและโปรแกรมที่กำลังเปิดใช้งาน เพื่อให้ CPU เรียกใช้ได้อย่างรวดเร็ว',
    points: [
      'ข้อมูลจะหายไปเมื่อปิดเครื่องคอมพิวเตอร์',
      'OS จัดการพื้นที่ RAM ด้วยระบบจัดการหน่วยความจำ (Memory Management)',
    ],
    accent: 'violet',
    cameraFocus: { position: [-0.15, 2.55, 3.35], target: [1.3, 1.98, 0.25] },
  },
  's2-part-gpu': {
    id: 's2-part-gpu',
    sceneId: 2,
    category: 'Internal Component · Graphics',
    title: 'GPU',
    subtitle: 'Graphics Processing Unit',
    summary:
      'หน่วยประมวลผลกราฟิกที่ช่วยเรนเดอร์ภาพ 3 มิติ วิดีโอ และส่วนติดต่อผู้ใช้แบบกราฟิกให้แสดงผลบนหน้าจอได้ลื่นไหล',
    points: [
      'ทำงานร่วมกับ OS ผ่าน Graphics Driver',
      'รองรับการประมวลผลภาพและงานคำนวณแบบขนาน',
    ],
    accent: 'violet',
    cameraFocus: { position: [-0.35, 1.95, 3.4], target: [1.0, 1.48, 0.25] },
  },
  's2-part-ssd': {
    id: 's2-part-ssd',
    sceneId: 2,
    category: 'Internal Component · Storage',
    title: 'SSD (NVMe)',
    subtitle: 'Solid State Drive',
    summary:
      'อุปกรณ์จัดเก็บข้อมูลถาวรความเร็วสูง ใช้เก็บระบบปฏิบัติการ โปรแกรม และไฟล์ของผู้ใช้งาน',
    points: [
      'ข้อมูลยังคงอยู่แม้ปิดเครื่องคอมพิวเตอร์',
      'OS ใช้ระบบไฟล์ (File System) ในการจัดระเบียบข้อมูลบน SSD',
    ],
    accent: 'blue',
    cameraFocus: { position: [0.15, 2.0, 3.55], target: [1.55, 1.55, 0.35] },
  },
  's2-part-mobo': {
    id: 's2-part-mobo',
    sceneId: 2,
    category: 'Internal Component · Mainboard',
    title: 'Motherboard',
    subtitle: 'แผงวงจรหลัก',
    summary:
      'แผงวงจรหลักที่เชื่อมต่อ CPU, RAM, GPU, SSD และพอร์ตต่าง ๆ ให้สามารถรับส่งสัญญาณและพลังงานร่วมกันได้',
    points: [
      'มีบัสข้อมูล (Data Bus) และชิปเซ็ตควบคุมการเชื่อมต่อ',
      'เป็นโครงสร้างหลักที่รวมฮาร์ดแวร์ภายในเคสทั้งหมดเข้าด้วยกัน',
    ],
    accent: 'cyan',
    cameraFocus: { position: [0.25, 2.45, 4.15], target: [1.95, 1.75, -0.25] },
  },
  's2-part-fan': {
    id: 's2-part-fan',
    sceneId: 2,
    category: 'Internal Component · Thermal',
    title: 'Cooling Fan',
    subtitle: 'พัดลมระบายความร้อน',
    summary:
      'นำลมเย็นเข้าสู่ตัวเครื่องและระบายความร้อนออกจากฮาร์ดแวร์ เพื่อรักษาเสถียรภาพและอายุการใช้งานของอุปกรณ์',
    points: [
      'พัดลมด้านหน้าดูดลมเข้า ส่วนพัดลมด้านหลังระบายลมร้อนออก',
      'รอบพัดลมสามารถปรับอัตโนมัติตามอุณหภูมิของ CPU และ GPU',
    ],
    accent: 'blue',
    cameraFocus: { position: [0.75, 2.35, 4.4], target: [2.2, 1.85, 1.05] },
  },
  's2-part-psu': {
    id: 's2-part-psu',
    sceneId: 2,
    category: 'Internal Component · Power',
    title: 'Power Supply (PSU)',
    subtitle: 'หน่วยจ่ายพลังงานไฟฟ้า',
    summary:
      'แปลงไฟฟ้ากระแสสลับ (AC) จากปลั๊กไฟให้เป็นไฟฟ้ากระแสตรง (DC) แรงดันคงที่ เพื่อจ่ายให้ชิ้นส่วนทุกชิ้นในเครื่อง',
    points: [
      'จ่ายไฟไปยังเมนบอร์ด, CPU, GPU และอุปกรณ์จัดเก็บข้อมูล',
      'มีวงจรป้องกันไฟกระชากและการจ่ายไฟเกินกำลัง',
    ],
    accent: 'cyan',
    cameraFocus: { position: [-0.25, 1.55, 3.3], target: [1.55, 0.9, -0.45] },
  },
  's2-keyboard': {
    id: 's2-keyboard',
    sceneId: 2,
    category: 'Input Device',
    title: 'Keyboard',
    subtitle: 'อุปกรณ์นำเข้าข้อมูล',
    summary:
      'เปลี่ยนการกดปุ่มของผู้ใช้ให้เป็นสัญญาณดิจิทัล แล้วส่งผ่านระบบปฏิบัติการไปยังโปรแกรมที่กำลังใช้งานอยู่',
    points: [
      'รองรับทั้งการพิมพ์ข้อความ คำสั่งลัด และควบคุมการทำงาน',
      'ระบบปฏิบัติการใช้ไดรเวอร์ (Driver) ช่วยตีความสัญญาณจากแป้นพิมพ์',
    ],
    accent: 'blue',
    cameraFocus: { position: [0.3, 2.1, 4.4], target: [-0.2, 0.55, 1.35] },
  },
  's2-mouse': {
    id: 's2-mouse',
    sceneId: 2,
    category: 'Input Device',
    title: 'Mouse',
    subtitle: 'อุปกรณ์ชี้ตำแหน่งและคลิก',
    summary:
      'ตรวจจับการเคลื่อนไหวและการคลิก เพื่อแปลงเป็นพิกัดเคอร์เซอร์บนหน้าจอสำหรับสั่งงานแบบโต้ตอบ',
    points: [
      'ช่วยให้การเลือกเมนู เปิดโปรแกรม และลากวางทำได้สะดวก',
      'ทุกการคลิกถูกส่งเป็นเหตุการณ์ (Event) ให้ระบบปฏิบัติการจัดการต่อ',
    ],
    accent: 'blue',
    cameraFocus: { position: [2.1, 1.85, 4.2], target: [1.05, 0.45, 1.35] },
  },
  's2-monitor': {
    id: 's2-monitor',
    sceneId: 2,
    category: 'Output Device',
    title: 'Monitor',
    subtitle: 'อุปกรณ์แสดงผล',
    summary:
      'แสดงผลลัพธ์จากการประมวลผลในรูปแบบข้อความ รูปภาพ หน้าต่างโปรแกรม และภาพเคลื่อนไหวให้ผู้ใช้เข้าใจได้ทันที',
    points: [
      'รับสัญญาณภาพจากระบบแสดงผลและหน่วยประมวลผลกราฟิก (GPU)',
      'ช่วยให้ผู้ใช้เห็นผลของการสั่งงานและโต้ตอบกลับกับระบบได้ต่อเนื่อง',
    ],
    accent: 'cyan',
    cameraFocus: { position: [-1.1, 2.55, 4.7], target: [-0.25, 1.75, -0.45] },
  },
  's2-os-core': {
    id: 's2-os-core',
    sceneId: 2,
    category: 'System Software',
    title: 'Operating System Core',
    subtitle: 'แกนกลางระบบปฏิบัติการ',
    summary:
      'ตัวกลางสำคัญที่เชื่อมต่อระหว่างผู้ใช้ โปรแกรมประยุกต์ และฮาร์ดแวร์ พร้อมจัดสรรทรัพยากรคอมพิวเตอร์อย่างมีระเบียบ',
    points: [
      'ควบคุม CPU, หน่วยความจำ (RAM), ไฟล์ และอุปกรณ์ต่อพ่วง',
      'ลดความซับซ้อน เพื่อให้โปรแกรมไม่ต้องสั่งงานฮาร์ดแวร์โดยตรง',
    ],
    note: 'Single-user OS คือรูปแบบดั้งเดิมที่รองรับการโต้ตอบจากผู้ใช้ 1 คนในช่วงเวลาหนึ่ง ซึ่งต่างจาก Multi-user OS ที่รองรับหลายคนพร้อมกัน',
    accent: 'violet',
    cameraFocus: { position: [-3.9, 3.05, 4.4], target: [-2.2, 1.95, 0.15] },
  },

  // SCENE 03 — INSIDE THE SYSTEM
  'flow-user': {
    id: 'flow-user',
    sceneId: 3,
    category: 'Step 01 · Input Origin',
    title: 'USER',
    subtitle: 'ผู้ใช้สั่งงาน',
    summary:
      'ผู้ใช้เป็นผู้เริ่มต้นคำสั่งผ่านอุปกรณ์นำเข้าข้อมูล เช่น Keyboard, Mouse หรือ Touchscreen',
    points: [
      'ตัวอย่าง: คลิกเปิดเอกสาร พิมพ์ข้อความ หรือกดบันทึกไฟล์',
      'สัญญาณการกระทำจะถูกส่งต่อไปยังโปรแกรมประยุกต์ที่กำลังโฟกัส',
    ],
    directionLabel: 'Request: USER → APPLICATION',
    accent: 'cyan',
    cameraFocus: { position: [-5.8, 2.9, 5.8], target: [-4.65, 1.15, 0.6] },
  },
  'flow-app': {
    id: 'flow-app',
    sceneId: 3,
    category: 'Step 02 · Software Layer',
    title: 'APPLICATION',
    subtitle: 'โปรแกรมประยุกต์',
    summary:
      'โปรแกรมประยุกต์รับคำสั่งจากผู้ใช้และแปลงเป็นคำร้องขอที่ส่งไปยังระบบปฏิบัติการผ่านกลไกของระบบ (System Calls)',
    points: [
      'ตัวอย่าง: โปรแกรมเอกสาร เบราว์เซอร์ หรือโปรแกรมแต่งภาพ',
      'โปรแกรมไม่ได้เข้าถึงฮาร์ดแวร์โดยตรง แต่ขอใช้งานผ่าน OS',
    ],
    directionLabel: 'Request: APPLICATION → OS  |  Response: OS → APPLICATION',
    accent: 'blue',
    cameraFocus: { position: [-2.4, 3.15, 5.8], target: [-1.55, 1.5, -0.5] },
  },
  'flow-os': {
    id: 'flow-os',
    sceneId: 3,
    category: 'Step 03 · Coordination Core',
    title: 'OPERATING SYSTEM',
    subtitle: 'ระบบปฏิบัติการ',
    summary:
      'ระบบปฏิบัติการตรวจสอบคำสั่ง จัดการทรัพยากร (CPU, RAM, Storage) และประสานการทำงานระหว่างโปรแกรมกับฮาร์ดแวร์',
    points: [
      'จัดคิวงาน (Scheduling) และจัดการหน่วยความจำ (Memory Management)',
      'ใช้ Device Driver แปลงคำสั่งให้เหมาะกับฮาร์ดแวร์แต่ละชิ้น',
    ],
    directionLabel: 'Request: OS → HARDWARE  |  Response: HARDWARE → OS',
    accent: 'violet',
    cameraFocus: { position: [1.5, 3.35, 6.2], target: [1.55, 1.65, -0.5] },
  },
  'flow-hardware': {
    id: 'flow-hardware',
    sceneId: 3,
    category: 'Step 04 · Execution Layer',
    title: 'HARDWARE',
    subtitle: 'ฮาร์ดแวร์ประมวลผล',
    summary:
      'CPU, RAM, Storage และอุปกรณ์อื่น ๆ ดำเนินการตามคำสั่งที่ระบบปฏิบัติการส่งมาให้ แล้วคืนค่าผลลัพธ์กลับขึ้นไป',
    points: [
      'CPU ประมวลผลคำสั่ง และ RAM เก็บข้อมูลที่กำลังใช้งานชั่วคราว',
      'Storage (SSD/HDD) อ่านและบันทึกไฟล์ถาวรตามที่ระบบร้องขอ',
    ],
    directionLabel: 'Response: HARDWARE → OS → APPLICATION → USER',
    accent: 'blue',
    cameraFocus: { position: [5.9, 3.25, 5.6], target: [4.65, 1.15, 0.6] },
  },

  // SCENE 04 — SYSTEM SHOWCASE
  'zone-dos': {
    id: 'zone-dos',
    sceneId: 4,
    category: 'Zone A · Command Line Era',
    title: 'MS-DOS',
    subtitle: 'Single-user · Single-tasking (Traditional)',
    summary:
      'ตัวอย่างระบบปฏิบัติการแบบดั้งเดิมสำหรับผู้ใช้คนเดียว เน้นการทำงานแบบ Single-tasking ผ่านหน้าจอ Command Line',
    points: [
      'ผู้ใช้สั่งงานด้วยการพิมพ์คำสั่งข้อความ เช่น DIR, COPY, CD',
      'ไม่มีหน้าต่างกราฟิกซ้อนหลายโปรแกรมเหมือนระบบปฏิบัติการสมัยใหม่',
      'เหมาะสำหรับการเรียนรู้พื้นฐานโครงสร้างระบบปฏิบัติการยุคแรก',
    ],
    note: 'การจำแนก: Single-user OS + Single-tasking (แบบดั้งเดิม)',
    accent: 'cyan',
    cameraFocus: { position: [-4.95, 2.35, 5.1], target: [-4.75, 1.15, 0] },
  },
  'zone-windows': {
    id: 'zone-windows',
    sceneId: 4,
    category: 'Zone B · Modern Desktop OS',
    title: 'Windows',
    subtitle: 'Personal OS · Multi-account · Multitasking',
    summary:
      'ระบบปฏิบัติการสำหรับคอมพิวเตอร์ส่วนบุคคลที่รองรับหลายบัญชีผู้ใช้ และการทำงานหลายโปรแกรมพร้อมกัน (Multitasking)',
    points: [
      'มีส่วนติดต่อผู้ใช้แบบกราฟิก (GUI) พร้อมหน้าต่างและแถบงาน',
      'รองรับการสลับบัญชีผู้ใช้ การกำหนดสิทธิ์ไฟล์ และงานเบื้องหลัง',
      'เหมาะกับงานสำนักงาน การเรียน เกม และซอฟต์แวร์หลากหลาย',
    ],
    note: 'ข้อควรระวัง: Windows ไม่ใช่ระบบที่มีบัญชีผู้ใช้ได้เพียงบัญชีเดียว แต่รองรับหลายบัญชีผู้ใช้และการทำงานหลายงานพร้อมกัน',
    accent: 'blue',
    cameraFocus: { position: [0.15, 2.45, 5.3], target: [0, 1.25, 0] },
  },
  'zone-macos': {
    id: 'zone-macos',
    sceneId: 4,
    category: 'Zone C · Integrated Desktop OS',
    title: 'macOS',
    subtitle: 'Mac OS · Multi-account · Multitasking',
    summary:
      'ระบบปฏิบัติการสำหรับคอมพิวเตอร์ Mac ที่พัฒนาบนฐาน UNIX รองรับหลายบัญชีผู้ใช้และการทำงานหลายโปรแกรมพร้อมกัน',
    points: [
      'ออกแบบให้ผสานกับฮาร์ดแวร์ Mac อย่างลงตัวและเน้นการใช้งานที่ลื่นไหล',
      'รองรับหลายบัญชีผู้ใช้ ระบบสิทธิ์การเข้าถึง และ Multitasking เต็มรูปแบบ',
      'นิยมใช้ในงานออกแบบ กราฟิก ตัดต่อวิดีโอ และพัฒนาซอฟต์แวร์',
    ],
    note: 'ข้อควรระวัง: macOS ไม่ใช่ระบบที่มีบัญชีผู้ใช้ได้เพียงคนเดียว และแยกจากแนวคิด Single-tasking อย่างชัดเจน',
    accent: 'violet',
    cameraFocus: { position: [4.95, 2.45, 5.1], target: [4.75, 1.25, 0] },
  },

  // SCENE 05 — ADVANTAGES & LIMITATIONS
  'side-advantages': {
    id: 'side-advantages',
    sceneId: 5,
    category: 'Left Monolith · Strengths',
    title: 'ข้อดี (Advantages)',
    subtitle: 'เหมาะกับการใช้งานส่วนบุคคล',
    summary:
      'ระบบปฏิบัติการที่ออกแบบตามแนวคิดสำหรับผู้ใช้คนเดียวมีจุดเด่นด้านความชัดเจนในการจัดการทรัพยากรและประสบการณ์ส่วนตัว',
    points: [
      'โครงสร้างและการจัดการเหมาะกับการใช้งานส่วนบุคคล',
      'ผู้ใช้สามารถควบคุมสภาพแวดล้อมการทำงานของตนได้โดยตรง',
      'เหมาะกับคอมพิวเตอร์ส่วนบุคคลและงานทั่วไปที่ไม่ต้องแชร์ระบบพร้อมกันจำนวนมาก',
    ],
    accent: 'cyan',
    cameraFocus: { position: [-4.6, 2.9, 6.9], target: [-3.1, 1.9, 0] },
  },
  'side-limitations': {
    id: 'side-limitations',
    sceneId: 5,
    category: 'Right Monolith · Constraints',
    title: 'ข้อจำกัด (Limitations)',
    subtitle: 'ข้อจำกัดด้านการใช้งานร่วมกันจำนวนมาก',
    summary:
      'ระบบแบบ Single-user ดั้งเดิมไม่ได้ถูกออกแบบมาให้รองรับผู้ใช้หลายคนเข้าใช้งานระบบพร้อมกันในลักษณะ Multi-user เต็มรูปแบบ',
    points: [
      'ไม่ได้ออกแบบมาเพื่อรองรับการใช้งานร่วมกันหลายคนแบบ Multi-user โดยตรง',
      'การแบ่งปันทรัพยากรและการควบคุมสิทธิ์ผู้ใช้หลายคนอาจมีข้อจำกัดตามรูปแบบระบบ',
      'ไม่เหมาะกับระบบที่ต้องรองรับผู้ใช้จำนวนมากพร้อมกัน เช่น เซิร์ฟเวอร์องค์กรขนาดใหญ่',
    ],
    note: 'หมายเหตุทางวิชาการ: ไม่ควรกล่าวว่า Single-user OS ไม่มีความปลอดภัยหรือไม่มีการจัดการสิทธิ์ เพราะระดับความปลอดภัยขึ้นอยู่กับระบบปฏิบัติการแต่ละรุ่น',
    accent: 'violet',
    cameraFocus: { position: [4.6, 2.9, 6.9], target: [3.1, 1.9, 0] },
  },

  // SCENE 06 — REAL WORLD APPLICATIONS
  'app-office': {
    id: 'app-office',
    sceneId: 6,
    category: 'Workplace · Productivity',
    title: 'งานเอกสารและสำนักงาน',
    subtitle: 'Office Workstation',
    summary:
      'จัดการงานพิมพ์รายงาน สเปรดชีต งานนำเสนอ และการประสานงานเอกสารประจำวันได้อย่างสะดวกบนเครื่องส่วนบุคคล',
    points: [
      'ตัวอย่าง: Word, Excel, PowerPoint และเอกสารออนไลน์',
      'เหมาะกับเครื่องโต๊ะทำงานและพนักงานสำนักงานทั่วไป',
    ],
    accent: 'cyan',
    cameraFocus: { position: [-4.2, 3.0, 4.9], target: [-3.6, 1.15, -0.8] },
  },
  'app-student': {
    id: 'app-student',
    sceneId: 6,
    category: 'Education · Mobility',
    title: 'การเรียนออนไลน์',
    subtitle: 'Student Laptop',
    summary:
      'รองรับการเข้าชั้นเรียนผ่านวิดีโอคอล ค้นคว้าข้อมูล ส่งการบ้าน และทบทวนบทเรียนได้จากทุกที่',
    points: [
      'ตัวอย่าง: ห้องเรียนออนไลน์ เอกสารประกอบการเรียน และการเขียนโค้ดพื้นฐาน',
      'คล่องตัวด้วยแล็ปท็อปที่พกพาง่ายและประหยัดพลังงาน',
    ],
    accent: 'blue',
    cameraFocus: { position: [-0.9, 2.65, 5.4], target: [-1.15, 0.95, 1.65] },
  },
  'app-creative': {
    id: 'app-creative',
    sceneId: 6,
    category: 'Personal & Media',
    title: 'งานกราฟิกและความบันเทิง',
    subtitle: 'Personal Desktop PC',
    summary:
      'คอมพิวเตอร์ส่วนบุคคลที่มีฮาร์ดแวร์ประสิทธิภาพสูงช่วยให้สร้างสรรค์งานภาพ วิดีโอ เสียง และความบันเทิงได้อย่างเต็มที่',
    points: [
      'ตัวอย่าง: ตัดต่อวิดีโอ ออกแบบกราฟิก สตรีมมิง และเล่นเกม',
      'ปรับแต่งทรัพยากรให้เหมาะกับการใช้งานส่วนบุคคลของผู้ใช้แต่ละคน',
    ],
    accent: 'violet',
    cameraFocus: { position: [4.1, 2.95, 4.8], target: [3.65, 1.2, -0.8] },
  },
  'app-web': {
    id: 'app-web',
    sceneId: 6,
    category: 'Daily Computing',
    title: 'อินเทอร์เน็ตและงานทั่วไป',
    subtitle: 'General Purpose All-in-One',
    summary:
      'ครอบคลุมการใช้งานเว็บเบราว์เซอร์ อีเมล ค้นหาข้อมูล และบริการดิจิทัลพื้นฐานในชีวิตประจำวัน',
    points: [
      'ใช้งานง่ายและประหยัดพื้นที่บนโต๊ะทำงาน',
      'ตอบโจทย์ครอบครัว ร้านค้า และผู้ใช้คอมพิวเตอร์ส่วนบุคคลทั่วไป',
    ],
    accent: 'cyan',
    cameraFocus: { position: [1.55, 2.75, 5.5], target: [1.35, 1.05, 1.7] },
  },
};
