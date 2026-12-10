/**
 * =====================================================================
 * FRONTEND CONFIGURATION (config.js)
 * ไฟล์ตั้งค่าฝั่ง GitHub Pages (ห้ามใส่ PIN, API Key, หรือ Spreadsheet ID ที่นี่!)
 * =====================================================================
 */
window.APP_CONFIG = {
  // วางลิงก์ Web App URL ที่ได้จากการ Deploy Google Apps Script (ลงท้ายด้วย /exec)
  API_URL: 'https://script.google.com/macros/s/AKfycbxkhaKux38nQ85hZVysJTAyYc8CcpZZt3pMjOkPRpGvuEgpFE0mWrPgQ7P0LH2G2awXDg/exec',

  // ชื่อแอปพลิเคชันที่แสดงบนหน้าเว็บ
  APP_NAME: 'English RPG Mastery - Family Edition',

  // ระยะเวลาหมดเวลาเชื่อมต่อ API (มิลลิวินาที)
  REQUEST_TIMEOUT_MS: 30000,

  // รูปภาพตัวละครการ์ตูน (สามารถเปลี่ยนเป็นไฟล์ในโฟลเดอร์ ./images/ บน GitHub Pages ได้)
  SPRITES: {
    adultHero: 'https://lh3.googleusercontent.com/d/1W8cQj3h1GEvXQ57OMl0AY2hEEWWcutRz',
    kidHero:   'https://lh3.googleusercontent.com/d/1OqXFSQJxecHsPpugG28kHsNQ-0xng5tc',
    vocab:     'https://lh3.googleusercontent.com/d/13bwIgZP08xJDM2zwmbQ-CIswjxHnrJWD',
    kidSlime:  'https://lh3.googleusercontent.com/d/1hMEnxfR9vYWUUCgVdlKHwTpd0ZWTBy2a',
    grammar:   'https://lh3.googleusercontent.com/d/1cbDHV-Szgyyvg6_6a5R9BZsZ_OEQp6qi',
    speaking:  'https://lh3.googleusercontent.com/d/10iyIi0-qpbs-NUJfkDlqIKQ4NBgKrF0e',
    reading:   'https://lh3.googleusercontent.com/d/1cbDHV-Szgyyvg6_6a5R9BZsZ_OEQp6qi',
    boss:      'https://lh3.googleusercontent.com/d/1EB3-RCBfrOY8qtVcbrkhqoqSbZAAS5cV'
  }
};
