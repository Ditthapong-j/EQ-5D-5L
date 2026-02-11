'use server';

/**
 * @fileOverview Server action สำหรับส่งข้อมูลไปยัง Google Sheets
 * โดยผู้ใช้ต้องตั้งค่า Google Apps Script เป็น Web App ก่อน
 */

export async function saveToGoogleSheets(data: any) {
  // หมายเหตุ: ในการใช้งานจริง ควรเก็บ URL นี้ไว้ใน Environment Variable (process.env.GOOGLE_SHEETS_WEBHOOK_URL)
  // สำหรับ Prototype นี้ เราจะจำลองการส่งข้อมูล
  const WEBHOOK_URL = ''; // ผู้ใช้สามารถนำ URL จาก Google Apps Script มาใส่ที่นี่

  if (!WEBHOOK_URL) {
    console.warn('Google Sheets Webhook URL is not configured. Data saved locally only.');
    return { success: false, message: 'ไม่ได้ตั้งค่า Webhook URL' };
  }

  try {
    const response = await fetch(WEBHOOK_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      throw new Error('Failed to save to Google Sheets');
    }

    return { success: true };
  } catch (error) {
    console.error('Error saving to Google Sheets:', error);
    return { success: false, message: 'เกิดข้อผิดพลาดในการเชื่อมต่อ Google Sheets' };
  }
}
