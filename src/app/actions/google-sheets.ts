'use server';

/**
 * @fileOverview Server action สำหรับรับ-ส่งข้อมูลกับ Google Sheets
 */

const WEBHOOK_URL = 'https://script.google.com/macros/s/AKfycbw30urXgUwc7z2cY2Ie3E2GdQtXjnISK9H3P9pkQAnOpN19CVng8nICUvpbmU7IEp4efQ/exec';

export async function saveToGoogleSheets(data: any) {
  if (!WEBHOOK_URL || WEBHOOK_URL.includes('YOUR_WEBHOOK_URL')) {
    return { success: false, message: 'กรุณาตั้งค่า Webhook URL ในไฟล์ src/app/actions/google-sheets.ts' };
  }

  try {
    const response = await fetch(WEBHOOK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(data),
      redirect: 'follow',
      cache: 'no-store'
    });

    const resultText = await response.text();
    return { success: resultText.includes('Success') || response.ok };
  } catch (error: any) {
    console.error('Save Error:', error);
    return { success: false, message: error.message };
  }
}

export async function getHistoryFromGoogleSheets() {
  if (!WEBHOOK_URL || WEBHOOK_URL.includes('YOUR_WEBHOOK_URL')) {
    return { success: false, data: [] };
  }

  try {
    const response = await fetch(WEBHOOK_URL, {
      method: 'GET',
      redirect: 'follow',
      cache: 'no-store'
    });

    if (!response.ok) throw new Error('Failed to fetch from Google Sheets');
    
    const data = await response.json();
    return { success: true, data: data || [] };
  } catch (error: any) {
    console.error('Fetch Error:', error);
    return { success: false, data: [], message: error.message };
  }
}
