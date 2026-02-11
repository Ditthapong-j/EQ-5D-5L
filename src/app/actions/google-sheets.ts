'use server';

/**
 * @fileOverview Server action สำหรับส่งข้อมูลไปยัง Google Sheets
 * 
 * วิธีการตรวจสอบหากข้อมูลไม่เข้า:
 * 1. ใน Google Apps Script ให้ไปที่เมนู "Executions" (รูปนาฬิกาด้านซ้าย)
 * 2. ดูว่ามีการเรียกใช้งานที่ "Failed" หรือไม่
 * 3. ตรวจสอบว่า "Who has access" ตั้งเป็น "Anyone" และ "Execute as" เป็น "Me" หรือยัง
 * 4. สำคัญ: ทุกครั้งที่มีการแก้ไขโค้ด GS ต้องกด "Deploy" > "New Deployment" เพื่อให้ได้ URL ใหม่
 */

export async function saveToGoogleSheets(data: any) {
  // นำ URL ที่ได้จากขั้นตอนการ Deploy Web App มาใส่ที่นี่
  const WEBHOOK_URL = 'https://script.google.com/macros/s/AKfycbw30urXgUwc7z2cY2Ie3E2GdQtXjnISK9H3P9pkQAnOpN19CVng8nICUvpbmU7IEp4efQ/exec';

  if (!WEBHOOK_URL || WEBHOOK_URL.includes('YOUR_WEBHOOK_URL')) {
    return { success: false, message: 'กรุณาตั้งค่า Webhook URL ในไฟล์ src/app/actions/google-sheets.ts' };
  }

  try {
    console.log('Sending data to Google Sheets...');

    // ใช้ fetch โดยไม่กำหนด Content-Type บางครั้ง Google Script จัดการได้ดีกว่า
    const response = await fetch(WEBHOOK_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8',
      },
      body: JSON.stringify(data),
      redirect: 'follow', // จำเป็นมากเพราะ Google Script มีการ Redirect
      cache: 'no-store'
    });

    const resultText = await response.text();
    console.log('Google Sheets Response Status:', response.status);
    console.log('Google Sheets Response Text:', resultText);

    if (response.status >= 400) {
      throw new Error(`Google Sheets Error: ${response.status} - ${resultText}`);
    }

    // Google Apps Script มักจะตอบกลับเป็น "Success" หรือ HTML (หากติด Login)
    if (resultText.includes('Success')) {
      return { success: true };
    } else if (resultText.includes('Error')) {
      return { success: false, message: resultText };
    }

    // กรณีอื่นๆ ให้ถือว่าสำเร็จหาก Status 200 (บางครั้งอาจได้ HTML ตอบกลับแต่บันทึกเข้า)
    return { success: response.ok };
  } catch (error: any) {
    console.error('Google Sheets Action Error:', error);
    return { 
      success: false, 
      message: `ไม่สามารถส่งข้อมูลได้: ${error.message}` 
    };
  }
}

/**
 * โค้ดสำหรับ Google Apps Script (GS) ที่แนะนำให้ใช้:
 * 
 * function doPost(e) {
 *   try {
 *     var ss = SpreadsheetApp.getActiveSpreadsheet();
 *     var sheet = ss.getSheets()[0]; // เลือก Sheet แรก
 *     var data = JSON.parse(e.postData.contents);
 *     
 *     sheet.appendRow([
 *       new Date(), // วันที่บันทึกอัตโนมัติ
 *       data.patientName || "N/A",
 *       data.code || "N/A",
 *       data.score || 0,
 *       data.mobility || 1,
 *       data.selfCare || 1,
 *       data.usualActivities || 1,
 *       data.painDiscomfort || 1,
 *       data.anxietyDepression || 1
 *     ]);
 *     
 *     return ContentService.createTextOutput("Success").setMimeType(ContentService.MimeType.TEXT);
 *   } catch(err) {
 *     return ContentService.createTextOutput("Error: " + err.toString()).setMimeType(ContentService.MimeType.TEXT);
 *   }
 * }
 */
