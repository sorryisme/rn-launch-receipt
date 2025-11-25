import DatabaseError from '@/errors/DatabaseError';
import {captureException} from '@/lib/utils/sentry';
import {showErrorToast} from '@/lib/utils/toast';
import dayjs from 'dayjs';
import * as SQLite from 'expo-sqlite';

let dbInstance: SQLite.SQLiteDatabase | null = null;

export const dbInit = async () => {
  if (!dbInstance) {
    try {
      dbInstance = await SQLite.openDatabaseAsync('receipt.db');

      await dbInstance.execAsync(`
      PRAGMA journal_mode = WAL;
      CREATE TABLE IF NOT EXISTS receipts 
      (
      id INTEGER PRIMARY KEY NOT NULL, 
      status TEXT NOT NULL default 'pending', 
      date TEXT NOT NULL, 
      s3_url TEXT NULL,
      type TEXT NOT NULL, 
      store_name TEXT, 
      payment_amount TEXT,
      created_at TEXT
      );    

      CREATE TABLE IF NOT EXISTS pdf_downloads 
      (
        id INTEGER PRIMARY KEY NOT NULL,
        s3_url TEXT NOT NULL,
        created_at TEXT,
        month TEXT NOT NULL
      );
    `);
    } catch (error: any) {
      captureException(error);
      showErrorToast(error?.message || '데이터베이스 초기화 중 오류 발생');
      throw new DatabaseError('데이터베이스 초기화 중 오류 발생');
    }
  }
};

interface Receipt {
  id?: number;
  status?: 'pending' | 'save' | 'deleted';
  date: string;
  s3_url: string;
  type: string;
  created_at: string;
  store_name: string;
  payment_amount: string;
}

export const getDbInstance = (): SQLite.SQLiteDatabase => {
  if (!dbInstance) {
    throw new Error('DB not initialized');
  }
  return dbInstance;
};

export const saveReceipt = async (receipt: Receipt) => {
  const db = getDbInstance();
  const result = await db.runAsync(
    'INSERT INTO receipts (status, date, s3_url, type, created_at, store_name, payment_amount) VALUES ( ?, ?, ?, ?, ?, ?, ?)',
    receipt.status?.toString() || 'pending',
    receipt.date,
    receipt.s3_url,
    receipt.type,
    receipt.created_at,
    receipt.store_name,
    receipt.payment_amount,
  );
  return result;
};

export const getReceiptByDate = async (year: string, month: string) => {
  try {
    const db = getDbInstance();
    const findReceipts: Receipt[] = await db.getAllAsync(
      `SELECT * FROM receipts WHERE date LIKE ? AND status != ? ORDER BY date ASC`,
      `${year}-${month}-%`,
      'deleted',
    );

    const markedDate = findReceipts.reduce(
      (acc, curr) => ({
        ...acc,
        [curr.date]: {
          id: curr.id,
          marked: true,
          store_name: curr.store_name,
          payment_amount: curr.payment_amount,
          image_path: curr.s3_url,
        },
      }),
      {},
    );

    return markedDate;
  } catch (error: any) {
    captureException(error);
    showErrorToast(error?.message || '달력 데이터 조회 간 오류발생');
    throw new DatabaseError('달력 데이터 조회 간 오류발생');
  }
};

/**
 * 날짜에 해당하는 데이터 삭제
 * @param date 날짜
 * @returns 삭제된 데이터 수
 */
export const softDeleteReceiptByDate = async (date: string) => {
  try {
    const db = getDbInstance();
    const result = await db.runAsync(
      'UPDATE receipts SET status = ? WHERE date = ?',
      'deleted',
      date,
    );
    return result;
  } catch (error: any) {
    captureException(error);
    showErrorToast(error?.message || '날짜 데이터 삭제 간 오류발생');
    throw new DatabaseError('날짜 데이터 삭제 간 오류발생');
  }
};

interface PdfDownloadInsert {
  s3_url: string;
  month: string;
}

export const insertPdfDownload = async (data: PdfDownloadInsert) => {
  try {
    const {s3_url, month} = data;
    const created_at = dayjs().format('YYYY-MM-DD HH:mm:ss');

    const db = getDbInstance();

    const result = await db.runAsync(
      `INSERT INTO pdf_downloads (s3_url, month, created_at)
      VALUES (?, ?, ?)`,
      s3_url,
      month,
      created_at,
    );

    return result;
  } catch (error: any) {
    captureException(error);
    throw new DatabaseError(error?.message || 'PDF 다운로드 정보 저장 중 오류 발생');
  }
};

export interface PdfDownload {
  id: number;
  s3_url: string;
  created_at: string;
  month: string;
}

// PDF 다운로드 URL 조회 함수
export const getPdfDownloadByMonth = async (month: string) => {
  try {
    const db = getDbInstance();

    const result: PdfDownload[] = await db.getAllAsync(
      `
      SELECT * FROM pdf_downloads 
      WHERE month = ? 
      ORDER BY created_at DESC 
    `,
      month,
    );

    return result;
  } catch (error: any) {
    captureException(error);
    throw new DatabaseError(error?.message || 'PDF 다운로드 정보 조회 중 오류 발생');
  }
};

// export const updateReceiptById = async (id: number, store_name: string, payment_amount: string) => {
//   try {
//     const db = getDbInstance();
//     const result = await db.runAsync(
//       'UPDATE receipts SET store_name = ?, payment_amount = ? WHERE id = ?',
//       store_name,
//       payment_amount,
//       id,
//     );
//     return result;
//   } catch (error: any) {
//     captureException(error);
//     showErrorToast(error?.message || '영수증 정보 업데이트 중 오류발생');
//     throw new DatabaseError('영수증 정보 업데이트 중 오류발생');
//   }
// };

export const updateReceiptByDate = async (
  date: string,
  store_name: string,
  payment_amount: string,
) => {
  try {
    const db = getDbInstance();
    const result = await db.runAsync(
      'UPDATE receipts SET store_name = ?, payment_amount = ? WHERE date = ? AND status != ?',
      store_name,
      payment_amount,
      date,
      'deleted',
    );
    return result;
  } catch (error: any) {
    captureException(error);
    showErrorToast(error?.message || '영수증 정보 업데이트 중 오류발생');
    throw new DatabaseError('영수증 정보 업데이트 중 오류발생');
  }
};

// examples
// await db.runAsync('UPDATE test SET intValue = ? WHERE value = ?', 999, 'aaa'); // Binding unnamed parameters from variadic arguments
// await db.runAsync('UPDATE test SET intValue = ? WHERE value = ?', [999, 'aaa']); // Binding unnamed parameters from array
// await db.runAsync('DELETE FROM test WHERE value = $value', {$value: 'aaa'}); // Binding named parameters from object

// // `getFirstAsync()` is useful when you want to get a single row from the database.
// const firstRow = await db.getFirstAsync('SELECT * FROM test');
