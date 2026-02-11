'use server';

/**
 * @fileOverview Server action สำหรับส่งข้อมูลไปยัง Google Sheets
 * 
 * วิธีการตั้งค่า:
 * 1. ใน Google Sheets ไปที่ Extensions > Apps Script
 * 2. วางโค้ด gs (ดูด้านล่าง) แล้วกด Save
 * 3. กดปุ่ม 'Deploy' > 'New Deployment'
 * 4. เลือกประเภทเป็น 'Web App'
 * 5. ตั้งค่า 'Execute as' เป็น 'Me' และ 'Who has access' เป็น 'Anyone' (สำคัญมาก)
 * 6. Copy 'Web App URL' มาวางที่ WEBHOOK_URL ด้านล่างนี้
 */

export async function saveToGoogleSheets(data: any) {
  // นำ URL ที่ได้จากขั้นตอนการ Deploy Web App มาใส่ที่นี่
  const WEBHOOK_URL = 'https://script.google.com/macros/s/AKfycbw30urXgUwc7z2cY2Ie3E2GdQtXjnISK9H3P9pkQAnOpN19CVng8nICUvpbmU7IEp4efQ/exec';

  // ตรวจสอบว่าผู้ใช้เปลี่ยน URL หรือยัง
  if (!WEBHOOK_URL || WEBHOOK_URL.includes('YOUR_WEBHOOK_URL')) {
    console.error('Google Sheets Webhook URL is not configured.');
    return { success: false, message: 'ยังไม่ได้ตั้งค่า Webhook URL ในไฟล์ src/app/actions/google-sheets.ts' };
  }

  try {
    console.log('Sending data to Google Sheets:', WEBHOOK_URL);

    const response = await fetch(WEBHOOK_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
      // สำคัญ: Google Apps Script มักจะมีการ Redirect (302)
      redirect: 'follow',
    });

    const resultText = await response.text();
    console.log('Google Sheets Response Status:', response.status);
    console.log('Google Sheets Response Body:', resultText);

    if (!response.ok) {
      throw new Error(`Google Sheets responded with status: ${response.status}`);
    }

    return { success: true };
  } catch (error: any) {
    console.error('Error saving to Google Sheets:', error);
    return { 
      success: false, 
      message: error.message || 'เกิดข้อผิดพลาดในการเชื่อมต่อ Google Sheets' 
    };
  }
}

/**
 * โค้ดสำหรับ Google Apps Script (doPost):
 * 
 * function doPost(e) {
 *   try {
 *     var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
 *     var data = JSON.parse(e.postData.contents);
 *     
 *     sheet.appendRow([
 *       new Date(), // วันเวลาที่บันทึก
 *       data.timestamp,
 *       data.patientName,
 *       data.code,
 *       data.score,
 *       data.mobility,
 *       data.selfCare,
 *       data.usualActivities,
 *       data.painDiscomfort,
 *       data.anxietyDepression
 *     ]);
 *     
 *     return ContentService.createTextOutput("Success").setMimeType(ContentService.MimeType.TEXT);
 *   } catch(err) {
 *     return ContentService.createTextOutput("Error: " + err.message).setMimeType(ContentService.MimeType.TEXT);
 *   }
 * }
 */
